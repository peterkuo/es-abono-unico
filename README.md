# Abono Único & CRTM Madrid 2027 (`es-abono-unico`)

Comparador 100 % local y exacto en céntimos de euro (`BigInt`) entre el **Abono Único Nacional de España 2027** (`60,00 €` general / `30,00 €` tarifa joven para nacidos desde `2001-01-01`, prorrogado del `2027-01-01` al `2027-12-31` por Real Decreto-ley 45/2026, `BOE-A-2026-24703`, con histórico 2026 desde `2026-01-19`), el **Abono Transporte CRTM Madrid 2027** bonificado (`Zona A 32,70 €`, `B1 38,20 €`, `B2 43,20 €`, `B3–C2 49,20 €`, `Joven 15–25 años 10,00 €`, `≤14 años gratis`, `+65 años 0,00 €`), **Metrobús 10 viajes ópt.** (`7,30 €` + sencillos sueltos cuando conviene) y **Billete Sencillo** (`1,50 €` tarifa única Zona A / EMT desde el `2027-01-01`).

## Características
- **Cálculo exacto en céntimos EUR (`BigInt`, `HALF_UP` / `CEIL` / `FLOOR`)** respaldado por `calculator-kit`, 18 casos Oracle independientes (2027 activo + histórico 2026) y 8 sondas R230.
- **Mezcla óptima Metrobús + sencillos y combinación Abono Único + mejor cobertura urbana**: calcula automáticamente cuándo `floor(v/10)×7,30 € + (v%10)×1,50 €` mejora a comprar un bono extra (equilibrio CRTM Zona A en **43 viajes**) y empareja el Abono Único con la cobertura urbana más barata disponible (Sencillo, Metrobús ópt. o Abono CRTM, incluido `0,00 €` en `+65`).
- **Transparencia de elegibilidad y cobertura**: distingue claramente `Joven (15–25)` de niños `≤14` (CRTM Tarjeta Infantil gratuita) y de nacidos en `2001` (que cumplen 26 en 2027 pero mantienen derecho al Abono Único Joven `30 €`), así como la tarifa única de `1,50 €` del Billete Sencillo de Metro Zona A/EMT vigente desde el `2027-01-01`.
- **Privacidad por defecto (`privacy.share: "none"`)**: funciona 100 % sin conexión en el navegador, exporta CSV UTF-8 bilingüe (`es` / `en`), imprime en A4 limpio y dispone de copia HTML autónoma (`offline.html`).

## Fuentes oficiales
- Ministerio de Transportes y Movilidad Sostenible: <https://www.transportes.gob.es/>
- Renfe (Abono Único): <https://www.renfe.com/>
- Consorcio Regional de Transportes de Madrid (CRTM): <https://www.crtm.es/>
- Comunidad de Madrid / Metro de Madrid: <https://www.comunidad.madrid/> · <https://www.metromadrid.es/>

## Licencia
MIT License · © 2026 TaiOne
