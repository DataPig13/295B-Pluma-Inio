// Exploración Sentinel-2 L2A, 2017–2025 (análisis final: 2018–2025).
// Adaptación del explorador original: RGB y B3 con máscara SCL de agua.
Map.clear();
var inio = ee.Geometry.Point([-74.133, -43.361]);
var zona = ee.Geometry.Rectangle([-74.45, -43.58, -73.90, -43.15]);
Map.centerObject(zona, 11);
var coleccion = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(zona).filterDate('2017-01-01', '2026-01-01')
  .map(function(img) {return img.set('fecha', img.date().format('YYYY-MM-dd'));});
var visRGB = {bands: ['B4','B3','B2'], min: 0, max: 0.30};
var visB3 = {min: 0.005, max: 0.05, palette: ['00224e','35456c','666970','948e77','c8b866','fee838']};
function preparar(img) {
  var bandas = img.select(['B2','B3','B4']);
  return bandas.multiply(0.0001).addBands(img.select('SCL'))
    .updateMask(bandas.mask().reduce(ee.Reducer.min()))
    .copyProperties(img,['system:time_start']);
}
var vacia = ee.Image.constant([0,0,0]).rename(['B2','B3','B4']).selfMask();
var fondo = ui.Map.Layer(ee.Image.constant(1).clip(zona), {palette:['eeeeee','eeeeee'],min:0,max:1}, 'Fondo neutro');
var capaRGB = ui.Map.Layer(vacia,visRGB,'RGB original',false);
var capaB3 = ui.Map.Layer(vacia.select('B3'),visB3,'B3 — agua SCL',true);
Map.layers().reset([fondo,capaRGB,capaB3,ui.Map.Layer(inio,{color:'red'},'Desembocadura')]);
var fechas = [], solicitud = 0;
var estado = ui.Label('Selecciona un año.');
var fechaVisible = ui.Label('');
var selectorAnio = ui.Select({items:['2017','2018','2019','2020','2021','2022','2023','2024','2025'],onChange:cargarAnio});
var selectorFecha = ui.Select({items:[],disabled:true,onChange:mostrarFecha});
var selectorVista = ui.Select({items:['B3 con máscara SCL','RGB original'],value:'B3 con máscara SCL',onChange:function(v){capaB3.setShown(v==='B3 con máscara SCL');capaRGB.setShown(v==='RGB original');}});
var anterior = ui.Button({label:'Anterior',disabled:true,onClick:function(){avanzar(-1);}});
var siguiente = ui.Button({label:'Siguiente',disabled:true,onClick:function(){avanzar(1);}});
var panel = ui.Panel({style:{position:'top-left',width:'310px',padding:'10px'}});
panel.add(ui.Label('Inío — Sentinel-2, 2017–2025'));
panel.add(selectorAnio);panel.add(selectorFecha);
panel.add(ui.Panel({widgets:[anterior,siguiente],layout:ui.Panel.Layout.flow('horizontal')}));
panel.add(selectorVista);panel.add(estado);panel.add(fechaVisible);
panel.add(ui.Label('Gris en B3: píxeles excluidos o sin datos. Fechas UTC.'));
Map.add(panel);
function cargarAnio(anio){
  var actual=++solicitud;fechas=[];selectorFecha.setDisabled(true);selectorFecha.items().reset([]);
  anterior.setDisabled(true);siguiente.setDisabled(true);
  capaRGB.setEeObject(vacia);capaB3.setEeObject(vacia.select('B3'));fechaVisible.setValue('');
  var inicio=ee.Date.fromYMD(Number(anio),1,1);
  estado.setValue('Buscando fechas de '+anio+'...');
  coleccion.filterDate(inicio,inicio.advance(1,'year')).aggregate_array('fecha').distinct().sort().evaluate(function(r,e){
    if(actual!==solicitud)return;
    if(e||!r||!r.length){estado.setValue(e||'Sin adquisiciones.');return;}
    fechas=r;selectorFecha.items().reset(r);selectorFecha.setDisabled(false);
    estado.setValue(r.length+' fechas sin filtro de nubosidad.');
    selectorFecha.setValue(r.indexOf('2025-09-06')>=0?'2025-09-06':r[0],true);
  });
}
function mostrarFecha(f){
  if(!f)return;
  var dia=coleccion.filter(ee.Filter.eq('fecha',f)).sort('system:index');
  var img=dia.map(preparar).mosaic().clip(zona);
  capaRGB.setEeObject(img.select(['B2','B3','B4']));
  capaB3.setEeObject(img.select('B3').updateMask(img.select('SCL').eq(6)));
  fechaVisible.setValue('Fecha: '+f);
  anterior.setDisabled(fechas.indexOf(f)<=0);siguiente.setDisabled(fechas.indexOf(f)>=fechas.length-1);
  print('Escenas de '+f,dia.aggregate_array('system:index'));
}
function avanzar(paso){var i=fechas.indexOf(selectorFecha.getValue())+paso;if(i>=0&&i<fechas.length)selectorFecha.setValue(fechas[i],true);}
selectorAnio.setValue('2025',true);
