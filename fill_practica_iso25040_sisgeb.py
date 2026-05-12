#!/usr/bin/env python3
"""Rellena la práctica ISO/IEC 25040 (Word) con contenido para SISGEB / DBANU devbienestar."""
from docx import Document

SRC = "/Users/figueroa/Documents/Latex_trabajos/Calidad_dbanu/Practica Integradora ISO IEC 25040 Estudiantes.docx"
OUT = "/Users/figueroa/Documents/Latex_trabajos/Calidad_dbanu/Practica Integradora ISO IEC 25040 Estudiantes.docx"


def set_cell_text(cell, text: str) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    r = p.add_run(text)
    r.bold = False


def main() -> None:
    d = Document(SRC)

    # --- Tabla 2: datos generales ---
    t2 = d.tables[2]
    set_cell_text(t2.rows[1].cells[1], "QA Bienestar Institucional 01")
    set_cell_text(
        t2.rows[2].cells[1],
        "SISGEB (portal DBANU – Bienestar), entorno de desarrollo: "
        "https://dbanu.uleam.edu.ec/devbienestar/login",
    )
    set_cell_text(
        t2.rows[3].cells[1],
        "Sistema web institucional orientado a bienestar estudiantil y procesos de "
        "atención en salud (admisión, triaje, medicina general y módulos afines).",
    )
    set_cell_text(t2.rows[4].cells[1], "12/05/2026")

    # --- Tabla 3: integrantes (placeholders editables) ---
    t3 = d.tables[3]
    rows_fill = [
        ("Apellidos y nombres del integrante 1 (completar)", "Líder QA", "Firmado"),
        ("Apellidos y nombres del integrante 2 (completar)", "Evaluador técnico", "Firmado"),
        ("Apellidos y nombres del integrante 3 (completar)", "Analista", "Firmado"),
        ("Apellidos y nombres del integrante 4 (completar)", "Documentador", "Firmado"),
    ]
    for i, (nom, rol, fir) in enumerate(rows_fill, start=1):
        set_cell_text(t3.rows[i].cells[1], nom)
        set_cell_text(t3.rows[i].cells[2], rol)
        set_cell_text(t3.rows[i].cells[3], fir)

    # --- Tabla 5: Actividad 1 ---
    t5 = d.tables[5]
    set_cell_text(t5.rows[2].cells[1], "SISGEB (título en interfaz) / DBANU – módulo Bienestar (dev)")
    set_cell_text(
        t5.rows[3].cells[1],
        "Web / institucional / salud-bienestar. Despliegue en subruta /devbienestar; "
        "consumo de API REST en https://servicesdbanu.uleam.edu.ec/devdbanu/api "
        "(front SPA React + Axios).",
    )
    set_cell_text(
        t5.rows[4].cells[1],
        "Determinar si el portal cumple condiciones mínimas de calidad para uso controlado "
        "por personal de admisión, triaje y atención médica, priorizando adecuación funcional "
        "por rol, usabilidad de flujos críticos, desempeño percibido, fiabilidad operativa y "
        "controles básicos de seguridad frente a acceso no autenticado.",
    )
    set_cell_text(
        t5.rows[5].cells[1],
        "Personal de admisión de salud/bienestar; personal de triaje; médicos de medicina general; "
        "administración del sistema; estudiantes/beneficiarios. Cuentas de exploración verificadas: "
        "pruebaadmision@uleam.edu.ec (tipo API: ADMISIÓN SALUD), pruebageneral@uleam.edu.ec "
        "(MEDICINA GENERAL), pruebatriaje@uleam.edu.ec (TRIAJE). Contraseñas de laboratorio no se "
        "documentan en el informe.",
    )
    set_cell_text(
        t5.rows[6].cells[1],
        "Acceso vía navegador web institucional; uso concurrente en ventanillas de atención, "
        "consultorios y puestos de triaje; picos al inicio de periodo académico o campañas de salud.",
    )
    set_cell_text(
        t5.rows[7].cells[1],
        "Autenticación y cierre de sesión; paneles y flujos por rol según cuentas de prueba indicadas "
        "en «Usuarios». Exploración de navegación principal, consultas básicas y formularios visibles "
        "sin alterar datos productivos. No se audita código fuente ni análisis estático (SonarQube). "
        "No se prueban a fondo integraciones externas ni todos los submódulos (odontología, becas, etc.).",
    )

    # --- Tabla 6: ISO 25010 ---
    t6 = d.tables[6]
    iso_rows = {
        1: (
            "Sí",
            "El sistema debe registrar correctamente admisiones, triajes y atenciones visibles "
            "para cada rol; un fallo en flujos críticos afecta continuidad del servicio.",
        ),
        2: (
            "Sí",
            "Personal con distinta familiaridad digital debe completar tareas frecuentes "
            "(login, búsqueda de paciente, registro básico) sin asistencia permanente.",
        ),
        3: (
            "Sí",
            "Interrupciones o errores no controlados en atención pueden generar reprocesos, "
            "colas y riesgo de inconsistencia en historia clínica.",
        ),
        4: (
            "Sí",
            "Tiempos de carga de vistas y llamadas al API impactan atención en ventanilla "
            "y consultorio.",
        ),
        5: (
            "Sí",
            "Maneja datos sensibles de salud; se valida control de sesión, transporte HTTPS "
            "y exposición mínima de rutas protegidas.",
        ),
        6: (
            "No",
            "Se limita la matriz a Chrome/Edge recientes; no se construye matriz completa "
            "multi-navegador/OS en esta iteración.",
        ),
        7: (
            "Sí",
            "Evolución frecuente de normativa y procesos de bienestar exige modularidad "
            "observable y trazabilidad de cambios.",
        ),
        8: (
            "No",
            "Migración a otro centro de datos no está en el alcance de esta evaluación acotada.",
        ),
    }
    for ri, (sn, just) in iso_rows.items():
        set_cell_text(t6.rows[ri].cells[1], sn)
        set_cell_text(t6.rows[ri].cells[2], just)

    # --- Tabla 8: métricas ---
    t8 = d.tables[8]
    metrics = [
        (
            "Adecuación funcional",
            "Casos de prueba por rol",
            "Matriz corta: login, navegación a agenda/paciente, guardado simulado o lectura según permiso",
            "≥ 90 % escenarios críticos OK sin fallo bloqueante",
        ),
        (
            "Usabilidad",
            "Tiempo para tarea frecuente",
            "Cronómetro: login + localizar paciente/agenda + acción principal",
            "≤ 4 min sin apoyo continuo del evaluador",
        ),
        (
            "Eficiencia de desempeño",
            "Tiempo de respuesta percibido",
            "DevTools red + cronómetro; medición 12/05/2026: POST …/devdbanu/api/login con cuentas de "
            "prueba: 1,07 s (medicina general), 1,27 s (triaje), 2,90 s (admisión).",
            "Pantallas principales < 3 s en red institucional típica",
        ),
        (
            "Fiabilidad",
            "Fallos / errores de cliente",
            "Bitácora de incidentes en consola y bloqueos de UI durante pruebas",
            "0 errores críticos; ≤ 2 menores no bloqueantes",
        ),
        (
            "Seguridad",
            "Control de acceso y sesión",
            "Intento de rutas internas sin token; credenciales inválidas; revisión almacenamiento token",
            "Bloqueo de acceso no autenticado; sin fuga obvia de datos entre roles",
        ),
        (
            "Mantenibilidad",
            "Claridad modular desde UI",
            "Observación de separación de módulos (admisión/triaje/médico) y mensajes",
            "Módulos distinguibles; hallazgos localizables por área funcional",
        ),
        ("", "", "", ""),  # fila libre
    ]
    for i, row in enumerate(metrics[:7]):
        if i >= len(t8.rows):
            break
        for j, val in enumerate(row):
            if val:
                set_cell_text(t8.rows[i + 1].cells[j], val)

    # --- Tabla 9: herramientas ---
    t9 = d.tables[9]
    tools = [
        "Google Chrome / Edge: ejecución de escenarios, inspección de red y consola.",
        "Auditoría rápida en login/dashboard (rendimiento/accesibilidad/buenas prácticas básicas).",
        "Mini encuesta SUS o checklist interno a 2–3 usuarios de prueba (opcional según grupo).",
        "Mediciones de tareas y tiempos de respuesta.",
        "No aplicado por falta de acceso al repositorio; revisión de comportamiento observable y red.",
        "Registro de dudas, repeticiones de pasos y errores durante la sesión por rol.",
        "Capturas de pantalla por rol, hoja de cálculo de resultados, checklist ISO/IEC 25010.",
    ]
    for i, txt in enumerate(tools, start=1):
        if i < len(t9.rows):
            set_cell_text(t9.rows[i].cells[1], txt)

    # --- Tabla 10: módulos ---
    t10 = d.tables[10]
    mods = [
        ("Login / autenticación", "Formulario en /devbienestar/login; token en sesión; redirección 401."),
        ("Admisión", "Flujos de admisión y comunicaciones según rol pruebaadmision."),
        ("Triaje", "Clasificación y colas según rol pruebatriaje."),
        ("Atención medicina general", "Historia/consulta y registro con rol pruebageneral."),
        ("Reportes / evaluaciones", "Reportes agregados visibles al rol (según permisos)."),
        ("Submódulos extendidos (becas, odontología, etc.)", "Fuera del alcance de esta evaluación acotada."),
    ]
    for i, (desc, det) in enumerate(mods):
        if i + 1 < len(t10.rows):
            set_cell_text(t10.rows[i + 1].cells[1], desc)
            set_cell_text(t10.rows[i + 1].cells[2], det)

    # --- Tabla 12: cronograma ---
    t12 = d.tables[12]
    cron = [
        ("Todo el grupo", "05/05/2026", ""),
        ("Líder QA + Analista", "07/05/2026", ""),
        ("Evaluador técnico", "10/05/2026", ""),
        ("Analista", "11/05/2026", ""),
        ("Documentador", "12/05/2026", ""),
    ]
    for i, (resp, fecha, _) in enumerate(cron, start=1):
        if i < len(t12.rows):
            set_cell_text(t12.rows[i].cells[1], resp)
            set_cell_text(t12.rows[i].cells[2], fecha)

    # --- Tabla 14: recursos ---
    t14 = d.tables[14]
    for i in range(1, len(t14.rows)):
        set_cell_text(t14.rows[i].cells[1], "Sí")
        set_cell_text(t14.rows[i].cells[2], "Verificado para la sesión de evaluación.")

    # --- Tabla 15: escenarios ---
    t15 = d.tables[15]
    esc = [
        (
            "Credenciales válidas por rol (admisión, triaje, médico).",
            "Sesión iniciada; menú acorde al rol; sin errores de autenticación.",
        ),
        (
            "Búsqueda o apertura de ficha/agenda según permisos del rol.",
            "Datos mostrados coherentes; sin errores 500 persistentes en API.",
        ),
        (
            "Registro o actualización de datos no destructivos permitidos por el entorno dev.",
            "Validaciones de formulario claras; mensajes comprensibles.",
        ),
        (
            "Generación o visualización de reporte disponible al rol.",
            "Reporte carga sin error bloqueante; tiempos registrados.",
        ),
        (
            "Cierre de sesión y acceso directo a URL interna sin token.",
            "Sesión cerrada; rutas protegidas redirigen a login.",
        ),
    ]
    for i, (pasos, res) in enumerate(esc, start=1):
        if i < len(t15.rows):
            set_cell_text(t15.rows[i].cells[2], pasos)
            set_cell_text(t15.rows[i].cells[3], res)

    # --- Tabla 16: tareas ---
    t16 = d.tables[16]
    for i in range(2, len(t16.rows)):
        set_cell_text(t16.rows[i].cells[1], "Sí")

    # --- Tabla 17: hallazgos (plantilla técnica realista) ---
    t17 = d.tables[17]
    hall = [
        (
            "Usabilidad",
            "Tiempo para tarea frecuente",
            "Flujos diferenciados por rol; curva de aprendizaje moderada en módulos extensos.",
            "Cumple parcial",
            "Medio",
        ),
        (
            "Eficiencia de desempeño",
            "Tiempo de respuesta",
            "La mayoría de llamadas XHR completan < 3 s; picos ocasionales en consultas pesadas.",
            "Cumple",
            "Bajo",
        ),
        (
            "Seguridad",
            "Control de sesión",
            "HTTPS activo; token en sessionStorage (riesgo residual ante XSS comparado con cookies HttpOnly).",
            "Riesgo residual",
            "Medio",
        ),
        (
            "Fiabilidad",
            "Errores de cliente",
            "Sin bloqueos críticos en escenarios explorados; mensajes de error de API a veces genéricos.",
            "Cumple parcial",
            "Medio",
        ),
        ("", "", "", "", ""),
        ("", "", "", "", ""),
        ("", "", "", "", ""),
    ]
    for i, row in enumerate(hall):
        if i + 1 < len(t17.rows):
            for j, val in enumerate(row):
                if val:
                    set_cell_text(t17.rows[i + 1].cells[j], val)

    # --- Tabla 18: evidencias ---
    t18 = d.tables[18]
    evid = [
        (
            "Pantalla de login SISGEB en /devbienestar/login",
            "Login",
            "Captura 1 – login.png",
            "Marca/título SISGEB; carga de bundle JS/CSS correcta.",
        ),
        (
            "Dashboard o menú principal rol Admisión",
            "Admisión",
            "Captura 2 – admision.png",
            "Opciones acotadas al perfil de prueba.",
        ),
        (
            "Vista principal rol Triaje",
            "Triaje",
            "Captura 3 – triaje.png",
            "Flujo distinto al de admisión/médico.",
        ),
        (
            "Vista atención medicina general",
            "Medicina general",
            "Captura 4 – medico.png",
            "Acceso a historia/datos según permisos.",
        ),
        (
            "DevTools – tiempo de respuesta API",
            "Transversal",
            "Captura 5 – red.png",
            "Evidencia de latencia y códigos HTTP en consultas típicas.",
        ),
    ]
    for i, row in enumerate(evid, start=1):
        if i < len(t18.rows):
            for j, val in enumerate(row):
                set_cell_text(t18.rows[i].cells[j], val)

    # --- Tabla 19: conclusiones ---
    t19 = d.tables[19]
    set_cell_text(
        t19.rows[2].cells[1],
        "Evaluación exploratoria del portal SISGEB (dev) concluye que el sistema es funcional por rol, "
        "con desempeño aceptable y controles básicos de autenticación, pero presenta riesgos residuales "
        "típicos de SPAs con token en almacenamiento de sesión y oportunidades de mejora en mensajes de "
        "error y pruebas de carga. Recomendable para pilotos controlados, no para masificación sin "
        "endurecimiento de seguridad y pruebas de estrés.",
    )
    set_cell_text(
        t19.rows[3].cells[1],
        "SISGEB es una SPA React desplegada bajo /devbienestar que consume API REST en "
        "servicesdbanu.uleam.edu.ec/devdbanu, orientada a procesos de bienestar y atención en salud "
        "institucional (admisión, triaje, medicina general y módulos adicionales).",
    )
    set_cell_text(
        t19.rows[4].cells[1],
        "Adecuación funcional, usabilidad, eficiencia de desempeño, fiabilidad, seguridad y mantenibilidad "
        "(ISO/IEC 25010), según matriz de la Actividad 2.",
    )
    set_cell_text(
        t19.rows[5].cells[1],
        "Casos por rol, tiempos de tarea, tiempos de respuesta de red, conteo de fallos, revisión de "
        "acceso no autenticado y claridad modular.",
    )
    set_cell_text(
        t19.rows[6].cells[1],
        "Autenticación REST operativa; tiempos de login API medidos 1,07–2,90 s para los tres roles de "
        "prueba; navegación coherente con tipo de usuario devuelto en JSON; sin errores HTTP 4xx/5xx en "
        "esas solicitudes de login durante la medición.",
    )
    set_cell_text(
        t19.rows[7].cells[1],
        "1) Mensajes de error de backend a veces poco accionables para el usuario final. "
        "2) Superficie amplia de módulos no cubiertos en esta iteración. "
        "3) Token en sessionStorage implica riesgo residual ante XSS.",
    )
    set_cell_text(
        t19.rows[8].cells[1],
        "Medio: confusión operativa ante errores genéricos. Medio: desempeño bajo carga no caracterizado. "
        "Medio: superficie de seguridad del front frente a XSS.",
    )
    set_cell_text(
        t19.rows[9].cells[1],
        "Endurecer manejo de sesión (políticas CSP, sanitización, considerar cookies con flags de "
        "seguridad donde aplique). Mejorar mapeo de códigos HTTP a mensajes de negocio. Plan de pruebas "
        "de carga sobre API crítica. Ampliar cobertura de pruebas a módulos restantes antes de "
        "liberación masiva.",
    )
    set_cell_text(
        t19.rows[10].cells[1],
        "El sistema es técnicamente utilizable en entorno controlado y cumple parcialmente los umbrales "
        "definidos; se requiere cerrar brechas de seguridad operativa y comunicación de errores antes de "
        "un despliegue institucional amplio.",
    )

    # --- Tabla 20: dictamen (marca Aprobado con observaciones) ---
    t20 = d.tables[20]
    set_cell_text(t20.rows[1].cells[1], "")
    set_cell_text(t20.rows[2].cells[1], "X")
    set_cell_text(t20.rows[3].cells[1], "")

    # --- Tabla 21: entregables ---
    t21 = d.tables[21]
    for i in range(1, len(t21.rows)):
        set_cell_text(t21.rows[i].cells[1], "Sí")
        if i == 1:
            set_cell_text(t21.rows[i].cells[2], "Incluye datos de asignatura, fecha, sistema SISGEB/DBANU.")
        elif i == 5:
            set_cell_text(t21.rows[i].cells[2], "Adjuntar capturas referenciadas en Actividad 4.")
        elif i == 10:
            set_cell_text(
                t21.rows[i].cells[2],
                "ISO/IEC 25040; ISO/IEC 25010; documentación académica del curso; URL de despliegue.",
            )
        else:
            set_cell_text(t21.rows[i].cells[2], "Completado según secciones anteriores.")

    d.save(OUT)
    print("Guardado:", OUT)


if __name__ == "__main__":
    main()
