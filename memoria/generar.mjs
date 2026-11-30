// Genera la memoria PDF (DI_P1_NarvaezLorenzoRicardo.pdf) a partir del código real, los logs y las capturas.
// Uso: node memoria/generar.mjs   (necesita Microsoft Edge)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const EV = resolve('../logitrack-evidencias');
const SALIDA = resolve('../entrega-logitrack');
mkdirSync(SALIDA, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const leer = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/\x1b\[[0-9;]*m/g, '');
const codigo = (ruta, titulo = ruta) => `<p class="fichero">${esc(titulo)}</p><pre class="code">${esc(leer(ruta))}</pre>`;
const terminal = (ruta, titulo, filtro = (l) => true, max = 60) => {
  const lineas = leer(ruta).split('\n').filter(filtro).slice(-max).join('\n');
  return `<div class="term"><div class="term-bar">${esc(titulo)}</div><pre>${esc(lineas)}</pre></div>`;
};
const img = (f, pie, cls = '') => `<figure class="${cls}"><img src="${pathToFileURL(resolve(EV, f)).href}"><figcaption>${pie}</figcaption></figure>`;
const lh = (n) => Math.round(JSON.parse(readFileSync(resolve(EV, `lh-${n}.report.json`), 'utf8')).categories.accessibility.score * 100);

const diff = spawnSync('git', ['diff', '--no-index', '--no-color', '../logitrack-evidencias/ia-codigo-gemini.ts', 'src/app/home/home.page.ts'], { encoding: 'utf8' }).stdout;
const diffHtml = esc(diff.replace(/\r\n/g, '\n')).split('\n').map((l) =>
  l.startsWith('+') ? `<span class="add">${l}</span>` : l.startsWith('-') ? `<span class="del">${l}</span>` : l).join('\n');

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>DI_P1_NarvaezLorenzoRicardo</title>
<style>
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
body { font: 10.5pt/1.5 "Segoe UI", Arial, sans-serif; color: #1a2433; }
h1 { font-size: 24pt; color: #002d5a; margin: 0; } h2 { font-size: 15pt; color: #002d5a; border-bottom: 2px solid #c8102e; padding-bottom: 3px; margin-top: 22px; page-break-after: avoid; }
h3 { font-size: 12pt; color: #002d5a; margin: 14px 0 4px; page-break-after: avoid; }
.portada { height: 255mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; }
.marca { font-size: 30pt; font-weight: 700; color: #002d5a; letter-spacing: .02em; } .marca span { color: #c8102e; }
.datos td { border: none; padding: 3px 10px 3px 0; } .datos { width: auto; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 9.5pt; page-break-inside: avoid; }
th, td { border: 1px solid #b8c0cc; padding: 5px 7px; text-align: left; vertical-align: top; } th { background: #e8eef6; }
pre { white-space: pre-wrap; word-break: break-word; margin: 0; }
.code { background: #f5f7fa; border: 1px solid #d5dbe3; border-radius: 4px; padding: 8px 10px; font: 8pt/1.35 Consolas, monospace; }
.fichero { font: 600 8.5pt Consolas, monospace; color: #445; margin: 10px 0 2px; }
.term { border-radius: 6px; overflow: hidden; margin: 8px 0; page-break-inside: avoid; border: 1px solid #333; }
.term-bar { background: #2d2d2d; color: #ddd; font: 8.5pt Consolas, monospace; padding: 4px 8px; }
.term pre { background: #0c0c0c; color: #cccccc; font: 7.6pt/1.35 Consolas, monospace; padding: 8px 10px; }
figure { margin: 10px 0; text-align: center; page-break-inside: avoid; } figure img { max-width: 100%; max-height: 120mm; border: 1px solid #ccd; }
figure.movil img { max-height: 115mm; } figcaption { font-size: 8.5pt; color: #556; margin-top: 3px; }
.fila { display: flex; gap: 10px; } .fila figure { flex: 1; }
.add { background: #e6ffec; color: #1a5d2a; display: block; } .del { background: #ffebe9; color: #8b1a1a; display: block; }
.salto { page-break-before: always; } .nota { background: #fff8e1; border-left: 4px solid #f0b400; padding: 6px 10px; font-size: 9.5pt; }
.ok { color: #1b5e20; font-weight: 700; } .mal { color: #b71c1c; font-weight: 700; } code { font: 9pt Consolas, monospace; background: #eef2f8; padding: 0 3px; }
.indice li { margin: 2px 0; }
</style></head><body>

<section class="portada">
  <div><div class="marca">Universidad <span>Nebrija</span></div><p>Formación Profesional · CFGS Desarrollo de Aplicaciones Multiplataforma</p></div>
  <div><h1>Actividad 2</h1><p style="font-size:15pt;margin:6px 0 0">Construcción de Interfaces Híbridas Reactivas y Accesibles con Ionic &amp; Angular</p>
  <p style="font-size:12pt;color:#445">Caso práctico: LogiTrack Express · Recepción e inspección de paquetes</p></div>
  <table class="datos">
    <tr><td><b>Alumno</b></td><td>Narváez Lorenzo, Ricardo</td></tr>
    <tr><td><b>Módulo</b></td><td>Desarrollo de Interfaces (0488)</td></tr>
    <tr><td><b>Curso</b></td><td>2.º DAM · 2026/2027 · 1.ª evaluación</td></tr>
    <tr><td><b>Fecha</b></td><td>${new Date().toLocaleDateString('es-ES')}</td></tr>
    <tr><td><b>Producción (Vercel)</b></td><td>https://logitrack-express-di.vercel.app</td></tr>
  </table>
</section>

<h2>Índice</h2>
<ol class="indice">
<li>Arquitectura y stack</li><li>Tarea 1: andamiaje standalone y modelo de datos</li><li>Tarea 2: vista declarativa y enlace de datos</li>
<li>Tarea 3: componente reutilizable PackageCard</li><li>Tarea 4: auditoría de accesibilidad WCAG 2.1 AA</li><li>Tarea 5: uso crítico de IA y refactorización reactiva</li>
<li>Despliegue local: Docker + emulador de AWS (LocalStack) y CI/CD</li><li>Despliegue en Vercel</li><li>Conclusiones</li></ol>

<h2>1. Arquitectura y stack</h2>
<p>Ionic 9 (API de Ionic 8+) sobre Angular 22 con <b>componentes standalone</b> (sin <code>NgModule</code>), TypeScript en modo estricto, Signals para el estado, Node.js 24 LTS. Se sigue un patrón <b>MVVM / Component-Driven</b>:</p>
<table><tr><th>Capa</th><th>Fichero</th><th>Responsabilidad</th></tr>
<tr><td>Modelo</td><td><code>models/package.model.ts</code></td><td>Tipos del dominio (<code>WarehousePackage</code>, uniones literales de prioridad y estado).</td></tr>
<tr><td>Estado / servicio</td><td><code>services/package.service.ts</code></td><td>Fuente única de verdad: Signal privada con array inmutable, contadores con <code>computed()</code> y mutación controlada.</td></tr>
<tr><td>ViewModel</td><td><code>home/home.page.ts</code></td><td>Estado de la pantalla (búsqueda y filtro como Signals) y lista derivada con <code>computed()</code>.</td></tr>
<tr><td>Vista</td><td><code>home.page.html</code></td><td>Plantilla declarativa con <code>@for/@if/@empty</code>; sin lógica de negocio.</td></tr>
<tr><td>Componente de presentación</td><td><code>components/package-card</code></td><td>Recibe <code>input()</code> y emite <code>@Output()</code>; no conoce el servicio.</td></tr></table>
<p>Flujo de datos unidireccional: el servicio expone datos de solo lectura → la página los filtra → la tarjeta los pinta y emite eventos → la página llama al servicio → la Signal cambia y Angular repinta solo lo afectado (<code>OnPush</code>).</p>

<h2 class="salto">2. Tarea 1: andamiaje standalone y modelo de datos</h2>
<h3>Creación del proyecto</h3>
<p>Comando: <code>ionic start logitrack blank --type=angular-standalone</code></p>
${terminal(resolve(EV, '01-ionic-start.log'), 'Terminal: ionic start (salida real)', (l) => !l.startsWith('npm warn'), 30)}
<h3>Tipado estricto (tsconfig.json)</h3>
<pre class="code">${esc(leer('tsconfig.json').split('\n').filter((l) => /strict|noImplicit|noProperty|noFallthrough/.test(l)).join('\n'))}</pre>
${codigo('src/app/models/package.model.ts')}
${codigo('src/app/services/package.service.ts')}
<p><b>Justificación:</b> la Signal es privada y se publica con <code>asReadonly()</code>, así ningún componente puede mutar el estado. <code>updateStatus</code> crea un array nuevo (inmutabilidad), lo que permite la detección de cambios <code>OnPush</code>. El filtro es una función pura estática, fácil de probar.</p>
<h3>Ejecución en local (ionic serve)</h3>
${terminal(resolve(EV, '07-ionic-serve.log'), 'Terminal: ionic serve --port 8103')}
<div class="fila">${img('v2-lista.png', 'App servida con ionic serve en http://localhost:8103 (emulación Pixel 7)', 'movil')}</div>

<h2 class="salto">3. Tarea 2: vista declarativa y enlace de datos</h2>
${codigo('src/app/home/home.page.html')}
<ul>
<li><b>Control de flujo moderno:</b> <code>@for (...; track pkg.id)</code>, <code>@empty</code> para lista vacía y <code>@if</code> para distinguir "sin resultados" de "cinta vacía".</li>
<li><b>Interpolación:</b> contadores, código, destino, peso y hora.</li>
<li><b>Property binding:</b> <code>[class]="'status-' + pkg().status"</code> cambia el borde de color según el estado; <code>[disabled]</code> desactiva acciones ya resueltas; <code>[value]</code> del selector.</li>
<li><b>Event binding:</b> <code>(ionInput)</code>, <code>(ionChange)</code>, <code>(statusChange)</code>, <code>(click)</code>.</li></ul>
<div class="fila">${img('v2-lista.png', 'Lista con los 3 estados (amarillo en tránsito, verde inspeccionado, rojo rechazado)', 'movil')}${img('v2-busqueda.png', 'Búsqueda en tiempo real "G7"', 'movil')}${img('v2-vacio.png', 'Estado vacío (@empty + @if)', 'movil')}</div>
<h3>Consola del navegador</h3>
${terminal(resolve(EV, '08-consola.log'), 'Consola (DevTools) capturada durante la sesión: sin warnings ni errores')}

<h2 class="salto">4. Tarea 3: componente reutilizable PackageCard</h2>
<p>Componente standalone en <code>src/app/components/package-card/</code> (equivale a <code>ionic g component components/package-card</code>).</p>
${codigo('src/app/components/package-card/package-card.component.ts')}
${codigo('src/app/components/package-card/package-card.component.html')}
<h3>Integración en el padre</h3>
<pre class="code">${esc(`<!-- home.page.html, dentro del @for -->
<app-package-card [pkg]="pkg" (statusChange)="onStatusChange($event)"></app-package-card>

// home.page.ts
onStatusChange(event: StatusChangeEvent): void {
  this.service.updateStatus(event.id, event.newStatus);
}`)}</pre>
<p><b>Desacoplamiento:</b> la tarjeta no inyecta <code>PackageService</code>: solo recibe datos tipados (<code>input.required&lt;WarehousePackage&gt;()</code>) y emite <code>{ id, newStatus }</code> tipado como <code>PackageStatus</code> (más estricto que <code>string</code>). Se puede reutilizar en cualquier otra pantalla.</p>
<div class="fila">${img('v2-lista.png', 'ANTES: LTK-A1B2-ES en tránsito (3 en tránsito)', 'movil')}${img('v2-tras-inspeccionar.png', 'DESPUÉS de pulsar ✓: pasa a Inspeccionado, borde verde, botones desactivados y contadores actualizados', 'movil')}</div>

<h2 class="salto">5. Tarea 4: auditoría de accesibilidad (WCAG 2.1 AA)</h2>
<p>Lighthouse (categoría Accesibilidad, perfil móvil) sobre <code>http://localhost:8103</code>.</p>
${img('lh-inicial.png', `Puntuación inicial: <span class="mal">${lh('inicial')}/100</span>`)}
<table><tr><th>#</th><th>Problema detectado</th><th>Criterio WCAG 2.1</th><th>Solución implementada</th></tr>
<tr><td>1</td><td>Botones de acción solo con icono sin nombre accesible (lector de pantalla dice "botón").</td><td>4.1.2 Nombre, función, valor (A)</td><td><code>[attr.aria-label]="'Marcar ' + trackingCode + ' como inspeccionado'"</code> y <code>aria-hidden</code> en el icono; <code>aria-label</code> en el buscador y el selector.</td></tr>
<tr><td>2</td><td>Contraste insuficiente en <code>ion-badge</code> (gris claro sobre gris, 1,6:1), texto secundario y barra en modo oscuro (3,2:1).</td><td>1.4.3 Contraste mínimo (AA)</td><td>Insignias con fondo oscuro por estado/prioridad y texto blanco (≥ 4,5:1); variable <code>--lt-muted</code> distinta en claro y oscuro (<code>prefers-color-scheme</code>), pensada para almacenes con poca luz.</td></tr>
<tr><td>3</td><td><code>user-scalable=no</code> y <code>maximum-scale=1</code> impiden hacer zoom.</td><td>1.4.4 Cambio de tamaño del texto (AA)</td><td>Se elimina la restricción del <code>meta viewport</code>.</td></tr>
<tr><td>4</td><td>Idioma del documento en inglés y título genérico.</td><td>3.1.1 Idioma de la página / 2.4.2 Titulado</td><td><code>lang="es"</code> y título "LogiTrack Express · Recepción".</td></tr>
<tr><td>5</td><td>Ergonomía: áreas táctiles pequeñas para operarios con guantes; foco poco visible.</td><td>2.5.5 Tamaño del objetivo · 2.4.7 Foco visible</td><td>Botones de 48×48 px y <code>:focus-visible</code> con contorno de 3 px; contadores con <code>role="status" aria-live="polite"</code>.</td></tr></table>
${codigo('src/app/components/package-card/package-card.component.scss', 'package-card.component.scss (tras las correcciones)')}
${img('lh-final.png', `Puntuación final: <span class="ok">${lh('final')}/100</span>`)}
<p>Los informes completos están en <code>logitrack-evidencias/lh-inicial.report.html</code> y <code>lh-final.report.html</code>.</p>

<h2 class="salto">6. Tarea 5: uso crítico de IA y refactorización reactiva</h2>
<h3>Prompt exacto (Gemini, 30/11/2026)</h3>
<div class="code">Tengo una app Ionic 8 con Angular standalone y TypeScript estricto. En home.page.ts tengo un ion-searchbar y una lista de paquetes (interfaz WarehousePackage con id, trackingCode, destinationHub, weightKg, priority, status y timestamp) que me da un PackageService. Genérame un método de filtrado reactivo para la barra de búsqueda que filtre por trackingCode usando operadores de RxJS (debounceTime, distinctUntilChanged, switchMap). Dame el código TypeScript del componente y el HTML del searchbar.</div>
${img('20-gemini.jpg', 'Conversación real con Gemini')}
<h3>Respuesta de la IA (código TypeScript)</h3>
${codigo(resolve(EV, 'ia-codigo-gemini.ts'), 'Respuesta de Gemini: home.page.ts')}
<p>En el HTML propuso <code>[formControl]="searchControl" debounce="0"</code> en el <code>ion-searchbar</code> y <code>@if (filteredPackages$ | async; as packages)</code> con <code>@for</code>.</p>
<h3>Análisis crítico</h3>
<table><tr><th>Aspecto</th><th>Qué hace la IA</th><th>Valoración</th></tr>
<tr><td>Fugas de memoria</td><td>No hay <code>subscribe()</code> manual: usa <code>async</code> pipe, que cancela al destruir la vista.</td><td>Correcto en este caso. Pero <code>filterPackagesByTracking</code> se basa en un <code>getPackages()</code> que no existe; si se adaptara con un <code>subscribe()</code> en el constructor o en <code>ngOnInit</code> (lo habitual al "arreglarlo"), habría fuga sin <code>takeUntilDestroyed()</code>. Además, si <code>getPackages()</code> fuera un flujo infinito (BehaviorSubject), cada búsqueda crea una suscripción interna que solo cancela <code>switchMap</code>: depende de un detalle frágil.</td></tr>
<tr><td>Tipado</td><td>No usa <code>any</code>, pero <b>redefine</b> <code>WarehousePackage</code> con otras uniones (<code>'low' | 'normal' | 'high' | 'urgent'</code>, <code>'pending' | 'delivered'...</code>) y <code>timestamp: string | Date</code>.</td><td><span class="mal">Incumple la Tarea 1</span>: duplica el modelo, lo contradice y rompería la compilación estricta al mezclar ambos tipos. Devuelve <code>WarehousePackage[]</code> mutable en vez de <code>readonly</code>.</td></tr>
<tr><td>API inexistente</td><td>Llama a <code>this.packageService.getPackages()</code> "suponiendo que devuelve Observable".</td><td><span class="mal">No compila</span> con nuestro servicio basado en Signals.</td></tr>
<tr><td>Uso de operadores</td><td><code>switchMap</code> sobre un filtrado síncrono en memoria; <code>debounceTime(300)</code> después de <code>map</code>.</td><td><code>switchMap</code> solo tiene sentido con peticiones asíncronas (HTTP); aquí añade complejidad sin beneficio. Pasa a minúsculas cuando los códigos son en mayúsculas.</td></tr>
<tr><td>Coherencia</td><td>Solo filtra por texto.</td><td>No combina el filtro de prioridad ni reacciona a los cambios de estado de la tarjeta: la lista se recalcula solo al teclear, así que tras inspeccionar un paquete la vista quedaría desfasada.</td></tr>
<tr><td>Dependencias</td><td>Importa <code>CommonModule</code>, <code>ReactiveFormsModule</code> y <code>of</code> (sin usar).</td><td>Peso innecesario; con el control de flujo nuevo no hace falta <code>CommonModule</code>.</td></tr></table>
<h3>Código final integrado (Signals + computed)</h3>
${codigo('src/app/home/home.page.ts')}
<h3>Diff: respuesta de la IA → código final</h3>
<pre class="code">${diffHtml}</pre>
<p><b>Por qué es superior y seguro en memoria:</b> no hay ninguna suscripción (ni manual ni interna): <code>computed()</code> se evalúa de forma perezosa y memorizada, y sus dependencias (las Signals) se liberan con el componente, por lo que <b>no puede haber fugas</b>. La lista depende a la vez del estado del servicio, del texto y de la prioridad, así que siempre está sincronizada (también tras pulsar ✓ o ✗). El <i>debounce</i> lo hace el propio <code>ion-searchbar</code> (<code>[debounce]="250"</code>), y se reutiliza el modelo y el filtro puro de la Tarea 1 con tipos estrictos y <code>readonly</code>.</p>

<h2 class="salto">7. Despliegue local: Docker + emulador de AWS y CI/CD</h2>
<h3>Imagen Docker (multietapa)</h3>
${codigo('Dockerfile')}
${codigo('docker/nginx.conf')}
<h3>Emulador de AWS: LocalStack con S3 como hosting estático</h3>
${codigo('docker-compose.yml')}
${codigo('localstack/init/01-s3-website.sh')}
${terminal(resolve(EV, '03-docker-compose.log'), 'Terminal: docker compose up -d --build', (l) => l.trim() !== '', 25)}
${terminal(resolve(EV, '04-docker-ps.log'), 'Terminal: docker compose ps')}
${terminal(resolve(EV, '05-localstack.log'), 'Terminal: docker compose logs localstack (creación del bucket y subida)', (l) => !/Completed/.test(l), 25)}
<div class="fila">${img('docker-nginx.png', 'Contenedor Nginx: http://localhost:8090', 'movil')}${img('localstack-s3.png', 'Bucket S3 en LocalStack: logitrack-web.s3-website.localhost.localstack.cloud:4566', 'movil')}</div>
<h3>CI/CD con GitHub Actions</h3>
<p>Tres trabajos encadenados con <code>needs</code>: (1) <b>calidad</b>: <code>npm ci</code>, lint y build de producción; (2) <b>docker-aws-local</b>: construye y prueba la imagen y despliega en S3 sobre un servicio LocalStack, comprobando la respuesta con <code>curl</code>; (3) <b>vercel</b>: despliegue a producción solo desde <code>main</code> y solo si lo anterior pasa.</p>
${codigo('.github/workflows/ci-cd.yml')}

<h2 class="salto">8. Despliegue en Vercel</h2>
<p>URL de producción: <a href="https://logitrack-express-di.vercel.app">https://logitrack-express-di.vercel.app</a></p>
${codigo('vercel.json')}
${terminal(resolve(EV, '06-vercel.log'), 'Terminal: vercel deploy --prod', (l) => /Inspect|Production|Aliased|Building|Deploying|Uploading|readyState/.test(l))}
${img('vercel.png', 'Aplicación en producción en Vercel (emulación Pixel 7)', 'movil')}

<h2>9. Conclusiones</h2>
<p>La aplicación separa modelo, estado, ViewModel y vista; el componente <code>PackageCard</code> es reutilizable y no depende del servicio; la interfaz cumple WCAG 2.1 AA con Lighthouse ${lh('final')}/100 (desde ${lh('inicial')}). La IA fue útil como punto de partida, pero su código no compilaba con el proyecto, duplicaba el modelo con tipos incompatibles y usaba RxJS donde Signals es más simple y seguro. El mismo build se despliega en Docker, en un S3 emulado y en Vercel, automatizado con CI/CD.</p>
</body></html>`;

writeFileSync('memoria/memoria.html', html);
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
if (!existsSync(edge)) throw new Error('No se encuentra Edge');
const pdf = resolve(SALIDA, 'DI_P1_NarvaezLorenzoRicardo.pdf');
execFileSync(edge, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--no-pdf-header-footer',
  '--user-data-dir=' + resolve('memoria/.perfil-edge'), `--print-to-pdf=${pdf}`, pathToFileURL(resolve('memoria/memoria.html')).href]);
console.log('Generado ' + pdf);
