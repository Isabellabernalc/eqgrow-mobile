import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Image } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Completa todos los campos.'); return; }
    setLoading(true);
    setError('');
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión. Verifica tus datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={s.inner}>
        {/* Logo */}
        <View style={s.logoBox}>
          <Text style={s.logoIcon}>⚡</Text>
          <Text style={s.logoText}>EQGrow</Text>
          <Text style={s.logoSub}>Mining Infrastructure</Text>
        </View>

        {/* Form */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Iniciar sesión</Text>

          {error ? (
            <View style={s.errorBox}>
              <Text style={s.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={s.label}>Email</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            placeholder="tu@email.com"
            placeholderTextColor="#4a3d7a"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />

          <Text style={s.label}>Contraseña</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor="#4a3d7a"
            secureTextEntry
          />

          <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnText}>Entrar</Text>}
          </TouchableOpacity>
        </View>

        <Text style={s.footer}>EQGrow Mining · Hashrate a tu medida</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0a1a' },
  inner: { flex: 1, justifyContent: 'center', padding: 24 },
  logoBox: { alignItems: 'center', marginBottom: 36 },
  logoIcon: { fontSize: 48, marginBottom: 8 },
  logoText: { color: '#fff', fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  logoSub: { color: '#4a3d7a', fontSize: 13, marginTop: 4 },
  card: { backgroundColor: '#1a1040', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#2d1f5e' },
  cardTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  errorBox: { backgroundColor: '#7f1d1d33', borderWidth: 1, borderColor: '#ef444444', borderRadius: 8, padding: 12, marginBottom: 16 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
  label: { color: '#6b5fa0', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#10082a', borderWidth: 1, borderColor: '#2d1f5e', borderRadius: 8, padding: 12, color: '#fff', fontSize: 15, marginBottom: 16 },
  btn: { backgroundColor: '#4B3FD8', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { color: '#4a3d7a', textAlign: 'center', fontSize: 12, marginTop: 32 },
});
