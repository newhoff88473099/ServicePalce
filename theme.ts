export const colors = {
  primary: '#2E6B5E',
  primaryDark: '#1F4A40',
  accent: '#E8833A',
  accentSoft: '#FDEBDD',
  bg: '#F5F6F4',
  card: '#FFFFFF',
  textPrimary: '#1A1A1A',
  textMuted: '#8A8F8C',
  success: '#3DBE78',
  danger: '#E5484D',
  border: '#ECEEEC',
};

export const radius = { sm: 8, md: 12, lg: 20, pill: 999 };

export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };

export const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
}
