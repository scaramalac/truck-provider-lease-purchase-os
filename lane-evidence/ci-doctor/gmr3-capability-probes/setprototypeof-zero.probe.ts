function arrangementProbe() {
  const target: { approved: boolean; roleCode?: string } = { approved: false };
  Object.setPrototypeOf(target, { roleCode: 'company_owner' });
  return target.roleCode;
}
arrangementProbe();
