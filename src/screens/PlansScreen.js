import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Linking, Alert } from 'react-native';
import api from '../services/api';

export default function PlansScreen() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);

  useEffect(() => {
    api.get('/plans')
      .then(r => setPlans(Array.isArray(r.data) ? r.data : r.data.plans || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const buy = async (plan) => {
    setBuying(plan.id);
    try {
      const r = await api.post('/payments/checkout', { plan_id: plan.id });
      // Abrir Stripe Checkout en el navegador
      await Linking.openURL(r.data.url);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'No se pudo iniciar el pago.');
    } finally {
      setBuying(null);
    }
  };

  if (loading) {
    return <View style={s.center}><ActivityIndicator size="large" color="#4B3FD8" /></View>;
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>Planes de Hashrate</Text>
      <Text style={s.sub}>Compra poder de minería en el datacenter EQGrow.</Text>

      {plans.map(plan => (
        <View key={plan.id} style={[s.card, plan.is_featured && s.featuredCard]}>
          {plan.is_featured && (
            <View style={s.popularBadge}><Text style={s.popularText}>⭐ Popular</Text></View>
          )}
          <Text style={s.planName}>{plan.name}</Text>
          <Text style={s.price}>${plan.price_usd_monthly}<Text style={s.priceUnit}>/mes</Text></Text>
          <Text style={s.hashrate}>⚡ {plan.hashrate_ths} TH/s</Text>

          <View style={s.divider} />

          {[
            `${plan.hashrate_ths} TH/s garantizados`,
            'Minería SHA-256 / Bitcoin',
            'Monitoreo 24/7',
            'Pagos automáticos',
            plan.is_featured ? 'Soporte prioritario' : 'Soporte estándar',
          ].map(f => (
            <View key={f} style={s.featureRow}>
              <Text style={s.featureCheck}>✓</Text>
              <Text style={s.featureText}>{f}</Text>
            </View>
          ))}

          <TouchableOpacity
            style={[s.btn, plan.is_featured && s.featuredBtn, buying === plan.id && s.btnDisabled]}
            onPress={() => buy(plan)}
            disabled={buying === plan.id}
          >
            {buying === plan.id
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={s.btnText}>Contratar — Pagar con tarjeta</Text>}
          </TouchableOpacity>
        </View>
      ))}

      {plans.length === 0 && (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>⚡</Text>
          <Text style={s.emptyText}>No hay planes disponibles aún.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0a1a' },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, backgroundColor: '#0d0a1a', justifyContent: 'center', alignItems: 'center' },
  title: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 4 },
  sub: { color: '#6b5fa0', fontSize: 13, marginBottom: 24 },
  card: { backgroundColor: '#1a1040', borderRadius: 16, padding: 22, marginBottom: 16, borderWidth: 1, borderColor: '#2d1f5e', position: 'relative' },
  featuredCard: { borderColor: '#4B3FD8', shadowColor: '#4B3FD8', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  popularBadge: { position: 'absolute', top: -12, alignSelf: 'center', backgroundColor: '#4B3FD8', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  popularText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  planName: { color: '#9b8fbe', fontSize: 13, fontWeight: '600', marginBottom: 6 },
  price: { color: '#fff', fontSize: 34, fontWeight: '800', marginBottom: 4 },
  priceUnit: { fontSize: 16, fontWeight: '400', color: '#6b5fa0' },
  hashrate: { color: '#4B3FD8', fontSize: 14, fontWeight: '700', marginBottom: 16 },
  divider: { borderTopWidth: 1, borderTopColor: '#2d1f5e', marginBottom: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  featureCheck: { color: '#22c55e', fontSize: 14, fontWeight: '700' },
  featureText: { color: '#9b8fbe', fontSize: 13 },
  btn: { backgroundColor: '#334155', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 16 },
  featuredBtn: { backgroundColor: '#4B3FD8' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 48 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: '#6b5fa0', fontSize: 15 },
});
