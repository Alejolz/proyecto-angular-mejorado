export interface LegalDocument {
  title: string;
  introduction: string;
  sections: { title: string; text: string }[];
}

export const LEGAL_DOCUMENTS: Record<string, LegalDocument> = {
  privacy: {
    title: 'Tratamiento de datos personales',
    introduction:
      'Queremos que conozcas qué información interviene en esta experiencia. Este documento es una base informativa del prototipo y deberá completarse y revisarse antes de ofrecer el servicio comercial.',
    sections: [
      {
        title: '1. Identidad y alcance',
        text: 'Savor Ya es el nombre de la plataforma. Están pendientes la razón social, identificación, domicilio y canal de atención del responsable del tratamiento. Los restaurantes son negocios independientes; sus responsabilidades y las de la plataforma se definirán según cada tratamiento y los acuerdos aplicables.',
      },
      {
        title: '2. Información en la demostración',
        text: 'El panel actual maneja datos de ejemplo y cambios temporales en memoria. El acceso demo utiliza el correo introducido como identificador visual y el formulario recibe una contraseña sin verificar identidad. No utilices credenciales ni datos personales reales en la demostración. Recargar la aplicación elimina la sesión demo.',
      },
      {
        title: '3. Navegación y servicios externos',
        text: 'La aplicación carga fuentes desde Google Fonts y la carta de ejemplo carga imágenes desde Unsplash. Al solicitar esos recursos, los proveedores pueden recibir datos técnicos como la dirección IP y datos del navegador. Al abrir WhatsApp, se comparte con ese servicio el texto del pedido incluido en el enlace y se aplican sus propias condiciones. La infraestructura de alojamiento también puede generar registros técnicos; sus proveedores, finalidades y plazos deberán identificarse antes del lanzamiento.',
      },
      {
        title: '4. Finalidades previstas del servicio',
        text: 'El servicio futuro podrá requerir datos de contacto y cuenta para administrar restaurantes, datos de pedidos para coordinar entregas e información técnica para seguridad y soporte. Cada finalidad, categoría, fundamento y destinatario deberá informarse antes de recopilar datos reales. El marketing requerirá un tratamiento y autorización diferenciados cuando corresponda; visitar esta página no constituye autorización para publicidad.',
      },
      {
        title: '5. Derechos de las personas',
        text: 'Bajo el marco colombiano, los titulares pueden conocer, actualizar y rectificar sus datos, solicitar prueba de autorización cuando corresponda, conocer el uso de su información y solicitar revocatoria o supresión en los casos previstos por la ley. También pueden acudir a la autoridad competente conforme al procedimiento aplicable. La información de la SIC enlazada al final permite consultar el marco de protección de datos.',
      },
      {
        title: '6. Solicitudes y atención',
        text: 'El correo o formulario para consultas y reclamos está pendiente de definición. Antes de habilitar el servicio con datos reales, se publicarán los datos del responsable, el canal efectivo de atención, el procedimiento, los plazos aplicables y la forma de verificar la identidad del solicitante. Este prototipo no recibe solicitudes mediante un formulario.',
      },
      {
        title: '7. Conservación, proveedores y seguridad',
        text: 'Antes del lanzamiento deberán definirse los periodos de conservación, mecanismos de eliminación, controles de acceso, proveedores de alojamiento y mensajería y eventuales transferencias o transmisiones internacionales. Estas medidas no se presentan como implementadas por este documento. No se solicitan datos sensibles ni datos de menores en la demostración.',
      },
      {
        title: '8. Vigencia y cambios',
        text: 'Esta versión es un borrador. La fecha de entrada en vigor y el procedimiento para comunicar cambios relevantes se establecerán al aprobar la política definitiva. El contenido debe adaptarse a la empresa, los mercados y el funcionamiento real del servicio.',
      },
    ],
  },
  terms: {
    title: 'Términos de uso',
    introduction:
      'Estas condiciones describen el alcance de la experiencia de demostración. La identidad del prestador y las condiciones comerciales están pendientes de definición.',
    sections: [
      {
        title: '1. Qué es Savor Ya',
        text: 'Es un proyecto tecnológico para restaurantes. No es el restaurante que aparece en la carta de ejemplo. Cada negocio conserva su marca y será responsable de informar sus productos, precios, disponibilidad, condiciones de venta y entrega.',
      },
      {
        title: '2. Alcance de la demostración',
        text: 'La carta, el POS, los reportes y las pantallas administrativas permiten explorar el producto con datos de muestra. La sesión no verifica identidad y los cambios no se guardan de forma persistente. No utilices el prototipo para operaciones comerciales reales ni introduzcas información confidencial.',
      },
      {
        title: '3. Pedidos por WhatsApp',
        text: 'Abrir el enlace de WhatsApp prepara un mensaje; no garantiza su envío, recepción o aceptación. En el servicio previsto, el restaurante deberá confirmar disponibilidad, domicilio, precio y demás condiciones. La demo no procesa pagos ni genera una orden persistida.',
      },
      {
        title: '4. Uso de la plataforma',
        text: 'Utiliza el servicio de forma legítima y respetuosa. No cargues contenido de terceros sin permiso, información falsa, código dañino ni datos personales ajenos sin la habilitación correspondiente. No intentes acceder a cuentas o información de otros restaurantes.',
      },
      {
        title: '5. Contenidos e identidad',
        text: 'Los nombres e interfaces de ejemplo sirven para mostrar la experiencia. Las marcas, cartas e imágenes de cada restaurante pertenecen a sus respectivos titulares. Las condiciones de licencia y uso de contenido deberán acordarse antes de incorporar restaurantes al servicio comercial.',
      },
      {
        title: '6. Condiciones pendientes',
        text: 'Precios, planes, soporte, niveles de servicio, duración, cancelaciones y condiciones de contratación se publicarán cuando se defina la oferta comercial. La página no anuncia tarifas ni compromisos de disponibilidad. Estas condiciones no pretenden excluir derechos irrenunciables del usuario.',
      },
      {
        title: '7. Contacto y versión definitiva',
        text: 'La razón social, identificación, dirección, canal de soporte y fecha de vigencia están pendientes. Este borrador debe revisarse según el servicio real y la jurisdicción aplicable antes del lanzamiento.',
      },
    ],
  },
  cookies: {
    title: 'Cookies y tecnologías de terceros',
    introduction:
      'Una explicación del funcionamiento actual del prototipo y de lo que debe revisarse antes del lanzamiento.',
    sections: [
      {
        title: '1. Estado de esta aplicación',
        text: 'El código actual no incorpora herramientas de analítica publicitaria ni utiliza cookies propias o almacenamiento local para conservar la sesión demo. El estado del panel vive temporalmente en memoria. No hay un gestor de consentimiento porque todavía no se han integrado tecnologías opcionales de seguimiento.',
      },
      {
        title: '2. Recursos de terceros',
        text: 'Se solicitan fuentes a Google Fonts e imágenes de la carta a Unsplash. Estos servicios pueden recibir información técnica al cargar los recursos. Los enlaces a WhatsApp llevan a un servicio externo con sus propias políticas. Las prácticas del alojamiento y de cualquier proveedor añadido deberán evaluarse antes de publicar el servicio.',
      },
      {
        title: '3. Si incorporamos otras tecnologías',
        text: 'Antes de añadir analítica, publicidad u otras tecnologías no esenciales, se deberá identificar al proveedor, finalidad, duración y mecanismo para gestionar las preferencias y obtener consentimiento cuando sea necesario. No se instalarán por el mero hecho de incluir un botón de aceptación.',
      },
      {
        title: '4. Tus opciones',
        text: 'Puedes configurar en tu navegador el bloqueo o eliminación de cookies y permisos de sitios. Algunas restricciones pueden afectar servicios externos. La información de esta página deberá actualizarse cuando cambie el funcionamiento de la plataforma.',
      },
    ],
  },
};
