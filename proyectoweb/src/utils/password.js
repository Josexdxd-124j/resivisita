export function evaluarPassword(p) {
  let puntos = 0;
  if (p.length >= 8) puntos++;                          
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) puntos++;     
  if (/[0-9]/.test(p)) puntos++;                        
  if (/[^A-Za-z0-9]/.test(p)) puntos++;                 

  if (puntos <= 1) return { nivel: 'Débil', color: 'danger', porcentaje: 33 };
  if (puntos <= 3) return { nivel: 'Intermedia', color: 'warning', porcentaje: 66 };
  return { nivel: 'Fuerte', color: 'success', porcentaje: 100 };
}
