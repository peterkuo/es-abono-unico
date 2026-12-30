# Abono Único & CRTM Madrid 2026 (`es-abono-unico`)

Comparador 100 % local y exacto en céntimos de euro (`BigInt`) entre el **Abono Único Nacional de España 2026** (`60,00 €` general / `30,00 €` tarifa joven para nacidos desde `2000-01-01`, vigente desde el `2026-01-19`), el **Abono Transporte CRTM Madrid 2026** bonificado (`Zona A 32,70 €`, `B1 38,20 €`, `B2 43,20 €`, `B3–C2 49,20 €`, `Joven 15–25 años 10,00 €`, `≤14 años gratis`, `+65 años 0,00 €`), **Metrobús 10 viajes ópt.** (`7,30 €` + sencillos sueltos cuando conviene) y **Billete Sencillo** (`1,50 €` base Zona A / EMT).

## Características
- **Cálculo exacto en céntimos EUR (`BigInt`, `HALF_UP` / `CEIL` / `FLOOR`)** respaldado por `calculator-kit`, 16 casos Oracle independientes y 8 sondas R230.
- **Mezcla óptima Metrobús + sencillos y combinación Abono Único + mejor cobertura urbana**: calcula automáticamente cuándo `floor(v/10)×7,30 € + (v%10)×1,50 €` mejora a comprar un bono extra (equilibrio CRTM Zona A en **43 viajes**) y empareja el Abono Único con la cobertura urbana más barata disponible (Sencillo, Metrobús ópt. o Abono CRTM, incluido `0,00 €` en `+65`).
- **Transparencia de elegibilidad y cobertura**: distingue claramente `Joven (15–25)` de niños `≤14` (CRTM Tarjeta Infantil gratuita) y de nacidos en `2000` (que cumplen 26 en 2026 pero mantienen derecho al Abono Único Joven `30 €`), así como el alcance Zona A/EMT (`1,50 €` hasta 5 estaciones de Metro; `+0,10 €/estación` de 6 a 9 hasta `2,00 €` con 10+).
- **Privacidad por defecto (`privacy.share: "none"`)**: funciona 100 % sin conexión en el navegador, exporta CSV UTF-8 bilingüe (`es` / `en`), imprime en A4 limpio y dispone de copia HTML autónoma (`offline.html`).

## Fuentes oficiales
- Ministerio de Transportes y Movilidad Sostenible: <https://www.transportes.gob.es/>
- Renfe (Abono Único): <https://www.renfe.com/>
- Consorcio Regional de Transportes de Madrid (CRTM): <https://www.crtm.es/>
- Comunidad de Madrid / Metro de Madrid: <https://www.comunidad.madrid/> · <https://www.metromadrid.es/>

## Licencia
MIT License · © 2026 TaiOne
