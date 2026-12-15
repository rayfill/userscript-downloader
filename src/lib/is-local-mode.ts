
export function isLocalMode() {
  const info = GM_info;
  console.log(GM_info);
  return info.script.name.endsWith('(local)');
}
