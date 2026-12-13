// Fragmento recuperado: nubosidad por tesela, no el exportador anual definitivo.
// Importar el polígono original con el nombre zona_calidad en GEE antes de ejecutar.
if (typeof zona_calidad === 'undefined') throw new Error('Importar zona_calidad.');
var zona = ee.Geometry.Rectangle([-74.45,-43.58,-73.90,-43.15]);
var coleccion = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(zona).filterDate('2018-01-01','2026-01-01');
function evaluarCalidad(imagen){
  var scl=imagen.select('SCL');
  var nubes=scl.eq(3).or(scl.eq(8)).or(scl.eq(9)).or(scl.eq(10));
  var validos=scl.mask();
  var nValidos=ee.Number(validos.reduceRegion({reducer:ee.Reducer.sum(),geometry:zona_calidad,scale:20,maxPixels:1e9}).get('SCL'));
  var nNubes=ee.Number(nubes.updateMask(validos).reduceRegion({reducer:ee.Reducer.sum(),geometry:zona_calidad,scale:20,maxPixels:1e9}).get('SCL'));
  return imagen.set({fecha:imagen.date().format('YYYY-MM-dd'),nubosidad_zona_pct:ee.Algorithms.If(nValidos.gt(0),nNubes.divide(nValidos).multiply(100),null)});
}
var calidad=coleccion.map(evaluarCalidad);
var tabla=ee.FeatureCollection(calidad.map(function(img){return ee.Feature(null,{fecha:img.get('fecha'),id_escena:img.get('system:index'),nubosidad_zona_pct:img.get('nubosidad_zona_pct'),nubosidad_metadata_pct:img.get('CLOUDY_PIXEL_PERCENTAGE')});})).sort('fecha');
Export.table.toDrive({collection:tabla,description:'sentinel2_inio_calidad_nubes_preliminar',folder:'Sentinel2_Inio',fileFormat:'CSV',selectors:['fecha','id_escena','nubosidad_zona_pct','nubosidad_metadata_pct']});
