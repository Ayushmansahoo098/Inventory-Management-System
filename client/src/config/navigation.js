export const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: 'DB' },
  { label: 'Products', to: '/products', icon: 'PR' },
  { label: 'Categories', to: '/categories', icon: 'CA' },
  { label: 'Suppliers', to: '/suppliers', icon: 'SU' },
  { label: 'Stock In', to: '/stock-in', icon: 'IN' },
  { label: 'Stock Out', to: '/stock-out', icon: 'OUT' },
  { label: 'Reports', to: '/reports', icon: 'RP' },
  { label: 'Users', to: '/users', icon: 'US', roles: ['Admin'] },
  { label: 'Profile', to: '/profile', icon: 'ME' }
];

export const getPageTitle = (pathname = '/dashboard') => {
  const matched = NAV_ITEMS.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  return matched?.label || 'Inventory Management System';
};

