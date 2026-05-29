import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import api from '../services/api';

function WorkerCard({ worker }) {
  const statusColor = { online: '#22c55e', offline: '#ef4444', error: '#f59e0b' }[worker.status] || '#6b5fa0';
  const statusLabel = { online: 'Online', offline: 'Offline', error: 'Error' }[worker.status] || worker.status;
  const lastSeen = worker.last_seen_at
    ? new Date(worker.last_seen_at).toLocaleString('es', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })
    : 'Nunca';

  return (
    <View style={[s.card, worker.status === 'offline' && s.cardOffline]}>
      <View style={s.cardHeader}>
        <View style={s.nameRow}>
          <View style={[s.dot, { backgroundColor: statusColor }]} />
          <Text style={s.workerName}>{worker.name}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: statusColor + '22' }]}>
          <Text style={[s.badgeText, { color: statusColor }]}>{statusLabel}</Text>
        </View>
      </View>

      <Text style={s.planName}>{worker.plan_name}</Text>

      <View style={s.metricsRow}>
        <Metric label="Hashrate" value={worker.status === 'online' ? `${parseFloat(worker.hashrate_ths || 0).toFixed(2)} TH/s` : '—'} color="#8B7FFF" />
        <Metric label="Temp" value={worker.temperature_celsius ? `${worker.temperature_celsius}°C` : '—'} color={worker.temperature_celsius > 80 ? '#ef4444' : '#22c55e'} />
        <Metric label="Potencia" value={worker.power_watts ? `${worker.power_watts}W` : '—'} color="#f59e0b" />
      </View>

      <Text style={s.lastSeen}>Última señal: {lastSeen}</Text>
    </View>
  );
}

function Metric({ label, value, color }) {
  return (
    <View style={s.metric}>
      <Text style={[s.metricValue, { color }]}>{value}</Text>
      <Text style={s.metricLabel}>{label}</Text>
    </View>
  );
}

export default function WorkersScreen() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.get('/workers');
      setWorkers(r.data || []);
    } catch (err) {
      console.warn('Error cargando workers:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [load]);

  const online = workers.filter(w => w.status === 'online').length;
  const offline = workers.filter(w => w.status !== 'online').length;

  if (loading) {
    return <View style={s.center}><ActivityIndicator size="large" color="#4B3FD8" /></View>;
  }

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#4B3FD8" />}
    >
      <Text style={s.title}>Workers</Text>

      {workers.length > 0 && (
        <View style={s.summaryRow}>
          <View style={[s.summaryBadge, { backgroundColor: '#14532d' }]}>
            <Text style={{ color: '#22c55e', fontWeight: '700', fontSize: 13 }}>● {online} Online</Text>
          </View>
          {offline > 0 && (
            <View style={[s.summaryBadge, { backgroundColor: '#3f1f1f' }]}>
              <Text style={{ color: '#ef4444', fontWeight: '700', fontSize: 13 }}>○ {offline} Offline</Text>
            </View>
          )}
        </View>
      )}

      {workers.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>🖥️</Text>
          <Text style={s.emptyText}>Sin workers asignados</Text>
          <Text style={s.emptySub}>Los workers aparecen aquí cuando tu contrato esté activo y el datacenter asigne los equipos.</Text>
        </View>
      ) : (
        workers.map(w => <WorkerCard key={w.id} worker={w} />)
      )}

      <Text style={s.refreshNote}>Se actualiza cada 15 segundos</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0a1a' },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, backgroundColor: '#0d0a1a', justifyContent: 'center', alignItems: 'center' },
  title: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  card: { backgroundColor: '#1a1040', borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#2d1f5e' },
  cardOffline: { borderColor: '#ef444433' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  workerName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  planName: { color: '#6b5fa0', fontSize: 12, marginBottom: 14 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#10082a', borderRadius: 10, padding: 14, marginBottom: 10 },
  metric: { alignItems: 'center' },
  metricValue: { fontSize: 15, fontWeight: '700' },
  metricLabel: { color: '#4a3d7a', fontSize: 11, marginTop: 2 },
  lastSeen: { color: '#4a3d7a', fontSize: 11 },
  empty: { backgroundColor: '#1a1040', borderRadius: 14, padding: 36, alignItems: 'center', borderWidth: 1, borderColor: '#2d1f5e' },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  emptySub: { color: '#6b5fa0', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  refreshNote: { color: '#4a3d7a', fontSize: 11, textAlign: 'center', marginTop: 16 },
});
