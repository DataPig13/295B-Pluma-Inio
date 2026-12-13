# Pluma del río Inío, Chiloé

Código de la experiencia de investigación sobre la variabilidad espacio-temporal de la expresión óptica superficial de la pluma y su relación con la marea y el viento. Se analizan 77 escenas Sentinel-2 (2018–2025) y observaciones de terreno de octubre de 2026.

## Notebooks

| Notebook | Contenido |
|---|---|
| 01 | Análisis armónico y predicción mareal |
| 02 | Corrección CTD, análisis hidrográfico y validación mareal |
| 03 | Selección y control de calidad de imágenes Sentinel-2 |
| 04 | Exploración espectral y comparación L2A/L1C |
| 05 | ACOLITE, sunglint y clasificación espectral |
| 06 | Metadata de adquisición, marea y viento inicial |
| 07 | Frecuencias condicionadas, morfología y análisis estadístico con hora UTC corregida |

`gee/` contiene las versiones recuperadas y simplificadas de los exploradores de Sentinel-2 y un fragmento preliminar de cálculo de nubosidad. No se recuperó el exportador anual definitivo ni el polígono original de calidad: el fragmento no reproduce por sí solo los CSV anuales del notebook 03.

## Uso

Instalar las dependencias en un entorno Python (se recomienda 3.12):

```bash
python -m pip install -r requirements.txt
jupyter lab
```

Abrir los notebooks desde la carpeta raíz del proyecto. Ajustar las rutas al inicio de cada uno; para 05–07 se puede configurar `INIO_ROOT`. Para Earth Engine, configurar `EE_PROJECT` y autenticar la cuenta. ACOLITE se instala por separado (`ACOLITE_EXE`); la selección manual requiere Qt y Tkinter. Copernicus Data Space solicita credenciales de forma interactiva.

Los datos y productos intermedios se mantienen fuera de Git:

```text
raíz/
├── datos_raw/                  # marea, CTD, Levelogger, RBR, ERA5, Sentinel-2 L1C
├── pluma/
│   ├── seleccion_inio_final.csv
│   └── Sentinel2_Inio/          # CSV anuales, galería, análisis espectral y ROI
├── resultados/
│   ├── metadata_sentinel2_inio_77_marea_viento.csv
│   └── acolite_77_glint/         # L2R, referencia marina y clasificación NPZ
├── gee/
└── 01–07 notebooks
```

Fuentes: Sentinel-2 (Copernicus/GEE), ERA5 (Copernicus; series preparadas por un colaborador), TPXO10-atlas-v2, registros SHOA/CENDHOC y datos de terreno. El punto ERA5 exterior corresponde a 43,50° S, 74,25° O. El notebook 07 utiliza `datetime_utc` para consultar marea y viento; `fecha_utc` identifica el día de la escena. Los grupos mareales finales y la ventana de viento de 6 h se definen en 07. La clasificación estacional de ese notebook utiliza meses meteorológicos.

## Alcance

Los notebooks se revisaron estáticamente; no se ejecutaron de nuevo todos los procesos externos. El 07 corresponde al análisis corregido, ejecutado previamente con los productos guardados; se corrigió además la impresión de columnas de viento antes de calcularlas. El 05 contiene pasos interactivos y una función de clasificación recuperada que requiere validación si se pretende regenerar los NPZ. Algunas pruebas de 05 usan productos de 06 y son opcionales. No se incluyen datos originales, credenciales ni los productos pesados; para reproducir el flujo completo hacen falta los insumos y las selecciones manuales originales. Las dependencias no están fijadas a versiones exactas.
