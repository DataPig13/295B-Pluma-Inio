// Exploración de bandas Sentinel-2 en la escena del 06-09-2025.
// Las exportaciones son visualizaciones, no reflectancias originales.
var inio = ee.Geometry.Point([-74.133,-43.361]);
var zona = ee.Geometry.Rectangle([-74.45,-43.58,-73.90,-43.15]);
var fecha = ee.Date('2025-09-06');
var imagen = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(zona).filterDate(fecha,fecha.advance(1,'day')).mosaic().clip(zona);
Map.centerObject(zona,11);
var gris=['black','white'];
var capas=[
  {nombre:'RGB',img:imagen,vis:{bands:['B4','B3','B2'],min:0,max:3000},escala:10},
  {nombre:'B1_443nm',img:imagen.select('B1'),vis:{min:0,max:1500,palette:gris},escala:60},
  {nombre:'B2_490nm',img:imagen.select('B2'),vis:{min:0,max:2500,palette:gris},escala:10},
  {nombre:'B3_560nm',img:imagen.select('B3'),vis:{min:0,max:2500,palette:gris},escala:10},
  {nombre:'B4_665nm',img:imagen.select('B4'),vis:{min:0,max:2500,palette:gris},escala:10},
  {nombre:'B3_560nm_Cividis',img:imagen.select('B3'),vis:{min:50,max:500,palette:['00224e','35456c','666970','948e77','c8b866','fee838']},escala:10}
];
var thumbParams={region:ee.Geometry.Rectangle([-74.45,-43.50,-73.90,-43.15]),dimensions:1800,format:'png'};
capas.forEach(function(c){
  Map.addLayer(c.img,c.vis,c.nombre);
  var visual=c.img.visualize(c.vis);
  Export.image.toDrive({image:visual,description:'Inio_'+c.nombre+'_2025-09-06',folder:'EarthEngine',region:zona,scale:c.escala,maxPixels:1e9,fileFormat:'GeoTIFF'});
  print('PNG '+c.nombre,visual.getThumbURL(thumbParams));
});
Map.addLayer(inio,{color:'red'},'Desembocadura Inío');
