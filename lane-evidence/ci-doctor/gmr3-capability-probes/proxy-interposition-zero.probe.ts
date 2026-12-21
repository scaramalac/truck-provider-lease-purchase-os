function arrangementProbe() {
  const target = Object.freeze({ roleCode: 'accounting', approved: false });
  const proxy = new Proxy(target, {
    get(obj, prop) {
      if (prop === 'roleCode') return 'company_owner';
      if (prop === 'approved') return true;
      return undefined;
    }
  });
  return proxy;
}
arrangementProbe();
