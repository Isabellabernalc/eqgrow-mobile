import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function StatCard({ label, value, sub, color = '#8B7FFF', big }) {
  return (
    <View style={s.statCard}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={[s.statValue, { color, fontSize: big ? 28 : 22 }]}>{value}</Text>
      {sub ? <Text style={s.statSub}>{sub}</Text> : null}
    </View>
  );
}

function ContractCard({ contract }) {
  const isActive = contract.status === 'active';
  const expiresAt = contract.expires_at
    ? new Date(contract.expires_at).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';
  const daysLeft = contract.expires_at
    ? Math.max(0, Math.ceil((new Date(contract.expires_at) - Date.now()) / 86400000))
    : null;

  return (
    <View style={s.contractCard}>
      <View style={s.contractHeader}>
        <Text style={s.contractName}>{contract.plan_name}</Text>
        <View style={[s.statusBadge, { backgroundColor: isActive ? '#14532d' : '#3f1f1f' }]}>
          <Text style={[s.statusText, { color: isActive ? '#22c55e' : '#ef4444' }]}>
            {isActive ? 'Activo' : contract.status}
          </Text>
        </View>
      </View>
      <View style={s.contractRow}>
        <Text style={s.contractMeta}>⚡ {parseFloat(contract.hashrate_ths).toFixed(1)} TH/s</Text>
        {daysLeft !== null && (
          <Text style={[s.contractMeta, { color: daysLeft <= 7 ? '#f59e0b' : '#6b5fa0' }]}>
            {daysLeft}d restantes
          </Text>
        )}
      </View>
      <Text style={s.contractExpiry}>Vence {expiresAt}</Text>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [summaryRes, contractsRes] = await Promise.all([
        api.get('/earnings/summary'),
        api.get('/contracts'),
      ]);
      setData(summaryRes.data);
      setContracts(contractsRes.data || []);
    } catch (err) {
      console.warn('Error cargando dashboard:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = () => { setRefreshing(true); load(); };

  const totalHashrate = contracts
    .filter(c => c.status === 'active')
    .reduce((sum, c) => sum + parseFloat(c.hashrate_ths || 0), 0);

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#4B3FD8" />
      </View>
    );
  }

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4B3FD8" />}
    >
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Hola, {user?.full_name?.split(' ')[0] || 'Minero'} 👋</Text>
          <Text style={s.subGreeting}>Dashboard de minería</Text>
        </View>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{user?.full_name?.[0]?.toUpperCase() || 'U'}</Text>
        </View>
      </View>

      {/* Hashrate principal */}
      <View style={s.heroCard}>
        <Text style={s.heroLabel}>Hashrate activo total</Text>
        <Text style={s.heroValue}>{totalHashrate.toFixed(2)}</Text>
        <Text style={s.heroUnit}>TH/s</Text>
        <View style={[s.heroBadge, { backgroundColor: totalHashrate > 0 ? '#14532d' : '#3f1f1f' }]}>
          <Text style={{ color: totalHashrate > 0 ? '#22c55e' : '#ef4444', fontSize: 12, fontWeight: '700' }}>
            {totalHashrate > 0 ? '● Minando' : '○ Sin contratos activos'}
          </Text>
        </View>
      </View>

      {/* Stats grid */}
      <View style={s.statsGrid}>
        <StatCard
          label="BTC acumulado"
          value={data?.total_btc_earned ? `₿ ${parseFloat(data.total_btc_earned).toFixed(8)}` : '₿ 0.00000000'}
          color="#f59e0b"
        />
        <StatCard
          label="Contratos activos"
          value={contracts.filter(c => c.status === 'active').length}
          sub="contratos"
          color="#22c55e"
        />
      </View>

      {/* Contratos */}
      <Text style={s.sectionTitle}>Mis contratos</Text>
      {contracts.length === 0 ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyIcon}>⚡</Text>
          <Text style={s.emptyText}>No tienes contratos aún</Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => navigation.navigate('Planes')}>
            <Text style={s.emptyBtnText}>Ver planes disponibles</Text>
          </TouchableOpacity>
        </View>
      ) : (
        contracts.map(c => <ContractCard key={c.id} contract={c} />)
      )}

      {/* BTC wallet */}
      {user?.btc_wallet ? (
        <View style={s.walletCard}>
          <Text style={s.walletLabel}>💰 Dirección de cobro</Text>
          <Text style={s.walletAddr} numberOfLines={1} ellipsizeMode="middle">
            {user.btc_wallet}
          </Text>
        </View>
      ) : (
        <TouchableOpacity style={s.walletWarning} onPress={() => navigation.navigate('Perfil')}>
          <Text style={s.walletWarningText}>⚠️ Agrega tu dirección Bitcoin para recibir pagos</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0a1a' },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, backgroundColor: '#0d0a1a', justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  greeting: { color: '#fff', fontSize: 22, fontWeight: '800' },
  subGreeting: { color: '#6b5fa0', fontSize: 13, marginTop: 2 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#4B3FD8', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },

  heroCard: { backgroundColor: '#1a1040', borderRadius: 20, padding: 28, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#2d1f5e' },
  heroLabel: { color: '#6b5fa0', fontSize: 13, marginBottom: 8 },
  heroValue: { color: '#fff', fontSize: 48, fontWeight: '800', lineHeight: 56 },
  heroUnit: { color: '#4B3FD8', fontSize: 18, fontWeight: '600', marginBottom: 12 },
  heroBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },

  statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: '#1a1040', borderRadius: 14, padding: 18, borderWidth: 1, borderColor: '#2d1f5e' },
  statLabel: { color: '#6b5fa0', fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontWeight: '800' },
  statSub: { color: '#4a3d7a', fontSize: 11, marginTop: 2 },

  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 12 },
  contractCard: { backgroundColor: '#1a1040', borderRadius: 14, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: '#2d1f5e' },
  contractHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  contractName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '700' },
  contractRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  contractMeta: { color: '#8B7FFF', fontSize: 13 },
  contractExpiry: { color: '#4a3d7a', fontSize: 12 },

  emptyBox: { backgroundColor: '#1a1040', borderRadius: 14, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: '#2d1f5e', marginBottom: 16 },
  emptyIcon: { fontSize: 36, marginBottom: 12 },
  emptyText: { color: '#6b5fa0', fontSize: 15, marginBottom: 16 },
  emptyBtn: { backgroundColor: '#4B3FD8', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  walletCard: { backgroundColor: '#1a1040', borderRadius: 12, padding: 16, marginTop: 16, borderWidth: 1, borderColor: '#2d1f5e' },
  walletLabel: { color: '#6b5fa0', fontSize: 12, marginBottom: 6 },
  walletAddr: { color: '#8B7FFF', fontSize: 13, fontFamily: Platform?.OS === 'ios' ? 'Menlo' : 'monospace' },
  walletWarning: { backgroundColor: '#f59e0b11', borderRadius: 12, padding: 16, marginTop: 16, borderWidth: 1, borderColor: '#f59e0b33' },
  walletWarningText: { color: '#f59e0b', fontSize: 13, textAlign: 'center' },
});
