/** @typedef {{ title: string, paragraphs: string[] }} PrivacySection */
/** @typedef {{ updated: string, intro: string, summary: string, sections: PrivacySection[] }} PrivacyBase */
/** @typedef {{ updated: string, intro: string, summary: string, controller: string[], measurement: PrivacySection, countersObjection: string, hosting: string[], legal: string[] }} AudiencePrivacy */

// Imported only by the privacy route; footer labels live in audience-labels.js.
/** @type {Record<string, AudiencePrivacy>} */
const COPY = {
  en: {
    updated: 'Last updated 11 December 2026',
    intro:
      'Your tests and journal stay on your device. Sense6 keeps anonymous daily product totals and limited statistics about approved public pages to understand and improve the website.',
    summary:
      'Answers, results and journal contents are not sent to audience measurement. Visitor numbers are estimates, not counts of identified people. You can turn statistics off in the footer.',
    controller: [
      'Zeno Trevisan is responsible for Sense6 and its processing of personal data. For privacy questions or requests, contact {email}.',
    ],
    measurement: {
      title: 'Limited website statistics',
      paragraphs: [
        'On approved public pages, the browser sends only the page path and, when allowed, the hostname of the referring website. Query strings and URL fragments are excluded. Experiment and journal routes are excluded, and answers, results, measurements and journal contents are never sent to this service.',
        'The service uses a shortened IP address and a temporary identifier limited to one website and one day to estimate visits. It uses no analytics cookies or persistent browser identifier and does not link visits across websites or days. These estimates cannot establish how many distinct people visited.',
        'Intermediate records are deleted after daily aggregation and excluded from backups. Aggregates cover the current month and the preceding 23 months. Recovery copies may retain aggregates for up to 21 additional days; expired data is removed before traffic resumes after restoration.',
        'Use the footer control to turn statistics off in this browser. That choice is stored locally for this website only. Do Not Track and Global Privacy Control are also respected. If the preference cannot be read or saved, measurement stops.',
      ],
    },
    countersObjection:
      'The same footer choice and browser privacy signals also stop the anonymous daily product counters.',
    hosting: [
      'Cloudflare Pages delivers the website and Cloudflare D1 stores the anonymous daily product totals. The restricted audience service is hosted at Netcup, with Cloudflare transporting its public requests. These providers process technical information, including IP addresses and request headers, as needed to deliver and protect the services.',
      'Technical processing may take place outside Switzerland or the European Economic Area under the providers’ contractual safeguards. See {cloudflarePrivacy} and the {cloudflareDpa}. Sense6 does not use advertising pixels, session replay or cross-site visitor profiles.',
    ],
    legal: [
      'This notice follows Swiss data protection law. Where the GDPR applies, the limited processing for website delivery, security and audience statistics is based on our legitimate interest in operating and improving the website. The statistics are used only for that purpose; the footer control lets you object.',
      'You can contact {email} to ask about access, correction, deletion, restriction or objection, and you may complain to the competent data protection authority. We cannot locate an identified individual in these aggregate reports or retrieve a particular visitor’s contribution; please do not send test answers or journal data with a privacy request.',
    ],
  },
  it: {
    updated: 'Ultimo aggiornamento: 11 dicembre 2026',
    intro:
      'I tuoi test e il diario rimangono sul tuo dispositivo. Sense6 conserva totali giornalieri anonimi delle attività e statistiche limitate sulle pagine pubbliche autorizzate per comprendere e migliorare il sito.',
    summary:
      'Risposte, risultati e contenuti del diario non vengono inviati al servizio di statistiche. Il numero di visitatori è una stima, non un conteggio di persone identificate. Puoi disattivare le statistiche nel piè di pagina.',
    controller: [
      'Zeno Trevisan è responsabile di Sense6 e del trattamento dei dati personali. Per domande o richieste sulla privacy, scrivi a {email}.',
    ],
    measurement: {
      title: 'Statistiche limitate del sito',
      paragraphs: [
        'Sulle pagine pubbliche autorizzate, il browser invia solo il percorso della pagina e, quando consentito, il nome host del sito di provenienza. Parametri di ricerca e frammenti dell’URL sono esclusi. Le pagine degli esperimenti e del diario sono escluse; risposte, risultati, misurazioni e contenuti del diario non vengono mai inviati a questo servizio.',
        'Il servizio usa un indirizzo IP abbreviato e un identificatore temporaneo limitato a un solo sito e a un solo giorno per stimare le visite. Non usa cookie analitici né identificatori persistenti nel browser e non collega le visite tra siti o giorni diversi. Le stime non permettono di stabilire quante persone distinte abbiano visitato il sito.',
        'I dati intermedi sono eliminati dopo l’aggregazione giornaliera ed esclusi dai backup. I dati aggregati coprono il mese corrente e i 23 mesi precedenti. Le copie di ripristino possono conservarli per un massimo di 21 giorni aggiuntivi; i dati scaduti vengono eliminati prima di riprendere il traffico dopo un ripristino.',
        'Il controllo nel piè di pagina permette di disattivare le statistiche in questo browser. La scelta è salvata localmente solo per questo sito. Sono rispettati anche Do Not Track e Global Privacy Control. Se non è possibile leggere o salvare la preferenza, la misurazione si interrompe.',
      ],
    },
    countersObjection:
      'La stessa scelta nel piè di pagina e gli stessi segnali di privacy del browser interrompono anche i conteggi giornalieri anonimi delle attività.',
    hosting: [
      'Cloudflare Pages distribuisce il sito e Cloudflare D1 conserva i totali giornalieri anonimi delle attività. Il servizio limitato di statistiche è ospitato presso Netcup e Cloudflare trasporta le sue richieste pubbliche. Questi fornitori trattano informazioni tecniche, inclusi indirizzi IP e intestazioni delle richieste, nella misura necessaria a distribuire e proteggere i servizi.',
      'Il trattamento tecnico può avvenire al di fuori della Svizzera o dello Spazio economico europeo sulla base delle garanzie contrattuali dei fornitori. Consulta la {cloudflarePrivacy} e il {cloudflareDpa}. Sense6 non usa pixel pubblicitari, registrazioni delle sessioni o profili dei visitatori condivisi tra siti.',
    ],
    legal: [
      'Questa informativa segue la normativa svizzera sulla protezione dei dati. Quando si applica il GDPR, il trattamento limitato per la distribuzione, la sicurezza e le statistiche del sito si basa sul nostro legittimo interesse a gestire e migliorare il sito. Le statistiche servono soltanto a questo scopo; il controllo nel piè di pagina consente di opporsi.',
      'Puoi scrivere a {email} per informazioni su accesso, rettifica, cancellazione, limitazione od opposizione e presentare un reclamo all’autorità competente per la protezione dei dati. Non possiamo individuare una persona identificata nei rapporti aggregati né recuperare il contributo di un visitatore specifico; non inviare risposte dei test o dati del diario con una richiesta sulla privacy.',
    ],
  },
  de: {
    updated: 'Zuletzt aktualisiert am 11. Dezember 2026',
    intro:
      'Ihre Tests und Ihr Journal bleiben auf Ihrem Gerät. Sense6 speichert anonyme tägliche Aktivitätssummen und begrenzte Statistiken zu freigegebenen öffentlichen Seiten, um die Website zu verstehen und zu verbessern.',
    summary:
      'Antworten, Ergebnisse und Journalinhalte werden nicht an die Reichweitenmessung übermittelt. Besucherzahlen sind Schätzungen, keine Zählung identifizierter Personen. Sie können die Statistik in der Fusszeile deaktivieren.',
    controller: [
      'Zeno Trevisan ist für Sense6 und die Verarbeitung personenbezogener Daten verantwortlich. Fragen und Anliegen zum Datenschutz richten Sie an {email}.',
    ],
    measurement: {
      title: 'Begrenzte Website-Statistik',
      paragraphs: [
        'Auf freigegebenen öffentlichen Seiten übermittelt der Browser nur den Seitenpfad und, sofern zugelassen, den Hostnamen der verweisenden Website. URL-Abfrageparameter und Fragmente sind ausgeschlossen. Versuchs- und Journalseiten sind ausgeschlossen; Antworten, Ergebnisse, Messwerte und Journalinhalte werden niemals an diesen Dienst gesendet.',
        'Der Dienst nutzt eine gekürzte IP-Adresse und eine vorübergehende Kennung, die auf eine Website und einen Tag begrenzt ist, um Besuche zu schätzen. Er verwendet weder Analytics-Cookies noch dauerhafte Browserkennungen und verknüpft keine Besuche über Websites oder Tage hinweg. Die Schätzungen zeigen nicht, wie viele unterschiedliche Personen die Website besucht haben.',
        'Zwischendaten werden nach der täglichen Zusammenfassung gelöscht und nicht gesichert. Aggregierte Daten umfassen den laufenden Monat und die 23 vorherigen Monate. Wiederherstellungskopien können sie höchstens 21 zusätzliche Tage enthalten; abgelaufene Daten werden vor der Wiederaufnahme des Betriebs nach einer Wiederherstellung entfernt.',
        'Über die Fusszeile können Sie Statistiken in diesem Browser deaktivieren. Die Einstellung wird lokal nur für diese Website gespeichert. Do Not Track und Global Privacy Control werden ebenfalls berücksichtigt. Kann die Einstellung nicht gelesen oder gespeichert werden, wird die Messung eingestellt.',
      ],
    },
    countersObjection:
      'Dieselbe Einstellung in der Fusszeile und dieselben Datenschutzsignale des Browsers unterbinden auch die anonymen täglichen Aktivitätszähler.',
    hosting: [
      'Cloudflare Pages liefert die Website aus; Cloudflare D1 speichert die anonymen täglichen Aktivitätssummen. Der eingeschränkte Statistikdienst wird bei Netcup betrieben, und Cloudflare überträgt seine öffentlichen Anfragen. Diese Anbieter verarbeiten technische Informationen wie IP-Adressen und Anfrage-Header, soweit dies zur Bereitstellung und Absicherung der Dienste nötig ist.',
      'Die technische Verarbeitung kann im Rahmen der vertraglichen Garantien der Anbieter ausserhalb der Schweiz oder des Europäischen Wirtschaftsraums erfolgen. Siehe die {cloudflarePrivacy} und den {cloudflareDpa}. Sense6 verwendet keine Werbepixel, Sitzungsaufzeichnungen oder websiteübergreifenden Besucherprofile.',
    ],
    legal: [
      'Diese Erklärung richtet sich nach dem schweizerischen Datenschutzrecht. Soweit die DSGVO anwendbar ist, beruht die begrenzte Verarbeitung für Bereitstellung, Sicherheit und Reichweitenmessung auf unserem berechtigten Interesse am Betrieb und an der Verbesserung der Website. Die Statistik dient ausschliesslich diesem Zweck; über die Fusszeile können Sie widersprechen.',
      'Für Auskunft, Berichtigung, Löschung, Einschränkung oder Widerspruch können Sie sich an {email} wenden. Sie können auch bei der zuständigen Datenschutzbehörde Beschwerde einlegen. In den aggregierten Berichten können wir keine identifizierte Person finden oder den Beitrag eines bestimmten Besuchers abrufen. Bitte senden Sie mit Datenschutzanfragen keine Testantworten oder Journaldaten.',
    ],
  },
  fr: {
    updated: 'Dernière mise à jour : 11 décembre 2026',
    intro:
      'Vos tests et votre journal restent sur votre appareil. Sense6 conserve des totaux quotidiens anonymes d’activité et des statistiques limitées sur les pages publiques autorisées pour comprendre et améliorer le site.',
    summary:
      'Les réponses, résultats et contenus du journal ne sont pas transmis à la mesure d’audience. Les nombres de visiteurs sont des estimations, pas des décomptes de personnes identifiées. Vous pouvez désactiver les statistiques dans le pied de page.',
    controller: [
      'Zeno Trevisan est responsable de Sense6 et du traitement des données personnelles. Pour toute question ou demande relative à la confidentialité, contactez {email}.',
    ],
    measurement: {
      title: 'Statistiques limitées du site',
      paragraphs: [
        'Sur les pages publiques autorisées, le navigateur envoie uniquement le chemin de la page et, lorsque cela est autorisé, le nom d’hôte du site de provenance. Les paramètres et fragments d’URL sont exclus. Les pages des expériences et du journal sont exclues ; les réponses, résultats, mesures et contenus du journal ne sont jamais envoyés à ce service.',
        'Le service utilise une adresse IP tronquée et un identifiant temporaire limité à un site et une journée pour estimer les visites. Il n’utilise ni cookies analytiques ni identifiant persistant dans le navigateur, et ne relie pas les visites entre sites ou journées. Ces estimations ne permettent pas de déterminer combien de personnes distinctes ont visité le site.',
        'Les données intermédiaires sont supprimées après l’agrégation quotidienne et exclues des sauvegardes. Les agrégats couvrent le mois en cours et les 23 mois précédents. Les copies de restauration peuvent les conserver jusqu’à 21 jours supplémentaires ; les données périmées sont supprimées avant la reprise du trafic après une restauration.',
        'Le contrôle du pied de page permet de désactiver les statistiques dans ce navigateur. Ce choix est enregistré localement pour ce site uniquement. Do Not Track et Global Privacy Control sont également respectés. Si la préférence ne peut être lue ou enregistrée, la mesure s’arrête.',
      ],
    },
    countersObjection:
      'Le même choix dans le pied de page et les mêmes signaux de confidentialité du navigateur arrêtent aussi les compteurs quotidiens anonymes d’activité.',
    hosting: [
      'Cloudflare Pages distribue le site et Cloudflare D1 conserve les totaux quotidiens anonymes d’activité. Le service de statistiques limitées est hébergé chez Netcup et Cloudflare transporte ses requêtes publiques. Ces prestataires traitent les informations techniques, notamment les adresses IP et les en-têtes de requête, nécessaires à la fourniture et à la protection des services.',
      'Le traitement technique peut avoir lieu hors de Suisse ou de l’Espace économique européen dans le cadre des garanties contractuelles des prestataires. Consultez la {cloudflarePrivacy} et le {cloudflareDpa}. Sense6 n’utilise ni pixels publicitaires, ni enregistrement de sessions, ni profils de visiteurs reliant plusieurs sites.',
    ],
    legal: [
      'Cette notice suit le droit suisse de la protection des données. Lorsque le RGPD s’applique, le traitement limité nécessaire à la fourniture, à la sécurité et aux statistiques du site repose sur notre intérêt légitime à exploiter et améliorer le site. Les statistiques servent uniquement cette finalité ; le contrôle du pied de page permet de vous y opposer.',
      'Vous pouvez contacter {email} pour l’accès, la rectification, l’effacement, la limitation ou l’opposition, et déposer une réclamation auprès de l’autorité de protection des données compétente. Nous ne pouvons pas retrouver une personne identifiée dans ces rapports agrégés ni isoler la contribution d’un visiteur particulier. N’envoyez pas de réponses aux tests ni de données du journal avec une demande relative à la confidentialité.',
    ],
  },
  es: {
    updated: 'Última actualización: 11 de diciembre de 2026',
    intro:
      'Tus pruebas y tu diario permanecen en tu dispositivo. Sense6 conserva totales diarios anónimos de actividad y estadísticas limitadas de páginas públicas autorizadas para comprender y mejorar el sitio.',
    summary:
      'Las respuestas, los resultados y el contenido del diario no se envían a la medición de audiencia. Las cifras de visitantes son estimaciones, no recuentos de personas identificadas. Puedes desactivar las estadísticas en el pie de página.',
    controller: [
      'Zeno Trevisan es responsable de Sense6 y del tratamiento de los datos personales. Para preguntas o solicitudes sobre privacidad, escribe a {email}.',
    ],
    measurement: {
      title: 'Estadísticas limitadas del sitio',
      paragraphs: [
        'En las páginas públicas autorizadas, el navegador envía únicamente la ruta de la página y, cuando se permite, el nombre de host del sitio de procedencia. Se excluyen los parámetros de consulta y los fragmentos de la URL. Se excluyen las páginas de experimentos y del diario; nunca se envían a este servicio respuestas, resultados, mediciones ni contenido del diario.',
        'El servicio utiliza una dirección IP abreviada y un identificador temporal limitado a un sitio y un día para estimar las visitas. No utiliza cookies analíticas ni identificadores persistentes en el navegador, y no vincula visitas entre sitios o días. Estas estimaciones no permiten determinar cuántas personas distintas visitaron el sitio.',
        'Los registros intermedios se eliminan después de la agregación diaria y se excluyen de las copias de seguridad. Los datos agregados abarcan el mes actual y los 23 meses anteriores. Las copias de recuperación pueden conservarlos hasta 21 días adicionales; los datos caducados se eliminan antes de reanudar el tráfico tras una restauración.',
        'El control del pie de página permite desactivar las estadísticas en este navegador. La elección se guarda localmente solo para este sitio. También se respetan Do Not Track y Global Privacy Control. Si no se puede leer o guardar la preferencia, la medición se detiene.',
      ],
    },
    countersObjection:
      'La misma elección del pie de página y las mismas señales de privacidad del navegador también detienen los contadores diarios anónimos de actividad.',
    hosting: [
      'Cloudflare Pages sirve el sitio y Cloudflare D1 almacena los totales diarios anónimos de actividad. El servicio limitado de estadísticas se aloja en Netcup y Cloudflare transporta sus solicitudes públicas. Estos proveedores tratan la información técnica, como direcciones IP y cabeceras de las solicitudes, necesaria para prestar y proteger los servicios.',
      'El tratamiento técnico puede realizarse fuera de Suiza o del Espacio Económico Europeo con las garantías contractuales de los proveedores. Consulta la {cloudflarePrivacy} y el {cloudflareDpa}. Sense6 no utiliza píxeles publicitarios, grabación de sesiones ni perfiles de visitantes compartidos entre sitios.',
    ],
    legal: [
      'Este aviso sigue la normativa suiza de protección de datos. Cuando se aplica el RGPD, el tratamiento limitado para la entrega, seguridad y estadísticas del sitio se basa en nuestro interés legítimo en gestionar y mejorar el sitio. Las estadísticas se utilizan únicamente para esa finalidad; el control del pie de página permite oponerse.',
      'Puedes contactar con {email} para solicitar información sobre acceso, rectificación, supresión, limitación u oposición, y reclamar ante la autoridad de protección de datos competente. No podemos localizar a una persona identificada en estos informes agregados ni recuperar la contribución de un visitante concreto. No envíes respuestas de las pruebas ni datos del diario con una solicitud sobre privacidad.',
    ],
  },
  pt: {
    updated: 'Última atualização: 11 de dezembro de 2026',
    intro:
      'Os seus testes e o diário permanecem no seu dispositivo. A Sense6 conserva totais diários anónimos de atividade e estatísticas limitadas de páginas públicas autorizadas para compreender e melhorar o site.',
    summary:
      'As respostas, os resultados e o conteúdo do diário não são enviados para a medição de audiência. Os números de visitantes são estimativas, não contagens de pessoas identificadas. Pode desativar as estatísticas no rodapé.',
    controller: [
      'Zeno Trevisan é responsável pela Sense6 e pelo tratamento dos dados pessoais. Para perguntas ou pedidos sobre privacidade, contacte {email}.',
    ],
    measurement: {
      title: 'Estatísticas limitadas do site',
      paragraphs: [
        'Nas páginas públicas autorizadas, o navegador envia apenas o caminho da página e, quando permitido, o nome do servidor do site de origem. São excluídos os parâmetros de consulta e os fragmentos do URL. As páginas das experiências e do diário são excluídas; as respostas, os resultados, as medições e o conteúdo do diário nunca são enviados para este serviço.',
        'O serviço utiliza um endereço IP abreviado e um identificador temporário limitado a um site e a um dia para estimar as visitas. Não utiliza cookies de análise nem identificadores persistentes no navegador e não associa visitas entre sites ou dias. As estimativas não permitem determinar quantas pessoas distintas visitaram o site.',
        'Os registos intermédios são eliminados após a agregação diária e excluídos das cópias de segurança. Os dados agregados abrangem o mês atual e os 23 meses anteriores. As cópias de recuperação podem conservá-los por mais 21 dias, no máximo; os dados expirados são removidos antes de retomar o tráfego após uma recuperação.',
        'O controlo no rodapé permite desativar as estatísticas neste navegador. A escolha é guardada localmente apenas para este site. Do Not Track e Global Privacy Control também são respeitados. Se não for possível ler ou guardar a preferência, a medição para.',
      ],
    },
    countersObjection:
      'A mesma escolha no rodapé e os mesmos sinais de privacidade do navegador também interrompem os contadores diários anónimos de atividade.',
    hosting: [
      'A Cloudflare Pages disponibiliza o site e a Cloudflare D1 guarda os totais diários anónimos de atividade. O serviço limitado de estatísticas está alojado na Netcup e a Cloudflare transporta os seus pedidos públicos. Estes fornecedores tratam as informações técnicas, incluindo endereços IP e cabeçalhos dos pedidos, necessárias para disponibilizar e proteger os serviços.',
      'O tratamento técnico pode ocorrer fora da Suíça ou do Espaço Económico Europeu ao abrigo das garantias contratuais dos fornecedores. Consulte a {cloudflarePrivacy} e o {cloudflareDpa}. A Sense6 não utiliza píxeis publicitários, gravações de sessões ou perfis de visitantes partilhados entre sites.',
    ],
    legal: [
      'Este aviso segue a legislação suíça sobre a proteção de dados. Quando o RGPD se aplica, o tratamento limitado para disponibilização, segurança e estatísticas do site baseia-se no nosso interesse legítimo em gerir e melhorar o site. As estatísticas servem apenas essa finalidade; o controlo no rodapé permite opor-se.',
      'Pode contactar {email} sobre acesso, retificação, apagamento, limitação ou oposição e apresentar reclamação à autoridade de proteção de dados competente. Não conseguimos localizar uma pessoa identificada nestes relatórios agregados nem recuperar a contribuição de um visitante específico. Não envie respostas dos testes ou dados do diário com um pedido sobre privacidade.',
    ],
  },
  'pt-br': {
    updated: 'Última atualização: 11 de dezembro de 2026',
    intro:
      'Seus testes e seu diário permanecem no seu dispositivo. O Sense6 mantém totais diários anônimos de atividade e estatísticas limitadas de páginas públicas autorizadas para entender e melhorar o site.',
    summary:
      'Respostas, resultados e conteúdo do diário não são enviados para a medição de audiência. Os números de visitantes são estimativas, não contagens de pessoas identificadas. Você pode desativar as estatísticas no rodapé.',
    controller: [
      'Zeno Trevisan é responsável pelo Sense6 e pelo tratamento de dados pessoais. Para dúvidas ou solicitações sobre privacidade, entre em contato pelo endereço {email}.',
    ],
    measurement: {
      title: 'Estatísticas limitadas do site',
      paragraphs: [
        'Nas páginas públicas autorizadas, o navegador envia apenas o caminho da página e, quando permitido, o nome de host do site de origem. Os parâmetros de consulta e os fragmentos da URL são excluídos. As páginas dos experimentos e do diário são excluídas; respostas, resultados, medições e conteúdo do diário nunca são enviados a esse serviço.',
        'O serviço usa um endereço IP abreviado e um identificador temporário limitado a um site e a um dia para estimar visitas. Não usa cookies analíticos nem identificadores persistentes no navegador, e não relaciona visitas entre sites ou dias. Essas estimativas não permitem determinar quantas pessoas distintas visitaram o site.',
        'Os registros intermediários são excluídos após a agregação diária e não entram nos backups. Os dados agregados abrangem o mês atual e os 23 meses anteriores. Cópias de recuperação podem mantê-los por até 21 dias adicionais; os dados vencidos são removidos antes da retomada do tráfego após uma restauração.',
        'O controle no rodapé permite desativar as estatísticas neste navegador. A escolha é salva localmente apenas para este site. Do Not Track e Global Privacy Control também são respeitados. Se não for possível ler ou salvar a preferência, a medição é interrompida.',
      ],
    },
    countersObjection:
      'A mesma escolha no rodapé e os mesmos sinais de privacidade do navegador também interrompem os contadores diários anônimos de atividade.',
    hosting: [
      'O Cloudflare Pages entrega o site e o Cloudflare D1 armazena os totais diários anônimos de atividade. O serviço limitado de estatísticas é hospedado na Netcup, e a Cloudflare transporta suas solicitações públicas. Esses fornecedores tratam informações técnicas, como endereços IP e cabeçalhos das solicitações, conforme necessário para fornecer e proteger os serviços.',
      'O tratamento técnico pode ocorrer fora da Suíça ou do Espaço Econômico Europeu com as garantias contratuais dos fornecedores. Consulte a {cloudflarePrivacy} e o {cloudflareDpa}. O Sense6 não usa pixels publicitários, gravações de sessões ou perfis de visitantes compartilhados entre sites.',
    ],
    legal: [
      'Este aviso segue a legislação suíça de proteção de dados. Quando o GDPR se aplica, o tratamento limitado para entrega, segurança e estatísticas do site se baseia no nosso interesse legítimo em operar e melhorar o site. As estatísticas são usadas somente para essa finalidade; o controle no rodapé permite se opor.',
      'Você pode entrar em contato pelo endereço {email} sobre acesso, correção, exclusão, restrição ou oposição, e apresentar uma reclamação à autoridade de proteção de dados competente. Não podemos localizar uma pessoa identificada nesses relatórios agregados nem recuperar a contribuição de um visitante específico. Não envie respostas dos testes ou dados do diário junto com uma solicitação de privacidade.',
    ],
  },
  ar: {
    updated: 'آخر تحديث: 11 ديسمبر 2026',
    intro:
      'تبقى اختباراتك ويومياتك على جهازك. يحتفظ Sense6 بإجماليات يومية مجهولة الهوية للنشاط، وإحصاءات محدودة عن الصفحات العامة المعتمدة لفهم الموقع وتحسينه.',
    summary:
      'لا تُرسل الإجابات أو النتائج أو محتويات اليوميات إلى خدمة قياس الزيارات. أعداد الزوار تقديرات وليست تعدادًا لأشخاص محددي الهوية. يمكنك تعطيل الإحصاءات من تذييل الصفحة.',
    controller: [
      'يتولى Zeno Trevisan مسؤولية Sense6 ومعالجة البيانات الشخصية. للأسئلة أو الطلبات المتعلقة بالخصوصية، تواصل عبر {email}.',
    ],
    measurement: {
      title: 'إحصاءات محدودة للموقع',
      paragraphs: [
        'في الصفحات العامة المعتمدة، يرسل المتصفح مسار الصفحة فقط، واسم مضيف الموقع المُحيل عندما يكون مسموحًا به. تُستبعد معاملات الاستعلام وأجزاء عنوان URL. تُستبعد صفحات التجارب واليوميات، ولا تُرسل الإجابات أو النتائج أو القياسات أو محتويات اليوميات إلى هذه الخدمة مطلقًا.',
        'تستخدم الخدمة عنوان IP مختصرًا ومعرّفًا مؤقتًا يقتصر على موقع واحد ويوم واحد لتقدير الزيارات. لا تستخدم ملفات تعريف ارتباط تحليلية أو معرّفًا دائمًا في المتصفح، ولا تربط الزيارات بين المواقع أو الأيام. لا تتيح هذه التقديرات تحديد عدد الأشخاص المختلفين الذين زاروا الموقع.',
        'تُحذف السجلات الوسيطة بعد التجميع اليومي، وتُستبعد من النسخ الاحتياطية. تغطي البيانات المجمّعة الشهر الحالي والأشهر الـ23 السابقة. قد تحتفظ نسخ الاستعادة بها لمدة إضافية لا تتجاوز 21 يومًا؛ وتُحذف البيانات المنتهية المدة قبل استئناف حركة الزيارات بعد الاستعادة.',
        'يمكنك استخدام عنصر التحكم في تذييل الصفحة لتعطيل الإحصاءات في هذا المتصفح. يُحفظ اختيارك محليًا لهذا الموقع فقط. تُحترم أيضًا إشارتا Do Not Track وGlobal Privacy Control. إذا تعذّرت قراءة تفضيلك أو حفظه، يتوقف القياس.',
      ],
    },
    countersObjection:
      'يؤدي الاختيار نفسه في تذييل الصفحة وإشارات الخصوصية نفسها في المتصفح إلى إيقاف عدّادات النشاط اليومية المجهولة الهوية أيضًا.',
    hosting: [
      'تقدّم Cloudflare Pages الموقع، وتخزّن Cloudflare D1 إجماليات النشاط اليومية المجهولة الهوية. تُستضاف خدمة الإحصاءات المحدودة لدى Netcup، وتنقل Cloudflare طلباتها العامة. يعالج هؤلاء المزوّدون المعلومات التقنية، بما فيها عناوين IP وترويسات الطلبات، بالقدر اللازم لتقديم الخدمات وحمايتها.',
      'قد تتم المعالجة التقنية خارج سويسرا أو المنطقة الاقتصادية الأوروبية وفق الضمانات التعاقدية للمزوّدين. راجع {cloudflarePrivacy} و{cloudflareDpa}. لا يستخدم Sense6 وحدات بكسل إعلانية أو تسجيل الجلسات أو ملفات تعريف للزوار تربط بين المواقع.',
    ],
    legal: [
      'يتبع هذا الإشعار القانون السويسري لحماية البيانات. عندما تنطبق اللائحة العامة لحماية البيانات، تستند المعالجة المحدودة لتقديم الموقع وأمنه وإحصاءاته إلى مصلحتنا المشروعة في تشغيل الموقع وتحسينه. تُستخدم الإحصاءات لهذا الغرض فقط، ويمكنك الاعتراض من خلال عنصر التحكم في تذييل الصفحة.',
      'يمكنك التواصل عبر {email} بشأن الوصول إلى البيانات أو تصحيحها أو حذفها أو تقييد المعالجة أو الاعتراض، كما يمكنك تقديم شكوى إلى سلطة حماية البيانات المختصة. لا يمكننا العثور على شخص محدد الهوية في هذه التقارير المجمّعة أو استرجاع مساهمة زائر بعينه. يُرجى عدم إرسال إجابات الاختبارات أو بيانات اليوميات مع طلب يتعلق بالخصوصية.',
    ],
  },
  ja: {
    updated: '最終更新日：2026年12月11日',
    intro:
      'テストとジャーナルのデータは端末内に残ります。Sense6は、サイトの利用状況を理解して改善するため、匿名の日次利用合計と、許可された公開ページについての限定的な統計を保存します。',
    summary:
      '回答、結果、ジャーナルの内容はアクセス統計サービスに送信されません。訪問者数は推定値であり、本人を特定した人数ではありません。フッターから統計を無効にできます。',
    controller: [
      'Sense6と個人データの処理についての責任者はZeno Trevisanです。プライバシーに関する質問や請求は{email}までご連絡ください。',
    ],
    measurement: {
      title: '限定的なサイト統計',
      paragraphs: [
        '許可された公開ページでは、ブラウザーはページのパスと、許可されている場合に限り参照元サイトのホスト名だけを送信します。URLのクエリ文字列とフラグメントは除外されます。実験とジャーナルのページは対象外であり、回答、結果、測定値、ジャーナルの内容がこのサービスに送信されることはありません。',
        'このサービスは訪問数を推定するため、短縮したIPアドレスと、1つのサイトかつ1日だけに限定した一時的な識別子を使用します。解析用Cookieや永続的なブラウザー識別子は使わず、サイト間や日をまたいで訪問を結び付けません。この推定値から、実際に何人の異なる人が訪問したかを確定することはできません。',
        '中間記録は日次集計後に削除し、バックアップに含めません。集計データの保存範囲は当月とそれ以前の23か月です。復旧用コピーには最長で追加の21日間残る場合がありますが、復元後にアクセスを再開する前に期限切れデータを削除します。',
        'フッターの操作で、このブラウザーの統計を無効にできます。この選択はこのサイト専用の設定として端末内に保存されます。Do Not TrackとGlobal Privacy Controlにも従います。設定を読み取れない、または保存できない場合は測定を停止します。',
      ],
    },
    countersObjection:
      'フッターでの同じ選択とブラウザーの同じプライバシー信号により、匿名の日次利用カウンターも停止します。',
    hosting: [
      'Cloudflare Pagesがサイトを配信し、Cloudflare D1が匿名の日次利用合計を保存します。限定的なアクセス統計サービスはNetcupで運用され、その公開リクエストはCloudflareが中継します。これらの事業者は、サービスの提供と保護に必要な範囲で、IPアドレスやリクエストヘッダーなどの技術情報を処理します。',
      '技術的な処理は、各事業者の契約上の保護措置の下で、スイスまたは欧州経済領域の外で行われる場合があります。{cloudflarePrivacy}と{cloudflareDpa}をご覧ください。Sense6は広告ピクセル、セッション録画、サイト間で共用する訪問者プロフィールを使用しません。',
    ],
    legal: [
      'この通知はスイスのデータ保護法に従います。GDPRが適用される場合、サイトの配信、安全確保、アクセス統計に関する限定的な処理は、サイトの運営と改善という正当な利益に基づきます。統計はこの目的にのみ使用し、フッターの操作から異議を表明できます。',
      'アクセス、訂正、削除、処理の制限、異議申立てについては{email}までご連絡ください。管轄のデータ保護当局に苦情を申し立てることもできます。集計レポートから特定の個人を見つけたり、特定の訪問者の寄与を取り出したりすることはできません。プライバシーに関する連絡にテストの回答やジャーナルのデータを添えないでください。',
    ],
  },
  ko: {
    updated: '최종 업데이트: 2026년 12월 11일',
    intro:
      '테스트와 저널 데이터는 사용자의 기기에 남습니다. Sense6는 웹사이트를 이해하고 개선하기 위해 익명의 일일 활동 합계와 허용된 공개 페이지의 제한적인 통계를 보관합니다.',
    summary:
      '답변, 결과, 저널 내용은 방문 통계 서비스로 전송되지 않습니다. 방문자 수는 추정치이며 신원이 확인된 사람의 수가 아닙니다. 바닥글에서 통계를 끌 수 있습니다.',
    controller: [
      'Zeno Trevisan은 Sense6와 개인정보 처리의 책임자입니다. 개인정보 보호 관련 질문이나 요청은 {email}로 보내 주세요.',
    ],
    measurement: {
      title: '제한적인 웹사이트 통계',
      paragraphs: [
        '허용된 공개 페이지에서 브라우저는 페이지 경로와 허용된 경우에만 유입 사이트의 호스트 이름을 전송합니다. URL의 쿼리 문자열과 프래그먼트는 제외합니다. 실험과 저널 페이지는 제외하며, 답변, 결과, 측정값, 저널 내용은 이 서비스로 전송하지 않습니다.',
        '이 서비스는 방문을 추정하기 위해 축약된 IP 주소와 하나의 사이트에서 하루 동안만 유효한 임시 식별자를 사용합니다. 분석용 쿠키나 영구적인 브라우저 식별자는 사용하지 않으며, 사이트 간 또는 날짜 간 방문을 연결하지 않습니다. 이 추정치로 서로 다른 몇 명이 방문했는지를 확정할 수는 없습니다.',
        '중간 기록은 일일 집계 후 삭제하며 백업에서 제외합니다. 집계 데이터는 현재 달과 이전 23개월을 포함합니다. 복구용 사본에는 최대 21일 동안 추가로 남을 수 있지만, 복원 후 트래픽을 재개하기 전에 보관 기간이 지난 데이터를 삭제합니다.',
        '바닥글의 설정으로 이 브라우저에서 통계를 끌 수 있습니다. 선택은 이 사이트에만 적용되는 로컬 설정으로 저장됩니다. Do Not Track과 Global Privacy Control도 따릅니다. 설정을 읽거나 저장할 수 없으면 측정을 중지합니다.',
      ],
    },
    countersObjection:
      '동일한 바닥글 설정과 브라우저 개인정보 보호 신호는 익명의 일일 활동 카운터도 중지합니다.',
    hosting: [
      'Cloudflare Pages는 사이트를 제공하고 Cloudflare D1은 익명의 일일 활동 합계를 저장합니다. 제한적인 방문 통계 서비스는 Netcup에서 호스팅하며 Cloudflare는 공개 요청을 전달합니다. 이 제공업체들은 서비스 제공과 보호에 필요한 범위에서 IP 주소와 요청 헤더 등 기술 정보를 처리합니다.',
      '기술적 처리는 제공업체의 계약상 보호조치에 따라 스위스 또는 유럽경제지역 밖에서 이루어질 수 있습니다. {cloudflarePrivacy}와 {cloudflareDpa}를 참고하세요. Sense6는 광고 픽셀, 세션 녹화, 사이트 간에 공유하는 방문자 프로필을 사용하지 않습니다.',
    ],
    legal: [
      '이 고지는 스위스 데이터 보호법을 따릅니다. GDPR이 적용되는 경우 사이트 제공, 보안, 방문 통계에 대한 제한적인 처리는 웹사이트 운영과 개선이라는 정당한 이익에 근거합니다. 통계는 이 목적에만 사용하며 바닥글 설정을 통해 거부할 수 있습니다.',
      '열람, 정정, 삭제, 처리 제한 또는 이의 제기에 관해서는 {email}로 연락할 수 있으며, 관할 개인정보 보호기관에 민원을 제기할 수도 있습니다. 집계 보고서에서 신원이 확인된 개인을 찾거나 특정 방문자가 기여한 데이터를 추출할 수는 없습니다. 개인정보 관련 요청에 테스트 답변이나 저널 데이터를 보내지 마세요.',
    ],
  },
  hi: {
    updated: 'अंतिम अपडेट: 11 दिसंबर 2026',
    intro:
      'आपके टेस्ट और जर्नल आपके डिवाइस पर रहते हैं। वेबसाइट को समझने और बेहतर बनाने के लिए Sense6 गतिविधि के अनाम दैनिक कुल और अनुमत सार्वजनिक पेजों के सीमित आँकड़े रखता है।',
    summary:
      'उत्तर, नतीजे और जर्नल की सामग्री विज़िटर मापन सेवा को नहीं भेजी जाती। विज़िटर की संख्या एक अनुमान है, पहचाने गए व्यक्तियों की गिनती नहीं। आप पेज के निचले हिस्से में आँकड़े बंद कर सकते हैं।',
    controller: [
      'Sense6 और व्यक्तिगत डेटा के प्रोसेसिंग के लिए Zeno Trevisan ज़िम्मेदार हैं। गोपनीयता से जुड़े सवाल या अनुरोध {email} पर भेजें।',
    ],
    measurement: {
      title: 'वेबसाइट के सीमित आँकड़े',
      paragraphs: [
        'अनुमत सार्वजनिक पेजों पर ब्राउज़र केवल पेज का पथ और अनुमति होने पर उस वेबसाइट का होस्ट नाम भेजता है जहाँ से आप आए हैं। URL के क्वेरी पैरामीटर और फ़्रैगमेंट शामिल नहीं होते। प्रयोगों और जर्नल के पेज बाहर रखे गए हैं; उत्तर, नतीजे, माप और जर्नल की सामग्री कभी भी इस सेवा को नहीं भेजी जाती।',
        'विज़िट का अनुमान लगाने के लिए सेवा संक्षिप्त IP पते और एक वेबसाइट तथा एक दिन तक सीमित अस्थायी पहचानकर्ता का उपयोग करती है। यह विश्लेषण संबंधी कुकी या ब्राउज़र में स्थायी पहचानकर्ता नहीं रखती और अलग-अलग वेबसाइटों या दिनों की विज़िट को नहीं जोड़ती। इन अनुमानों से यह तय नहीं किया जा सकता कि कितने अलग-अलग व्यक्ति आए थे।',
        'बीच के रिकॉर्ड दैनिक समेकन के बाद हटा दिए जाते हैं और बैकअप में शामिल नहीं होते। समेकित आँकड़े मौजूदा महीने और उससे पहले के 23 महीनों के लिए रखे जाते हैं। पुनर्प्राप्ति प्रतियों में वे अधिकतम 21 अतिरिक्त दिनों तक रह सकते हैं; बहाली के बाद ट्रैफ़िक दोबारा शुरू करने से पहले समय-सीमा पार कर चुका डेटा हटा दिया जाता है।',
        'पेज के निचले हिस्से के नियंत्रण से इस ब्राउज़र में आँकड़े बंद किए जा सकते हैं। यह विकल्प केवल इस वेबसाइट के लिए स्थानीय रूप से सहेजा जाता है। Do Not Track और Global Privacy Control का भी पालन होता है। यदि प्राथमिकता पढ़ी या सहेजी नहीं जा सकती, तो मापन रुक जाता है।',
      ],
    },
    countersObjection:
      'पेज के निचले हिस्से का यही विकल्प और ब्राउज़र के यही गोपनीयता संकेत गतिविधि के अनाम दैनिक काउंटर भी रोक देते हैं।',
    hosting: [
      'Cloudflare Pages वेबसाइट उपलब्ध कराता है और Cloudflare D1 गतिविधि के अनाम दैनिक कुल रखता है। सीमित विज़िटर आँकड़ों की सेवा Netcup पर होस्ट की जाती है और Cloudflare उसके सार्वजनिक अनुरोधों को पहुँचाता है। सेवाएँ उपलब्ध कराने और सुरक्षित रखने के लिए ये प्रदाता ज़रूरत के अनुसार IP पते और अनुरोध हेडर जैसी तकनीकी जानकारी प्रोसेस करते हैं।',
      'प्रदाताओं के अनुबंध संबंधी सुरक्षा उपायों के तहत तकनीकी प्रोसेसिंग स्विट्ज़रलैंड या यूरोपीय आर्थिक क्षेत्र के बाहर हो सकती है। {cloudflarePrivacy} और {cloudflareDpa} देखें। Sense6 विज्ञापन पिक्सेल, सत्र रिकॉर्डिंग या वेबसाइटों के बीच साझा विज़िटर प्रोफ़ाइल का उपयोग नहीं करता।',
    ],
    legal: [
      'यह सूचना स्विस डेटा संरक्षण कानून का पालन करती है। जहाँ GDPR लागू होता है, वहाँ वेबसाइट उपलब्ध कराने, उसकी सुरक्षा और आँकड़ों के लिए सीमित प्रोसेसिंग वेबसाइट चलाने और बेहतर बनाने के हमारे वैध हित पर आधारित है। आँकड़े केवल इसी उद्देश्य से उपयोग किए जाते हैं; पेज के निचले हिस्से के नियंत्रण से आप आपत्ति जता सकते हैं।',
      'डेटा तक पहुँच, सुधार, हटाने, प्रोसेसिंग सीमित करने या आपत्ति के लिए आप {email} पर संपर्क कर सकते हैं। आप सक्षम डेटा संरक्षण प्राधिकरण के पास शिकायत भी कर सकते हैं। इन समेकित रिपोर्टों में हम किसी पहचाने गए व्यक्ति को खोज नहीं सकते या किसी विशेष विज़िटर का योगदान निकाल नहीं सकते। गोपनीयता अनुरोध के साथ टेस्ट के उत्तर या जर्नल का डेटा न भेजें।',
    ],
  },
  'zh-hans': {
    updated: '最后更新：2026年12月11日',
    intro:
      '您的测试和日志保留在您的设备上。Sense6保存匿名的每日活动总量，以及获准公开页面的有限统计，用于了解和改进网站。',
    summary:
      '回答、结果和日志内容不会发送至访问统计服务。访客数量是估算值，并非已确认身份的人数。您可以在页脚关闭统计。',
    controller: ['Zeno Trevisan负责Sense6及其个人数据处理。如有隐私问题或请求，请联系{email}。'],
    measurement: {
      title: '有限的网站统计',
      paragraphs: [
        '在获准的公开页面上，浏览器仅发送页面路径，以及在允许时发送来源网站的主机名。URL查询参数和片段均不包含在内。实验和日志页面不在统计范围内；回答、结果、测量值和日志内容绝不会发送至此服务。',
        '该服务使用缩短的IP地址，以及仅限单个网站、单日有效的临时标识符来估算访问量。它不使用分析Cookie或持久的浏览器标识符，也不跨网站或跨日关联访问。这些估算无法确定有多少不同的人实际访问过网站。',
        '中间记录在每日汇总后删除，且不纳入备份。汇总数据覆盖当前月份及此前23个月。恢复副本最多可额外保留21天；从副本恢复后，必须先删除过期数据，再恢复访问流量。',
        '您可以通过页脚控件关闭此浏览器中的统计。该选择仅为本网站保存在本地。我们也遵循Do Not Track和Global Privacy Control。如果无法读取或保存偏好，统计测量就会停止。',
      ],
    },
    countersObjection: '页脚中的同一选择和浏览器的同一隐私信号也会停止匿名的每日活动计数。',
    hosting: [
      'Cloudflare Pages提供网站内容，Cloudflare D1保存匿名的每日活动总量。有限的访问统计服务托管在Netcup，Cloudflare转发其公开请求。这些服务商会在提供和保护服务所需的范围内处理技术信息，包括IP地址和请求标头。',
      '技术处理可能依据服务商的合同保障措施在瑞士或欧洲经济区以外进行。请参阅{cloudflarePrivacy}和{cloudflareDpa}。Sense6不使用广告像素、会话录制或跨网站的访客档案。',
    ],
    legal: [
      '本通知遵循瑞士数据保护法。在GDPR适用的情况下，为网站提供、安全和访问统计而进行的有限处理，以运营和改进网站的合法利益为依据。统计仅用于该目的；您可以通过页脚控件提出反对。',
      '如需了解访问、更正、删除、限制处理或反对处理等权利，请联系{email}。您也可以向主管数据保护机构投诉。我们无法在这些汇总报告中定位某个已确认身份的人，或提取特定访客的贡献。提出隐私请求时，请勿发送测试回答或日志数据。',
    ],
  },
};

/**
 * Apply only when the restricted audience service is enabled.
 * Preserve local tests, journal and daily product-counter disclosures.
 * @template {PrivacyBase} T
 * @param {T} baseCopy
 * @param {string} locale
 */
export function audiencePrivacyCopy(baseCopy, locale) {
  const copy = COPY[locale] ?? COPY.en;
  return {
    ...baseCopy,
    updated: copy.updated,
    intro: copy.intro,
    summary: copy.summary,
    sections: [
      { ...baseCopy.sections[0], paragraphs: copy.controller },
      baseCopy.sections[1],
      {
        ...baseCopy.sections[2],
        paragraphs: [...baseCopy.sections[2].paragraphs, copy.countersObjection],
      },
      copy.measurement,
      { ...baseCopy.sections[4], paragraphs: copy.hosting },
      { ...baseCopy.sections[5], paragraphs: copy.legal },
      ...baseCopy.sections.slice(6),
    ],
  };
}
