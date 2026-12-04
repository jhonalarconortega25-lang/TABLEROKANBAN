// Datos reales del proyecto del curso Gestión de Proyectos (Grupo 6):
// "Historias que inspiran" – libro digital interactivo para los niños de Vidawasi (GP-VID-2026-01).
// Fuente: Acta de constitución, Plan de alcance ágil, Roadmap, Plan financiero, Plan de riesgos
// y Plan de gestión de interesados (carpeta compartida del grupo en Drive).
// Estado: proyecto completado. IDs fijos para que todos los dispositivos converjan a los mismos datos.
import type { Attachment, ChecklistItem, Comment, HistoryEntry, Meeting, Member, Milestone, PlannerData, Priority, Sprint, Task } from '../types';

/** Cambia este valor para volver a publicar estos datos en todos los navegadores y en la base del equipo. */
export const DATA_RELEASE = 'vidawasi-cierre-2026-12-04';
export const RELEASE_MARKER_ID = `release-${DATA_RELEASE}`;

const at = (iso: string, hourLima = 16) => `${iso}T${String(hourLima + 5).padStart(2, '0')}:00:00.000Z`;

const DRIVE = {
  propuesta: 'https://drive.google.com/file/d/1MRlq_MZe4-7PEQpQXOSPB_3w6qwNEz0E/view',
  businessCase: 'https://drive.google.com/file/d/1v_cPgoVoNIgwjmuIIeyGQ4bSaKnohW5W/view',
  interesados: 'https://drive.google.com/file/d/1cYCyvEX3Q8239KVnUepmpx0qJ9MjhlCr/view',
  acta: 'https://drive.google.com/file/d/1eZAvPqKZ18nYZccQfeNXB1cyAYT41X4W/view',
  alcance: 'https://docs.google.com/document/d/10PNeAUlf8j47y1NdBLtdJ2URipQTq3wXfzQbrKENLqI/edit',
  roadmap: 'https://drive.google.com/file/d/1j0W7Ww17f8lCqc4cX2D7txlBagQBc-YR/view',
  financiero: 'https://docs.google.com/spreadsheets/d/1Pbdqwkchqrx9AN5o_hEwUan_FX3IiRtZO_KANn1KpTA/edit',
  riesgos: 'https://docs.google.com/spreadsheets/d/1p4m62bVIRgAzlCQWlkExNL93j0di0N-LE44Aoixzegg/edit',
};

export function createProjectData(): PlannerData {
  const created = at('2026-09-04', 9);

  const members: Member[] = [
    { id: 'm-jhon', name: 'Jhon', role: 'Project Manager – Jhon Alarcón', colorIndex: 0, createdAt: created },
    { id: 'm-youssef', name: 'Youssef', role: 'Product Owner – Youssef Quesada', colorIndex: 1, createdAt: created },
    { id: 'm-mauricio', name: 'Mauricio', role: 'Desarrollador (guardado) – Mauricio Maggino', colorIndex: 2, createdAt: created },
    { id: 'm-gabriela', name: 'Gabriela', role: 'Desarrolladora (navegación e interfaz) – Gabriela Chacón', colorIndex: 3, createdAt: created },
    { id: 'm-ashly', name: 'Ashly', role: 'Desarrolladora (dibujo y coloreado) – Ashly Tito', colorIndex: 4, createdAt: created },
  ];
  const [jhon, youssef, mauricio, gabriela, ashly] = members;
  const all = members.map((m) => m.id);

  const sp = (number: number, name: string, goal: string, startDate: string, endDate: string, owner: Member): Sprint => ({
    id: `s-${number}`, number, name, goal, startDate, endDate, ownerId: owner.id, status: 'finished', createdAt: created,
  });
  const sprints: Sprint[] = [
    sp(0, 'Inicio y Sprint 0: adquisición', 'Aprobar el acta y los planes; Sprint 0 (26/09–01/10): compra de tabletas y lápices táctiles.', '2026-09-04', '2026-10-01', jhon),
    sp(1, 'Interfaz base y experiencia táctil', 'Infraestructura visual en tablet horizontal, navegación por páginas y motor de dibujo inicial con lápiz.', '2026-10-02', '2026-10-08', gabriela),
    sp(2, 'Biblioteca, catálogo y guardado', 'Pantalla de inicio, “Mis Trabajos”, catálogo de historias seguras y persistencia del trabajo del niño.', '2026-10-09', '2026-10-15', mauricio),
    sp(3, 'Herramientas creativas adicionales', 'Bote de pintura (relleno por área) y sistema de stickers interactivos.', '2026-10-16', '2026-10-22', ashly),
    sp(4, 'Gobernanza y lápices táctiles', 'Redefinido: compatibilidad con lápices en Android e iOS; la US-10 (control parental) se cerró en la versión final del 27/11.', '2026-10-23', '2026-10-29', youssef),
    sp(5, 'Pruebas e historias de ejemplo', 'Pruebas en tableta con la herramienta Probar lápiz e historias de ejemplo para el piloto. Cerrado parcial.', '2026-10-30', '2026-11-12', youssef),
    sp(6, 'Capacitación, piloto y cierre', 'Capacitación, piloto e indicadores cerrados sin registro ni medición dentro del curso; cierre del proyecto.', '2026-11-13', '2026-12-04', jhon),
  ];
  const S = Object.fromEntries(sprints.map((s) => [s.number, s])) as Record<number, Sprint>;

  let n = 0;
  const cl = (...items: string[]): ChecklistItem[] => items.map((text) => ({ id: `c-${++n}`, text, done: true }));
  const link = (name: string, url: string, addedAt: string): Attachment => ({ id: `a-${++n}`, name, url, addedAt });
  const note = (author: Member, text: string, when: string): Comment => ({ id: `k-${++n}`, authorId: author.id, text, createdAt: when });

  const mk = (
    id: string,
    title: string,
    o: {
      who: Member; sprint: number; phase: string; prio: Priority; start: string; due: string; done?: string;
      desc?: string; collab?: Member[]; checklist?: ChecklistItem[]; files?: [string, string][]; comments?: [Member, string][]; weight?: number;
    },
  ): Task => {
    const doneDay = o.done ?? o.due;
    return {
      id: `t-${id}`,
      title,
      description: o.desc ?? '',
      assigneeId: o.who.id,
      collaboratorIds: (o.collab ?? []).map((m) => m.id),
      startDate: o.start,
      dueDate: o.due,
      status: 'done',
      priority: o.prio,
      sprintId: S[o.sprint].id,
      phase: o.phase,
      checklist: o.checklist ?? [],
      comments: (o.comments ?? []).map(([m, t]) => note(m, t, at(doneDay, 17))),
      attachments: (o.files ?? []).map(([name, url]) => link(name, url, at(doneDay, 15))),
      weight: o.weight ?? 1,
      meetingId: null,
      createdAt: at(o.start, 9),
      updatedAt: at(doneDay, 16),
      completedAt: at(doneDay, 16),
    };
  };

  const tasks: Task[] = [
    // ---- Sprint 0 · Inicio y planificación ----
    mk('ong', 'Reunión inicial con Vidawasi y carta de conformidad', { who: jhon, sprint: 0, phase: 'Inicio', prio: 'high', start: '2026-09-04', due: '2026-09-11', collab: [youssef, mauricio, gabriela, ashly], desc: 'Presentar la propuesta “Historias que inspiran” a la ONG y obtener su conformidad para trabajar con los niños de la ciudadela.', checklist: cl('Propuesta del proyecto para la ONG', 'Reunión con el punto de contacto', 'Correo de conformidad recibido'), files: [['Grupo 6 - Proyecto para ONG', DRIVE.propuesta]] }),
    mk('bc', 'Business Case del proyecto', { who: jhon, sprint: 0, phase: 'Inicio', prio: 'high', start: '2026-09-05', due: '2026-09-12', collab: [youssef], desc: 'Justificación, alineamiento con ODS 3 y ODS 4, beneficios esperados y opciones (MVP y versión extendida).', checklist: cl('Problema y oportunidad', 'Alineamiento con la misión de Vidawasi', 'Análisis de opciones', 'Revisión del equipo'), files: [['01 Business Case', DRIVE.businessCase]] }),
    mk('int', 'Plan de gestión de interesados', { who: youssef, sprint: 0, phase: 'Interesados', prio: 'medium', start: '2026-09-12', due: '2026-09-16', collab: [jhon, ashly], desc: 'Ficha de interesados: Psicología infantil, Dirección Ejecutiva, sponsor, equipo, niños, familias y otras ONG, con su poder/importancia y acciones.', checklist: cl('Identificar interesados', 'Matriz poder / importancia', 'Preocupaciones y acciones por interesado'), files: [['02 Plan de Gestión de Interesados', DRIVE.interesados]] }),
    mk('acta', 'Acta de constitución del proyecto', { who: jhon, sprint: 0, phase: 'Inicio', prio: 'high', start: '2026-09-12', due: '2026-09-17', collab: [youssef, mauricio, gabriela, ashly], weight: 2, desc: 'GP-VID-2026-01. Objetivos, alcance, hitos, presupuesto (S/ 2,028.82), riesgos iniciales y firmas del patrocinador y del director del proyecto.', checklist: cl('Caso de negocio y objetivos con indicadores', 'Alcance, entregables y exclusiones', 'Cronograma de hitos', 'Presupuesto estimado', 'Riesgos, supuestos y restricciones', 'Firma del patrocinador (Jesús Dongo)'), files: [['Acta de Constitución', DRIVE.acta]], comments: [[jhon, 'Acta aprobada y firmada por el patrocinador. Punto de contacto designado.']] }),
    mk('req', 'Levantamiento y validación de requerimientos', { who: youssef, sprint: 0, phase: 'Alcance', prio: 'high', start: '2026-09-18', due: '2026-09-25', collab: [gabriela, ashly, mauricio], desc: 'Requerimientos funcionales y no funcionales (rendimiento ≤ 2 s, ergonomía infantil, guardado local, privacidad) con criterios de aceptación.', checklist: cl('Entrevista con Psicología infantil', 'Requerimientos funcionales', 'Requerimientos no funcionales', 'Criterios de aceptación validados con Vidawasi') }),
    mk('alc', 'Plan de alcance ágil y Product Backlog', { who: youssef, sprint: 0, phase: 'Alcance', prio: 'high', start: '2026-09-18', due: '2026-09-26', collab: [jhon], weight: 2, desc: 'Declaración de alcance y backlog con 4 épicas y 10 historias de usuario (US-01 a US-10) priorizadas por sprint.', checklist: cl('Descripción del producto y entregables', 'Límites y criterios de aceptación', 'Épicas y features', 'Historias de usuario priorizadas'), files: [['04 Plan de Alcance Ágil', DRIVE.alcance]] }),
    mk('rm', 'Roadmap de sprints', { who: youssef, sprint: 0, phase: 'Cronograma', prio: 'medium', start: '2026-09-26', due: '2026-09-30', collab: [jhon], desc: 'Objetivo del roadmap y plan de 4 sprints de desarrollo de una semana, del 2 al 29 de octubre.', checklist: cl('Objetivo del roadmap', 'Foco de cada sprint', 'Asignación de historias por sprint'), files: [['04 Roadmap', DRIVE.roadmap]] }),
    mk('fin', 'Plan financiero y presupuesto', { who: jhon, sprint: 0, phase: 'Costos', prio: 'high', start: '2026-09-26', due: '2026-10-01', collab: [mauricio], weight: 2, desc: 'Presupuesto, EDT de costos (paquetes 1.1 a 1.7), costos unitarios, flujo de caja (curva S) y control de costos.', checklist: cl('Supuestos financieros', 'EDT de costos y cuentas de control', 'Costos unitarios', 'Flujo de caja y curva S', 'Reglas de control de costos'), files: [['05 Plan Financiero y Presupuesto', DRIVE.financiero]] }),
    mk('rsk', 'Plan de gestión de riesgos', { who: jhon, sprint: 0, phase: 'Riesgos', prio: 'high', start: '2026-09-26', due: '2026-10-01', collab: [mauricio, gabriela], weight: 2, desc: '11 riesgos identificados, matriz de probabilidad e impacto, planes de respuesta y contingencia (reserva S/ 232.95).', checklist: cl('Registro de riesgos', 'Matriz probabilidad × impacto', 'Planes de respuesta y contingencia', 'Responsables asignados'), files: [['06 Plan de Riesgos', DRIVE.riesgos]] }),
    mk('adq', 'Adquisición de tabletas y lápices táctiles', { who: jhon, sprint: 0, phase: 'Adquisiciones', prio: 'high', start: '2026-09-22', due: '2026-10-01', collab: [mauricio], desc: '4 tabletas Tab One de 8.7" y 4 lápices táctiles, más la suscripción de Claude para el desarrollo del MVP.', checklist: cl('Cotizaciones', 'Compra de 4 tabletas', 'Compra de 4 lápices táctiles', 'Suscripción de Claude activa') }),

    // ---- Sprint 1 · Interfaz base y experiencia táctil ----
    mk('us01', 'US-01 · Adaptar la interfaz a tablet horizontal', { who: gabriela, sprint: 1, phase: 'Desarrollo', prio: 'high', start: '2026-10-02', due: '2026-10-05', desc: 'Épica E1 · F1.1. Formato landscape con botones grandes y zonas táctiles óptimas para niños.', checklist: cl('Layout landscape', 'Botones grandes', 'Prueba en las tabletas del piloto') }),
    mk('us02', 'US-02 · Navegación entre páginas del libro', { who: gabriela, sprint: 1, phase: 'Desarrollo', prio: 'high', start: '2026-10-03', due: '2026-10-07', desc: 'Épica E1 · F1.2. Avanzar y retroceder con gestos táctiles o botones laterales.', checklist: cl('Gestos de deslizamiento', 'Botones laterales', 'Transición fluida entre páginas') }),
    mk('us06', 'US-06 · Motor de dibujo con lápiz táctil', { who: ashly, sprint: 1, phase: 'Desarrollo', prio: 'high', start: '2026-10-02', due: '2026-10-08', weight: 3, desc: 'Épica E3 · F3.1. Trazos y escritura con pinceles, paleta de colores y borrador.', checklist: cl('Trazo con lápiz táctil', 'Pinceles y grosores', 'Paleta de colores', 'Borrador') }),
    mk('proto', 'Diseño del prototipo y revisión con Vidawasi', { who: gabriela, sprint: 1, phase: 'Diseño', prio: 'high', start: '2026-10-02', due: '2026-10-08', collab: [youssef, ashly], desc: 'Prototipo de la experiencia e interfaz infantil revisado con el punto de contacto de la ONG (hito 3).', checklist: cl('Prototipo navegable para tableta horizontal') }),

    // ---- Sprint 2 · Biblioteca, catálogo y guardado ----
    mk('us03', 'US-03 · Pantalla de inicio con portadas', { who: gabriela, sprint: 2, phase: 'Desarrollo', prio: 'high', start: '2026-10-09', due: '2026-10-12', desc: 'Épica E2 · F2.1. Portadas visuales e íconos grandes para elegir la historia a leer o editar.' }),
    mk('us04', 'US-04 · Sección “Mis Trabajos”', { who: mauricio, sprint: 2, phase: 'Desarrollo', prio: 'medium', start: '2026-10-10', due: '2026-10-14', desc: 'Épica E2 · F2.2. Abrir las historias guardadas y personalizadas anteriormente.' }),
    mk('us05', 'US-05 · Catálogo de historias anonimizadas y aprobadas', { who: youssef, sprint: 2, phase: 'Desarrollo', prio: 'high', start: '2026-10-09', due: '2026-10-15', collab: [mauricio], desc: 'Épica E2 · F2.3. Solo historias anonimizadas y aprobadas; acceso con PIN del tutor.', checklist: cl('Lista de verificación de anonimización', 'Doble revisión (equipo y Psicología)', 'Acceso con PIN del tutor') }),
    mk('us09', 'US-09 · Guardado de copias personalizadas', { who: mauricio, sprint: 2, phase: 'Desarrollo', prio: 'high', start: '2026-10-09', due: '2026-10-15', weight: 3, desc: 'Épica E4 · F4.1. Guardar la historia editada sin sobrescribir la original; guardado local automático cada 30 s.', checklist: cl('Guardado manual', 'Guardado local automático') }),

    // ---- Sprint 3 · Herramientas creativas ----
    mk('us07', 'US-07 · Bote de pintura (relleno por área)', { who: ashly, sprint: 3, phase: 'Desarrollo', prio: 'medium', start: '2026-10-16', due: '2026-10-20', desc: 'Épica E3 · F3.2. Pintar regiones cerradas de las ilustraciones.' }),
    mk('us08', 'US-08 · Stickers: seleccionar, mover y escalar', { who: ashly, sprint: 3, phase: 'Desarrollo', prio: 'medium', start: '2026-10-16', due: '2026-10-22', collab: [gabriela], desc: 'Épica E3 · F3.2. Decorar la historia con figuras y personajes.', checklist: cl('Banco de stickers', 'Mover y escalar', 'Integración con el lienzo') }),
    mk('use3', 'Ajustes por retroalimentación: colores y trazos', { who: ashly, sprint: 3, phase: 'Desarrollo', prio: 'medium', start: '2026-10-21', due: '2026-11-02', collab: [gabriela], desc: 'Más colores y trazos diferenciados (plumón, crayón, aerosol y arcoíris), acordados en la reunión del 02/11.' }),

    // ---- Sprint 4 · Gobernanza y MVP ----
    mk('us10', 'US-10 · Autorización del tutor antes de publicar', { who: mauricio, sprint: 4, phase: 'Desarrollo', prio: 'high', start: '2026-10-23', due: '2026-10-29', done: '2026-11-27', collab: [youssef], desc: 'Épica E4 · F4.2. El tutor revisa cada cuaderno con el protocolo de anonimización y decide si se publica. Cerrada en la versión final del 27/11.', checklist: cl('Zona de tutores con PIN de 6 dígitos y bloqueo por intentos', 'Protocolo de anonimización', 'Publicación controlada en el catálogo') }),
    mk('lapiz', 'Compatibilidad con lápices táctiles en Android e iOS', { who: ashly, sprint: 4, phase: 'Desarrollo', prio: 'high', start: '2026-11-06', due: '2026-11-27', collab: [gabriela, mauricio], desc: 'Historia nueva del Sprint 4 redefinido: detección del lápiz, rechazo de la palma, pasar páginas con el lápiz, borrar con la goma y herramienta Probar lápiz (11 pruebas por tableta).' }),
    mk('mvp', 'Versión final del MVP (historias_final.html)', { who: youssef, sprint: 4, phase: 'Desarrollo', prio: 'high', start: '2026-10-23', due: '2026-10-29', done: '2026-11-27', collab: [gabriela, ashly, mauricio], weight: 3, desc: 'Integra las cuatro épicas: lectura, dibujo, relleno, stickers, guardado, Mis Trabajos, Mi cuaderno, 3 libros de ejemplo y zona de tutores. Publicada en historiasqueinspiran.netlify.app.', checklist: cl('Integración de módulos', 'Mi cuaderno y libros de ejemplo', 'Publicación web') }),

    // ---- Sprint 5 · Pruebas, historias y capacitación ----
    mk('qa', 'Pruebas de funcionalidad, usabilidad y privacidad', { who: mauricio, sprint: 5, phase: 'Calidad', prio: 'high', start: '2026-10-30', due: '2026-11-06', collab: [youssef, gabriela, ashly], weight: 2, desc: 'Cerrado parcial: herramienta Probar lápiz con 11 pruebas por tableta; el registro de incidencias no se documentó.', comments: [[jhon, 'Cerrado parcial: falta el registro de pruebas en tabletas.']] }),
    mk('fix', 'Registro de incidencias y correcciones', { who: ashly, sprint: 5, phase: 'Calidad', prio: 'medium', start: '2026-11-04', due: '2026-11-10', collab: [gabriela, mauricio], desc: 'Cerrado sin registro de incidencias.' }),
    mk('hist', 'Historias iniciales: libros de ejemplo Lumi, Pío y Tika', { who: jhon, sprint: 5, phase: 'Contenido', prio: 'high', start: '2026-10-30', due: '2026-11-12', done: '2026-11-27', collab: [youssef], desc: 'Cerrado parcial: tres libros de ejemplo creados por el equipo, como prevé la contingencia de RSK-001. No se recibieron historias autorizadas por las familias.', comments: [[jhon, 'Cerrado parcial (contingencia de RSK-001).']] }),
    mk('guia', 'Guía básica de uso para el personal', { who: ashly, sprint: 5, phase: 'Capacitación', prio: 'medium', start: '2026-11-06', due: '2026-11-12', collab: [gabriela], desc: 'Cerrado sin registro de entrega.' }),

    // ---- Sprint 6 · Piloto y cierre ----
    mk('cap', 'Capacitación al personal y voluntariado', { who: ashly, sprint: 6, phase: 'Capacitación', prio: 'high', start: '2026-11-13', due: '2026-11-13', collab: [gabriela], desc: 'Meta: 100% del personal capacitado (hito 6). Cerrado sin registro de asistencia.', comments: [[jhon, 'Cerrado sin evidencia de capacitación.']] }),
    mk('pil', 'Ejecución del piloto de cuatro semanas', { who: jhon, sprint: 6, phase: 'Piloto', prio: 'high', start: '2026-11-13', due: '2026-12-02', collab: [youssef, mauricio, gabriela, ashly], weight: 3, desc: 'Hito 7. Cerrado sin informe de indicadores dentro del curso.', comments: [[jhon, 'Cerrado sin medición de indicadores.']] }),
    mk('kpi', 'Seguimiento de indicadores del piloto', { who: youssef, sprint: 6, phase: 'Piloto', prio: 'high', start: '2026-11-20', due: '2026-12-02', collab: [mauricio], desc: 'Encuesta (meta ≥ 70%), 50 WAU / 100 MAU, +25% voluntarios y 100% capacitados. Cerrado sin medir: encuesta no aplicada y la app no registra usuarios.' }),
    mk('inf', 'Informe de resultados del piloto', { who: jhon, sprint: 6, phase: 'Cierre', prio: 'high', start: '2026-11-30', due: '2026-12-03', collab: [youssef], desc: 'Informe final del proyecto (docx) con los indicadores marcados como no medidos.' }),
    mk('cierre', 'Presentación de resultados, aceptación y cierre', { who: jhon, sprint: 6, phase: 'Cierre', prio: 'high', start: '2026-12-01', due: '2026-12-04', done: '2026-12-03', collab: [youssef, mauricio, gabriela, ashly], weight: 2, desc: 'Presentar resultados a Vidawasi y al docente, obtener la aceptación del producto y cerrar el proyecto (hito 8).', checklist: cl('Presentación final preparada', 'Lecciones aprendidas', 'Archivo de entregables en Drive'), comments: [[jhon, 'Proyecto cerrado: 4 entregables completos y 3 cerrados de forma parcial o sin medición.']] }),
  ];

  const mt = (id: string, title: string, date: string, time: string, sprint: number, objective: string, agreements: string, durationMin = 45): Meeting => ({
    id: `r-${id}`, title, date, time, durationMin, participantIds: all, objective, agenda: '', agreements, actionItems: [], sprintId: S[sprint].id, createdAt: at(date, 9),
  });
  const meetings: Meeting[] = [
    mt('acta', 'Aprobación del acta con el patrocinador', '2026-09-17', '18:00', 0, 'Revisar y firmar el acta de constitución.', 'Acta firmada por Jesús Dongo y Jhon Alarcón.'),
    mt('r1', 'Reunión 1: kick-off y planificación', '2026-10-19', '19:00', 3, 'Presentar el alcance acordado con Vidawasi y el backlog; priorizar historias.', 'Responsables asignados; MVP como archivo HTML único, sin dependencias y en español.', 60),
    mt('r2', 'Reunión 2: revisión del Sprint 1 y lienzo de dibujo', '2026-10-26', '19:00', 4, 'Demostrar las historias del Sprint 1 y definir las herramientas de dibujo.', 'Diseño visual para niños de 8 a 12 años en tablets.', 75),
    mt('r3', 'Reunión 3: avance de la Épica E3', '2026-11-02', '19:00', 5, 'Revisar bote de pintura y stickers.', 'Más colores y trazos (plumón, crayón, aerosol, arcoíris); tablero actualizado.', 90),
    mt('r4', 'Reunión 4: PIN del tutor, riesgos y Avance Semana 11', '2026-11-06', '19:00', 5, 'Seguridad del acceso del tutor y actualización de planes.', 'PIN de 6 dígitos con bloqueo; matriz de riesgos actualizada; Sprint 4 (US-10) planificado.', 60),
  ];


  const ms = (id: string, title: string, date: string, description: string): Milestone => ({ id: `h-${id}`, title, date, description, createdAt: created });
  const milestones: Milestone[] = [
    ms('1', 'Aprobación del acta y punto de contacto', '2026-09-18', 'Hito 1 del acta de constitución.'),
    ms('2', 'Requerimientos validados', '2026-09-25', 'Hito 2.'),
    ms('3', 'Prototipo revisado con Vidawasi', '2026-10-09', 'Hito 3.'),
    ms('4', 'MVP desarrollado y configurado', '2026-10-30', 'Hito 4.'),
    ms('5', 'Pruebas de funcionalidad, usabilidad y privacidad', '2026-11-06', 'Hito 5.'),
    ms('6', 'Capacitación e inicio del piloto', '2026-11-13', 'Hito 6.'),
    ms('7', 'Fin del piloto y seguimiento de indicadores', '2026-12-02', 'Hito 7.'),
    ms('8', 'Presentación de resultados, aceptación y cierre', '2026-12-04', 'Hito 8.'),
  ];

  const history: HistoryEntry[] = [
    { id: RELEASE_MARKER_ID, at: at('2026-12-03', 18), entity: 'project', entityId: null, action: 'update', summary: 'Proyecto actualizado con los reportes finales: todas las actividades completadas' },
    ...tasks
      .slice()
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
      .map((t): HistoryEntry => ({ id: `hist-${t.id}`, at: t.completedAt!, entity: 'task', entityId: t.id, action: 'complete', summary: `Actividad completada: “${t.title}”` })),
    { id: 'hist-create', at: created, entity: 'project', entityId: null, action: 'create', summary: 'Proyecto creado' },
  ];

  return {
    project: {
      name: 'Historias que inspiran – Vidawasi',
      description: 'Libro digital interactivo para tabletas que fortalece el bienestar emocional de los niños de Vidawasi (GP-VID-2026-01 · Grupo 6 · Gestión de Proyectos, ULima).',
      startDate: '2026-09-04',
      endDate: '2026-12-04',
      weightingMode: 'equal',
    },
    members,
    sprints,
    tasks,
    meetings,
    milestones,
    history,
  };
}
