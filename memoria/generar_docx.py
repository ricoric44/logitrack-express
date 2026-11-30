# Rellena la plantilla oficial del Instituto Nebrija (FP) con la memoria de la Actividad 2 y la exporta a PDF.
# Uso (desde logitrack/):  python memoria/generar_docx.py
import copy, re, subprocess, shutil, os, sys
from pathlib import Path
import docx
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_BREAK, WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

RAIZ = Path(__file__).resolve().parent.parent
EV = RAIZ.parent / 'logitrack-evidencias'
SAL = RAIZ.parent / 'entrega-logitrack'
SAL.mkdir(exist_ok=True)
PLANTILLA = Path(r'C:/Users/ricar/Desktop/sistemasInformáticos/ANEXO_Plantilla-proyecto alumando (3).docx')
SOFFICE = r'C:/Program Files/LibreOffice/program/soffice.exe'
NOMBRE = 'DI_P1_NarvaezLorenzoRicardo'

ANSI = re.compile(r'\x1b\[[0-9;]*m')
def leer(p): return ANSI.sub('', Path(p).read_text(encoding='utf-8')).replace('\r\n', '\n')

d = docx.Document(str(PLANTILLA))
P = d.paragraphs
def por_texto(t):
    for p in d.paragraphs:
        if p.text.strip().upper().startswith(t.upper()): return p
    raise KeyError(t)

def quitar_saltos(p):
    for br in p._p.xpath('.//w:br[@w:type="page"]'): br.getparent().remove(br)

def set_texto(p, texto):
    runs = p.runs
    if not runs: p.add_run(texto); return
    runs[0].text = texto
    for r in runs[1:]: r.text = ''

# ---------- Cursor para insertar contenido tras un párrafo ----------
class Cursor:
    def __init__(self, ancla): self.el = ancla._p if hasattr(ancla, '_p') else ancla
    def _mover(self, el): self.el.addnext(el); self.el = el
    def p(self, texto='', bold=False, italic=False, size=11, align=None, color=None, mono=False, fondo=None, after=6, sangria=None):
        par = d.add_paragraph(); self._mover(par._p)
        pf = par.paragraph_format; pf.space_after = Pt(after); pf.space_before = Pt(0)
        if sangria is not None: pf.left_indent = Cm(sangria)
        if align: par.alignment = align
        if texto:
            self.runs(par, texto, bold, italic, size, color, mono)
        if fondo:
            sh = OxmlElement('w:shd'); sh.set(qn('w:val'), 'clear'); sh.set(qn('w:color'), 'auto'); sh.set(qn('w:fill'), fondo)
            par._p.get_or_add_pPr().append(sh)
        return par
    def runs(self, par, texto, bold=False, italic=False, size=11, color=None, mono=False):
        # **negrita** y `código` en línea
        for trozo in re.split(r'(\*\*[^*]+\*\*|`[^`]+`)', texto):
            if not trozo: continue
            b, m, t = bold, mono, trozo
            if t.startswith('**'): b, t = True, t[2:-2]
            elif t.startswith('`'): m, t = True, t[1:-1]
            r = par.add_run(t); r.bold = b; r.italic = italic; r.font.size = Pt(size if not m or mono else size - 1)
            r.font.name = 'Consolas' if m else 'Calibri'
            r._element.rPr.rFonts.set(qn('w:eastAsia'), r.font.name)
            if color: r.font.color.rgb = RGBColor.from_string(color)
        return par
    def h(self, texto, nivel=2):
        tam = {2: 13, 3: 12}[nivel]
        par = self.p(texto, bold=True, size=tam, color='1F3864', after=4)
        par.paragraph_format.space_before = Pt(10); par.paragraph_format.keep_with_next = True
        return par
    def bullets(self, items):
        for it in items: self.p('•  ' + it, sangria=0.6, after=3)
    def codigo(self, texto, titulo=None, oscuro=False, size=7.5):
        if titulo: self.p(titulo, bold=True, size=8.5, mono=True, color='333333', after=1).paragraph_format.keep_with_next = True
        fondo = '0C0C0C' if oscuro else 'F3F5F8'; col = 'D0D0D0' if oscuro else '1A1A1A'
        lineas = texto.rstrip('\n').split('\n')
        for i, l in enumerate(lineas):
            par = self.p(l if l else ' ', mono=True, size=size, color=col, fondo=fondo, after=0)
            par.paragraph_format.line_spacing = 1.0
            if i < len(lineas) - 1: par.paragraph_format.keep_with_next = len(lineas) < 40
        self.p(after=2)
    def fichero(self, ruta, titulo=None):
        self.codigo(leer(RAIZ / ruta), titulo or ruta)
    def terminal(self, ruta, titulo, filtro=lambda l: True, maximo=60):
        lineas = [l for l in leer(ruta).split('\n') if filtro(l)][-maximo:]
        self.codigo('\n'.join(lineas), titulo, oscuro=True, size=7)
    def img(self, ruta, pie, ancho=15, alto=None):
        par = self.p(align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
        kw = {'height': Cm(alto)} if alto else {'width': Cm(ancho)}
        par.add_run().add_picture(str(ruta), **kw)
        par.paragraph_format.keep_with_next = True
        self.p(pie, italic=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER, color='555555', after=8)
    def imgs(self, lista, alto=10.5):
        par = self.p(align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
        for ruta, _ in lista:
            par.add_run().add_picture(str(ruta), height=Cm(alto)); par.add_run('   ')
        par.paragraph_format.keep_with_next = True
        self.p('  ·  '.join(f'({i+1}) {p}' for i, (_, p) in enumerate(lista)), italic=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER, color='555555', after=8)
    def tabla(self, filas, anchos=None):
        t = d.add_table(rows=len(filas), cols=len(filas[0])); self._mover(t._tbl)
        tblPr = t._tbl.tblPr; bordes = OxmlElement('w:tblBorders')
        for b in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
            e = OxmlElement(f'w:{b}'); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '4'); e.set(qn('w:color'), 'A6AFBB'); bordes.append(e)
        tblPr.append(bordes)
        for i, fila in enumerate(filas):
            for j, celda in enumerate(fila):
                c = t.cell(i, j); c.paragraphs[0].text = ''
                self.runs(c.paragraphs[0], celda, bold=(i == 0), size=9)
                if i == 0:
                    sh = OxmlElement('w:shd'); sh.set(qn('w:val'), 'clear'); sh.set(qn('w:fill'), 'DCE3EE'); c._tc.get_or_add_tcPr().append(sh)
                if anchos: c.width = Cm(anchos[j])
        self.p(after=4)
    def salto(self):
        par = self.p(after=0); par.add_run().add_break(WD_BREAK.PAGE)

for sec in d.sections: sec.top_margin = Cm(3.2)

# ---------- Portada ----------
set_texto(por_texto('PORTADA'), '')
set_texto(por_texto('TÍTULO DEL PROYECTO'), 'LOGITRACK EXPRESS: INTERFAZ HÍBRIDA REACTIVA Y ACCESIBLE')
set_texto(por_texto('(Subtítulo'), 'Actividad 2 · Desarrollo de Interfaces (0488) · Ionic & Angular')
abstract = por_texto('ABSTRACT')
hueco = abstract._p.getnext()
c = Cursor(abstract); hueco.getparent().remove(hueco)
c.p('Aplicación móvil/tablet para la recepción, inspección y clasificación de paquetes en el almacén de LogiTrack Express, '
    'construida con Ionic y Angular standalone, estado reactivo con Signals, un componente propio reutilizable, accesibilidad '
    'WCAG 2.1 AA (Lighthouse 100/100), Docker + LocalStack (AWS), CI/CD y Vercel.', size=9.5, italic=True, after=0)
set_texto(por_texto('Nombre del alumno'), 'Nombre del alumno: Ricardo Narváez Lorenzo')
set_texto(por_texto('Curso académico'), 'Curso académico: 2026/2027 (2.º DAM)')
set_texto(por_texto('Tutora/Tutor'), 'Módulo: Desarrollo de Interfaces')

# ---------- Limpieza de apartados opcionales que no se usan ----------
for t in ['(No son obligatorios', 'Retos profesionales', 'Restos personales', 'Agradecimientos']:
    for p in list(d.paragraphs):
        if p.text.strip().startswith(t): p._p.getparent().remove(p._p)
for p in list(d.paragraphs):  # párrafo vacío tras el aviso de opcionales
    pass

H = {k: por_texto(k) for k in ['ÍNDICE PAGINADO', 'JUSTIFICACIÓN', 'INTRODUCCIÓN', 'OBJETIVOS', 'OBJETIVO GENERAL', 'OBJETIVOS ESPECÍFICOS',
                                 '4. DESARROLLO', 'FUNDAMENTACIÓN', 'Materiales y métodos', 'Resultados y análisis', '5. CONCLUSIONES',
                                 '6. LÍNEAS', '7. BIBLIOGRAF', '8. ANEXOS', '9. OTROS', 'Aportaciones personales']}
for p in H.values(): quitar_saltos(p)
set_texto(H['FUNDAMENTACIÓN'], 'Fundamentación teórica')
set_texto(H['Materiales y métodos'], 'Materiales y métodos')
# Los apartados principales empiezan en página nueva
for k in ['INTRODUCCIÓN', 'OBJETIVOS', '4. DESARROLLO', '5. CONCLUSIONES', '7. BIBLIOGRAF', '8. ANEXOS']:
    H[k].paragraph_format.page_break_before = True

def lh(n):
    import json; return round(json.loads((EV / f'lh-{n}.report.json').read_text(encoding='utf-8'))['categories']['accessibility']['score'] * 100)

# ---------- 1. Justificación ----------
c = Cursor(H['JUSTIFICACIÓN'])
c.p('La empresa de logística internacional **LogiTrack Express** necesita una interfaz móvil/tablet para que los operarios de almacén '
    'reciban, inspeccionen y clasifiquen los paquetes de la cinta transportadora. La interfaz debe ser rápida, dar respuesta inmediata, '
    'basarse en una arquitectura desacoplada (Component-Driven / MVVM) y cumplir WCAG 2.1 nivel AA, porque se usa en naves con poca luz, '
    'con prisa y a menudo con guantes.')
c.p('El proyecto permite aplicar en un caso realista los resultados de aprendizaje del módulo: patrones de arquitectura (RA1), '
    'interfaces declarativas con enlace de datos (RA2), componentes visuales propios (RA3), usabilidad y accesibilidad (RA4) y el uso '
    'crítico de la inteligencia artificial como ayudante de programación.')

# ---------- 2. Introducción ----------
c = Cursor(H['INTRODUCCIÓN'])
c.p('La aplicación se ha desarrollado con **Ionic 9** (API de Ionic 8+) sobre **Angular 22** con componentes standalone (sin `NgModule`), '
    '**TypeScript en modo estricto**, **Signals** para el estado y **Node.js 24 LTS**. Se ha verificado con Chrome/Edge DevTools y Lighthouse.')
c.p('Pantalla principal: barra con título y filtro de prioridad, buscador en tiempo real por código de seguimiento, contadores por estado '
    'y una lista deslizable de paquetes. Cada paquete se pinta con un componente propio (`PackageCard`) con dos acciones rápidas: '
    'marcar como inspeccionado o como rechazado.')
c.p('Enlaces: producción en Vercel **https://logitrack-express-di.vercel.app** · código en GitHub **https://github.com/ricoric44/logitrack-express**.')

# ---------- 3. Objetivos ----------
c = Cursor(H['OBJETIVO GENERAL'])
c.p('Construir y desplegar una interfaz híbrida reactiva, accesible y desacoplada para la recepción de paquetes de LogiTrack Express.', sangria=1)
c = Cursor(H['OBJETIVOS ESPECÍFICOS'])
c.bullets([
    'Crear el proyecto con Ionic CLI en arquitectura standalone y modelar `WarehousePackage` con tipado estricto (Tarea 1).',
    'Diseñar la vista con componentes declarativos de Ionic, control de flujo `@for/@if/@empty` y data binding (Tarea 2).',
    'Desarrollar un componente reutilizable con `input()` y `@Output()` tipados (Tarea 3).',
    'Auditar con Lighthouse, corregir los fallos WCAG 2.1 AA y llegar a 100/100 en accesibilidad (Tarea 4).',
    'Pedir código a una IA, analizarlo con criterio y refactorizarlo con Signals sin fugas de memoria (Tarea 5).',
    'Desplegar en local con Docker y un emulador de AWS, automatizar con CI/CD y publicar en Vercel.'])

# ---------- 4. Desarrollo ----------
c = Cursor(H['FUNDAMENTACIÓN'])
c.p('**Arquitectura MVVM / Component-Driven.** Se separan cuatro capas con un flujo de datos unidireccional:')
c.tabla([['Capa', 'Fichero', 'Responsabilidad'],
         ['Modelo', '`models/package.model.ts`', 'Tipos del dominio: `WarehousePackage` y uniones literales de prioridad y estado.'],
         ['Estado (servicio)', '`services/package.service.ts`', 'Fuente única de verdad: Signal privada con array inmutable, contadores con `computed()`.'],
         ['ViewModel', '`home/home.page.ts`', 'Estado de la pantalla (búsqueda y filtro como Signals) y lista derivada con `computed()`.'],
         ['Vista', '`home/home.page.html`', 'Plantilla declarativa, sin lógica de negocio.'],
         ['Presentación', '`components/package-card`', 'Recibe `input()` y emite `@Output()`; no conoce el servicio.']], [3, 5, 8])
c.p('**Signals.** Una Signal guarda un valor y avisa a quien lo lee cuando cambia; `computed()` deriva valores memorizados y perezosos. '
    'Junto con `ChangeDetectionStrategy.OnPush`, Angular solo repinta lo que depende del dato que cambió y no hace falta suscribirse a nada.')
c.p('**Accesibilidad.** WCAG 2.1 AA exige, entre otros, nombre accesible en los controles (4.1.2), contraste mínimo de 4,5:1 (1.4.3), '
    'permitir el zoom (1.4.4) y foco visible (2.4.7). Lighthouse (axe-core) los comprueba de forma automática.')

c = Cursor(H['Materiales y métodos'])
c.tabla([['Herramienta', 'Uso'],
         ['Ionic CLI 7 · Angular CLI 22 · Node.js 24', 'Creación, servidor de desarrollo (`ionic serve`) y compilación.'],
         ['TypeScript 6 (strict)', 'Tipado estricto: `strict`, `strictTemplates`, `strictInjectionParameters`.'],
         ['Edge/Chrome DevTools + Playwright', 'Emulación móvil (Pixel 7), consola y capturas reproducibles.'],
         ['Lighthouse 12', 'Auditoría de accesibilidad antes y después de las correcciones.'],
         ['Gemini (Google)', 'IA generativa consultada en la Tarea 5.'],
         ['Docker 29 + Nginx · LocalStack 4 (S3)', 'Contenedor de producción y emulador de AWS en local.'],
         ['Git + GitHub Actions · Vercel', 'Control de versiones, CI/CD y hosting de producción.']], [6, 10])
c.p('Metodología: desarrollo incremental por tareas con un commit por bloque (historial en GitHub), comprobación en el navegador después de '
    'cada cambio y auditoría antes y después de las mejoras de accesibilidad.')

# ---------- Resultados ----------
c = Cursor(H['Resultados y análisis'])
c.h('4.3.1 Tarea 1: andamiaje standalone y modelo de datos')
c.p('Proyecto creado con `ionic start logitrack blank --type=angular-standalone`:')
c.terminal(EV / '01-ionic-start.log', 'Terminal: ionic start (salida real)', lambda l: not l.startswith('npm warn') and l.strip(), 25)
c.p('Tipado estricto activado en `tsconfig.json`:')
c.codigo('\n'.join(l for l in leer(RAIZ / 'tsconfig.json').split('\n') if re.search(r'strict|noImplicit|noProperty|noFallthrough', l)), 'tsconfig.json (extracto)')
c.fichero('src/app/models/package.model.ts')
c.fichero('src/app/services/package.service.ts')
c.p('**Justificación:** la Signal es privada y se publica con `asReadonly()`, así ningún componente puede cambiar el estado por su cuenta. '
    '`updateStatus` crea un array nuevo (inmutabilidad), lo que encaja con `OnPush`. El filtro es una función pura, fácil de probar.')
c.p('Ejecución en local con `ionic serve`:')
c.terminal(EV / '07-ionic-serve.log', 'Terminal: ionic serve --port 8103', lambda l: l.strip())
c.img(EV / 'v2-lista.png', 'Figura 1. App servida con ionic serve en http://localhost:8103 (emulación Pixel 7)', alto=12)

c.h('4.3.2 Tarea 2: vista declarativa y enlace de datos')
c.fichero('src/app/home/home.page.html')
c.bullets(['**Control de flujo moderno:** `@for (...; track pkg.id)`, `@empty` para la lista vacía y `@if` para distinguir "sin resultados" de "cinta vacía".',
           '**Interpolación:** contadores, código, destino, peso y hora.',
           '**Property binding:** `[class]="\'status-\' + pkg().status"` cambia el borde de color según el estado; `[disabled]` desactiva acciones ya resueltas.',
           '**Event binding:** `(ionInput)`, `(ionChange)`, `(statusChange)` y `(click)`.'])
c.imgs([(EV / 'v2-lista.png', 'Lista con los 3 estados'), (EV / 'v2-busqueda.png', 'Búsqueda "G7"'), (EV / 'v2-vacio.png', 'Estado vacío')], alto=9.5)
c.p('Consola del navegador durante la sesión (sin advertencias ni errores de renderizado):')
c.terminal(EV / '08-consola.log', 'Consola DevTools', lambda l: l.strip())

c.h('4.3.3 Tarea 3: componente reutilizable PackageCard')
c.fichero('src/app/components/package-card/package-card.component.ts')
c.fichero('src/app/components/package-card/package-card.component.html')
c.codigo('<!-- home.page.html, dentro del @for -->\n<app-package-card [pkg]="pkg" (statusChange)="onStatusChange($event)"></app-package-card>\n\n'
         '// home.page.ts\nonStatusChange(event: StatusChangeEvent): void {\n  this.service.updateStatus(event.id, event.newStatus);\n}', 'Integración en el componente padre')
c.p('**Desacoplamiento:** la tarjeta no inyecta `PackageService`; recibe `input.required<WarehousePackage>()` y emite `{ id, newStatus }` '
    'tipado como `PackageStatus` (más estricto que `string`). Puede reutilizarse en cualquier otra pantalla.')
c.imgs([(EV / 'v2-lista.png', 'ANTES: LTK-A1B2-ES en tránsito'), (EV / 'v2-tras-inspeccionar.png', 'DESPUÉS de pulsar ✓: inspeccionado, borde verde, contadores actualizados')], alto=11)

c.h('4.3.4 Tarea 4: auditoría de accesibilidad (WCAG 2.1 AA)')
c.img(EV / 'lh-inicial.png', f'Figura. Lighthouse inicial: {lh("inicial")}/100', ancho=14)
c.tabla([['#', 'Problema detectado', 'Criterio WCAG 2.1', 'Solución implementada'],
         ['1', 'Botones solo con icono sin nombre accesible.', '4.1.2 Nombre, función, valor', '`[attr.aria-label]` descriptivo con el código del paquete; `aria-hidden` en el icono; `aria-label` en buscador y selector.'],
         ['2', 'Contraste insuficiente en `ion-badge` (1,6:1), texto secundario y barra en modo oscuro (3,2:1).', '1.4.3 Contraste mínimo', 'Insignias con fondo oscuro y texto blanco (≥ 4,5:1); variable `--lt-muted` distinta en claro y oscuro (`prefers-color-scheme`).'],
         ['3', '`user-scalable=no` y `maximum-scale=1` impiden el zoom.', '1.4.4 Cambio de tamaño del texto', 'Se elimina la restricción del `meta viewport`.'],
         ['4', 'Idioma inglés y título genérico.', '3.1.1 Idioma · 2.4.2 Titulado', '`lang="es"` y título "LogiTrack Express · Recepción".'],
         ['5', 'Áreas táctiles pequeñas para operarios con guantes; foco poco visible.', '2.5.5 Tamaño del objetivo · 2.4.7 Foco visible', 'Botones de 48×48 px, `:focus-visible` de 3 px y contadores con `aria-live="polite"`.']], [0.7, 4.5, 3.3, 7.5])
c.fichero('src/app/components/package-card/package-card.component.scss', 'package-card.component.scss (tras las correcciones)')
c.img(EV / 'lh-final.png', f'Figura. Lighthouse final: {lh("final")}/100', ancho=14)

c.h('4.3.5 Tarea 5: interacción con IA y refactorización reactiva')
c.p('**Prompt exacto (Gemini, 30/11/2026):**')
c.codigo('Tengo una app Ionic 8 con Angular standalone y TypeScript estricto. En home.page.ts tengo un ion-searchbar y una lista de paquetes '
         '(interfaz WarehousePackage con id, trackingCode, destinationHub, weightKg, priority, status y timestamp) que me da un PackageService. '
         'Genérame un método de filtrado reactivo para la barra de búsqueda que filtre por trackingCode usando operadores de RxJS '
         '(debounceTime, distinctUntilChanged, switchMap). Dame el código TypeScript del componente y el HTML del searchbar.', size=8.5)
c.img(EV / '20-gemini.jpg', 'Figura. Conversación real con Gemini', ancho=15)
c.codigo(leer(EV / 'ia-codigo-gemini.ts'), 'Respuesta de Gemini: home.page.ts')
c.p('En el HTML propuso `[formControl]="searchControl" debounce="0"` en el `ion-searchbar` y `@if (filteredPackages$ | async; as packages)` con `@for`.')
c.p('**Análisis crítico:**')
c.tabla([['Aspecto', 'Qué hace la IA', 'Valoración'],
         ['Fugas de memoria', 'No hay `subscribe()` manual: usa el pipe `async`, que cancela al destruir la vista.', 'Correcto aquí, pero frágil: el método depende de un `getPackages()` que no existe; al "arreglarlo" con un `subscribe()` en el constructor habría fuga sin `takeUntilDestroyed()`.'],
         ['Tipado', 'Redefine `WarehousePackage` con otras uniones (`low/normal/high/urgent`, `pending/delivered`) y `timestamp: string | Date`.', 'Incumple la Tarea 1: duplica y contradice el modelo; devuelve arrays mutables.'],
         ['API inexistente', 'Llama a `packageService.getPackages()` "suponiendo que devuelve Observable".', 'No compila con nuestro servicio basado en Signals.'],
         ['Operadores', '`switchMap` sobre un filtrado síncrono en memoria.', 'Solo aporta con peticiones asíncronas (HTTP); aquí añade complejidad. Pasa a minúsculas códigos que son en mayúsculas.'],
         ['Coherencia', 'Solo filtra por texto.', 'No combina el filtro de prioridad ni reacciona a los cambios de estado: la lista se queda desfasada tras pulsar ✓ o ✗.'],
         ['Dependencias', 'Importa `CommonModule`, `ReactiveFormsModule` y `of` sin usar.', 'Peso innecesario con el control de flujo nuevo.']], [2.6, 6, 7.4])
c.fichero('src/app/home/home.page.ts', 'Código final integrado: home.page.ts (Signals + computed)')
diff = subprocess.run(['git', 'diff', '--no-index', '--no-color', str(EV / 'ia-codigo-gemini.ts'), 'src/app/home/home.page.ts'],
                      cwd=RAIZ, capture_output=True, text=True, encoding='utf-8').stdout.replace('\r\n', '\n')
c.codigo('\n'.join(l for l in diff.split('\n') if not l.startswith(('diff ', 'index '))), 'Diff: respuesta de la IA → código final')
c.p('**Por qué es superior y seguro en memoria:** no hay ninguna suscripción; `computed()` es perezoso y memorizado y sus dependencias se '
    'liberan con el componente, así que no puede haber fugas. La lista depende a la vez del estado del servicio, del texto y de la prioridad, '
    'y siempre está sincronizada. El debounce lo hace el propio `ion-searchbar` (`[debounce]="250"`) y se reutiliza el modelo estricto de la Tarea 1.')

c.h('4.3.6 Despliegue local: Docker + emulador de AWS (LocalStack) y CI/CD')
c.fichero('Dockerfile', 'Dockerfile (multietapa: Node compila, Nginx sirve)')
c.fichero('docker/nginx.conf')
c.fichero('docker-compose.yml')
c.fichero('localstack/init/01-s3-website.sh', 'localstack/init/01-s3-website.sh (bucket S3 como web estática)')
c.terminal(EV / '03-docker-compose.log', 'Terminal: docker compose up -d --build (construcción de la imagen)', lambda l: l.strip() and 'Error response' not in l and 'Container' not in l, 14)
c.terminal(EV / '04-docker-ps.log', 'Terminal: docker compose ps', lambda l: l.strip())
c.terminal(EV / '05-localstack.log', 'Terminal: docker compose logs localstack', lambda l: l.strip() and 'Completed' not in l, 20)
c.imgs([(EV / 'docker-nginx.png', 'Nginx en Docker: localhost:8090'), (EV / 'localstack-s3.png', 'S3 en LocalStack: logitrack-web')], alto=10)
c.p('**CI/CD con GitHub Actions** (`.github/workflows/ci-cd.yml`): (1) **calidad**: `npm ci`, lint y build de producción; (2) **docker-aws-local**: '
    'construye y prueba la imagen y despliega en S3 sobre un servicio LocalStack, comprobando la respuesta con `curl`; (3) **vercel**: despliegue '
    'a producción solo desde `main` y solo si lo anterior pasa.')
c.fichero('.github/workflows/ci-cd.yml')
if (EV / 'ci-github.png').exists():
    c.img(EV / 'ci-github.png', 'Figura. Ejecución del pipeline en GitHub Actions', ancho=15)

c.h('4.3.7 Despliegue en Vercel')
c.p('URL de producción: **https://logitrack-express-di.vercel.app**')
c.fichero('vercel.json')
c.terminal(EV / '06-vercel.log', 'Terminal: vercel deploy --prod', lambda l: re.search(r'Inspect|Production|Aliased|readyState', l))
c.img(EV / 'vercel.png', 'Figura. Aplicación en producción en Vercel (emulación Pixel 7)', alto=11)

# ---------- 5-9 ----------
c = Cursor(H['5. CONCLUSIONES'])
c.p(f'Se han cumplido los objetivos: la aplicación separa modelo, estado, ViewModel y vista; `PackageCard` es reutilizable y no depende del servicio; '
    f'la interfaz cumple WCAG 2.1 AA con Lighthouse {lh("final")}/100 (desde {lh("inicial")}). La IA fue útil como punto de partida, pero su código no '
    'compilaba con el proyecto, duplicaba el modelo con tipos incompatibles y usaba RxJS donde Signals es más simple y seguro. El mismo build se despliega '
    'en Docker, en un S3 emulado y en Vercel, con CI/CD automático.')
c = Cursor(H['6. LÍNEAS'])
c.bullets(['Persistencia real con una API REST y sincronización sin conexión (Capacitor + almacenamiento local).',
           'Lectura de códigos con la cámara (Capacitor Barcode Scanner) para no teclear el código.',
           'Pruebas unitarias del servicio y del componente (Vitest) y pruebas E2E con Playwright dentro del pipeline.'])
c = Cursor(H['7. BIBLIOGRAF'])
c.bullets(['Ionic Framework. Documentación de componentes. https://ionicframework.com/docs/components',
           'Angular. Signals y control de flujo. https://angular.dev/guide/signals · https://angular.dev/guide/templates/control-flow',
           'W3C. Web Content Accessibility Guidelines (WCAG) 2.1. https://www.w3.org/TR/WCAG21/',
           'Google. Lighthouse accessibility scoring. https://developer.chrome.com/docs/lighthouse/accessibility/',
           'LocalStack. Documentación de S3. https://docs.localstack.cloud/aws/services/s3/',
           'Vercel. Documentación de la CLI. https://vercel.com/docs/cli'])
c = Cursor(H['8. ANEXOS'])
c.bullets(['Código fuente y CI/CD: https://github.com/ricoric44/logitrack-express',
           'Producción: https://logitrack-express-di.vercel.app',
           'Informes completos de Lighthouse (HTML): carpeta `logitrack-evidencias/` (`lh-inicial.report.html`, `lh-final.report.html`).',
           'Arranque local: `docker compose up -d --build` → app en http://localhost:8090 y S3 en http://logitrack-web.s3-website.localhost.localstack.cloud:4566'])
set_texto(H['9. OTROS'], '9. OTROS PUNTOS')
c = Cursor(H['Aportaciones personales'])
c.p('Además de lo pedido: modo oscuro con contraste AA pensado para almacenes con poca luz, áreas táctiles de 48 px para trabajar con guantes y '
    'contadores anunciados por lector de pantalla (`aria-live`).')

# ---------- Índice paginado (dos pasadas: se mide la página real de cada apartado en el PDF) ----------
ENTRADAS = [('1. Justificación del proyecto', 'JUSTIFICACIÓN DEL PROYECTO'), ('2. Introducción', 'INTRODUCCIÓN'), ('3. Objetivos', '3. OBJETIVOS'),
            ('4. Desarrollo', '4. DESARROLLO'), ('    4.1 Fundamentación teórica', 'Fundamentación teórica'), ('    4.2 Materiales y métodos', 'Materiales y métodos'),
            ('    4.3 Resultados y análisis', 'Resultados y análisis'), ('        Tarea 1: andamiaje y modelo', '4.3.1'), ('        Tarea 2: vista declarativa', '4.3.2'),
            ('        Tarea 3: componente PackageCard', '4.3.3'), ('        Tarea 4: accesibilidad WCAG 2.1 AA', '4.3.4'), ('        Tarea 5: IA y refactorización', '4.3.5'),
            ('        Docker + LocalStack (AWS) y CI/CD', '4.3.6'), ('        Despliegue en Vercel', '4.3.7'), ('5. Conclusiones', 'CONCLUSIONES'),
            ('6. Líneas de investigación futuras', 'LÍNEAS DE INVESTIGACIÓN'), ('7. Bibliografía', 'BIBLIOGRAFÍA'), ('8. Anexos', 'ANEXOS'), ('9. Otros puntos', 'OTROS PUNTOS')]
indice = Cursor(H['ÍNDICE PAGINADO'])
celdas = []
for titulo, _ in ENTRADAS:
    par = indice.p(after=2); par.paragraph_format.tab_stops.add_tab_stop(Cm(15.5), alignment=2, leader=1)
    indice.runs(par, titulo + '\t', size=11); celdas.append(par)

def exportar(destino_docx):
    d.save(destino_docx)
    subprocess.run([SOFFICE, '--headless', '--convert-to', 'pdf', '--outdir', str(SAL), str(destino_docx)], check=True, capture_output=True)
    return SAL / (Path(destino_docx).stem + '.pdf')

import fitz
docx_path = SAL / f'{NOMBRE}.docx'
pdf = exportar(docx_path)
doc = fitz.open(pdf); paginas = {}
for _, clave in ENTRADAS:
    for i in range(2, len(doc)):
        if clave.upper() in doc[i].get_text().upper(): paginas[clave] = i + 1; break
doc.close()
for par, (_, clave) in zip(celdas, ENTRADAS):
    par.add_run(str(paginas.get(clave, ''))).font.size = Pt(11)
pdf = exportar(docx_path)
print('Generado', pdf, '| páginas del índice:', paginas)
