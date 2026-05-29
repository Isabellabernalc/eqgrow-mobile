import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [btcWallet, setBtcWallet] = useState(user?.btc_wallet || '');
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.patch('/auth/profile', { full_name: fullName, btc_wallet: btcWallet || null });
      Alert.alert('✅ Guardado', 'Tu perfil fue actualizado correctamente.');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>Mi perfil</Text>

      {/* Avatar */}
      <View style={s.avatarBox}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{user?.full_name?.[0]?.toUpperCase() || 'U'}</Text>
        </View>
        <Text style={s.avatarName}>{user?.full_name}</Text>
        <Text style={s.avatarEmail}>{user?.email}</Text>
        <View style={s.roleBadge}>
          <Text style={s.roleText}>{user?.role === 'admin' ? '🛡 Administrador' : '⛏ Minero'}</Text>
        </View>
      </View>

      {/* Formulario */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Información personal</Text>

        <Text style={s.label}>Nombre completo</Text>
        <TextInput
          style={s.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Tu nombre"
          placeholderTextColor="#4a3d7a"
        />

        <Text style={s.label}>Dirección Bitcoin (para cobros)</Text>
        <TextInput
          style={[s.input, s.monoInput]}
          value={btcWallet}
          onChangeText={setBtcWallet}
          placeholder="bc1q... o 1A1z... o 3J98t..."
          placeholderTextColor="#4a3d7a"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={s.hint}>Aquí recibirás tus pagos de minería en BTC</Text>

        <TouchableOpacity style={[s.btn, saving && s.btnDisabled]} onPress={save} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Guardar cambios</Text>}
        </TouchableOpacity>
      </View>

      {/* Info de cuenta */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Cuenta</Text>
        <Row label="Email" value={user?.email} />
        <Row label="Miembro desde" value={user?.created_at ? new Date(user.created_at).toLocaleDateString('es', { month: 'long', year: 'numeric' }) : '—'} />
        <Row label="Verificación KYC" value={user?.kyc_verified ? '✅ Verificado' : '⏳ Pendiente'} />
      </View>

      {/* Logout */}
      <TouchableOpacity style={s.logoutBtn} onPress={confirmLogout}>
        <Text style={s.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0a1a' },
  content: { padding: 20, paddingBottom: 40 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 24 },
  avatarBox: { alignItems: 'center', marginBottom: 28 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#4B3FD8', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '800' },
  avatarName: { color: '#fff', fontSize: 18, fontWeight: '700' },
  avatarEmail: { color: '#6b5fa0', fontSize: 13, marginTop: 4 },
  roleBadge: { backgroundColor: '#4B3FD822', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginTop: 8 },
  roleText: { color: '#8B7FFF', fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: '#1a1040', borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#2d1f5e' },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '700', marginBottom: 18 },
  label: { color: '#6b5fa0', fontSize: 11, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#10082a', borderWidth: 1, borderColor: '#2d1f5e', borderRadius: 8, padding: 12, color: '#fff', fontSize: 14, marginBottom: 16 },
  monoInput: { fontFamily: 'Menlo' },
  hint: { color: '#4a3d7a', fontSize: 12, marginTop: -10, marginBottom: 18, lineHeight: 18 },
  btn: { backgroundColor: '#4B3FD8', borderRadius: 10, padding: 14, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#2d1f5e1a' },
  rowLabel: { color: '#6b5fa0', fontSize: 13 },
  rowValue: { color: '#9b8fbe', fontSize: 13 },
  logoutBtn: { backgroundColor: '#7f1d1d33', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#ef444433', marginTop: 8 },
  logoutText: { color: '#ef4444', fontSize: 15, fontWeight: '700' },
});
