// Carrega as entradas Material pelo host para que os remotes usem as mesmas
// instâncias dos componentes e de seus tokens de injeção.
export function prepararComponentesCompartilhados() {
  return Promise.all([
    import('@angular/core/rxjs-interop'),
    import('@angular/material/button'),
    import('@angular/material/card'),
    import('@angular/material/checkbox'),
    import('@angular/material/dialog'),
    import('@angular/material/form-field'),
    import('@angular/material/icon'),
    import('@angular/material/input'),
    import('@angular/material/list'),
    import('@angular/material/menu'),
    import('@angular/material/paginator'),
    import('@angular/material/select'),
    import('@angular/material/sidenav'),
    import('@angular/material/snack-bar'),
    import('@angular/material/table'),
    import('@angular/material/toolbar'),
  ]);
}
