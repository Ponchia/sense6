import { audienceConfig } from './audience-config.js';
import { audiencePrivacyCopy } from './audience-copy.js';
import { loadSupplementalLocale, supplementalPrivacy } from './locales/supplemental.js';

const PRIVACY_EMAIL = 'privacy@sense6.net';

export const PRIVACY_COPY = Object.freeze({
  en: {
    title: 'Privacy at Sense6',
    eyebrow: 'Privacy / plain language',
    updated: 'Last updated 14 October 2026',
    back: 'All tests',
    intro:
      'Your tests stay on your device. Sense6 stores only anonymous daily product counts in its own database. Cloudflare separately reports aggregate site traffic and performance without analytics cookies or user profiles.',
    summaryTitle: 'The short version',
    summary: 'We cannot see your answers or results, and we do not try to recognise you between visits.',
    sections: [
      {
        title: 'Who is responsible',
        paragraphs: [
          'Sense6 is an independent project operated in Switzerland. Privacy questions and requests can be sent to {email}.',
        ],
      },
      {
        title: 'What stays in your browser',
        paragraphs: [
          'Test answers, measurements, and results are processed in your browser and are not uploaded to Sense6. Your selected language, theme, concise latest or best results, and private multi-run journal may be saved in local browser storage.',
          'You can delete one journal entry, clear the complete journal, or remove all information by clearing the site data for sense6.net in your browser. Copy, import, and export features run only when you choose them. A canonical journal export contains its schema name and version, export time, run and experiment identifiers, exact run timestamps, recorded locale, protocol identity and version, setup passport, quality rating and evidence, measurement identifiers, values, units, bounds and model intervals, and run notes. The identifiers support local deduplication; they are not account identifiers or network identity.',
        ],
      },
      {
        title: 'Anonymous daily counts',
        paragraphs: [
          'Sense6 counts site loads and when a named test is started or completed. If report downloads are added, it may also count that a report was downloaded. The database stores only the UTC day, test name, event name, and total count.',
          'These are activity totals, not unique-person counts. The metrics database does not store IP addresses, identifiers, fingerprints, user agents, referrers, exact timestamps, answers, scores, or report contents. Anonymous totals are kept only while they remain useful for understanding the service.',
        ],
      },
      {
        title: 'Privacy-friendly website analytics',
        paragraphs: [
          'On sense6.net only, Cloudflare Web Analytics measures page views, estimated visits, referrers and page performance. Cloudflare says this service uses no cookies, localStorage analytics identifiers or visitor fingerprinting. These website-level reports are separate from our daily D1 test counters. Test answers, scores, measurements, journal data and custom experiment events are not sent to Web Analytics.',
        ],
      },
      {
        title: 'Hosting and security',
        paragraphs: [
          'Sense6 uses Cloudflare Pages to deliver the site, Cloudflare D1 in the European Union for the anonymous totals, and Cloudflare security controls to limit abuse. Like any hosting provider, Cloudflare necessarily processes technical request information such as IP addresses and request headers to deliver and protect the service.',
          'Sense6 does not use that technical information to build profiles, advertise, or measure unique visitors. Cloudflare may process it outside Switzerland or the European Economic Area under its contractual safeguards. See {cloudflarePrivacy} and the {cloudflareDpa}.',
          'Sense6 does not use advertising pixels, session replay or scripts that fingerprint visitors. Cloudflare Web Analytics is disclosed separately above; the site remains usable when that beacon is blocked.',
        ],
      },
      {
        title: 'Legal basis and your rights',
        paragraphs: [
          'This notice follows the Swiss Federal Act on Data Protection. Where the GDPR applies, the minimum technical processing needed to deliver and secure Sense6 is based on our legitimate interest in providing a reliable, privacy-preserving service.',
          'You may ask about access, correction, deletion, or objection by contacting {email}. Because the daily totals contain no identifier and cannot be connected to an individual, Sense6 cannot retrieve or delete a metric belonging to a particular visitor.',
        ],
      },
      {
        title: 'Changes',
        paragraphs: [
          'If Sense6 later adds accounts, uploads, cloud-saved results, another analytics provider or other processing, this notice and the privacy design will be reviewed before those features are released.',
        ],
      },
    ],
  },
  it: {
    title: 'Privacy su Sense6',
    eyebrow: 'Privacy / linguaggio chiaro',
    updated: 'Ultimo aggiornamento: 14 ottobre 2026',
    back: 'Tutti i test',
    intro:
      'I tuoi test rimangono sul tuo dispositivo. Sense6 conserva nel proprio database solo conteggi giornalieri anonimi delle attività. Cloudflare fornisce separatamente statistiche aggregate sulle visite e sulle prestazioni del sito, senza cookie analitici o profili utente.',
    summaryTitle: 'In breve',
    summary:
      'Non possiamo vedere le tue risposte o i tuoi risultati e non cerchiamo di riconoscerti tra una visita e l’altra.',
    sections: [
      {
        title: 'Chi è responsabile',
        paragraphs: [
          'Sense6 è un progetto indipendente gestito in Svizzera. Per domande e richieste sulla privacy puoi scrivere a {email}.',
        ],
      },
      {
        title: 'Cosa rimane nel tuo browser',
        paragraphs: [
          'Le risposte, le misurazioni e i risultati dei test vengono elaborati nel browser e non sono caricati su Sense6. La lingua e il tema scelti, i risultati sintetici più recenti o migliori e il diario privato con più sessioni possono essere salvati nella memoria locale del browser.',
          'Puoi eliminare una voce, cancellare l’intero diario o rimuovere tutte le informazioni cancellando nel browser i dati del sito sense6.net. Le funzioni di copia, importazione ed esportazione si attivano soltanto quando le scegli. Un’esportazione canonica contiene nome e versione dello schema, ora di esportazione, identificatori di sessione ed esperimento, orari esatti, lingua registrata, identità e versione del protocollo, passaporto della configurazione, valutazione ed elementi della qualità, identificatori, valori, unità, limiti e intervalli del modello delle misurazioni, e note della sessione. Gli identificatori servono alla deduplicazione locale; non identificano account o rete.',
        ],
      },
      {
        title: 'Conteggi giornalieri anonimi',
        paragraphs: [
          'Sense6 conta i caricamenti del sito e l’avvio o il completamento di un test specifico. Se verranno aggiunti report scaricabili, potrà anche contare che un report è stato scaricato. Il database conserva soltanto il giorno UTC, il nome del test, il nome dell’evento e il conteggio totale.',
          'Sono totali di attività, non conteggi di persone uniche. Il database delle metriche non conserva indirizzi IP, identificatori, impronte digitali, user agent, referrer, orari esatti, risposte, punteggi o contenuti dei report. I totali anonimi vengono conservati soltanto finché risultano utili per comprendere il servizio.',
        ],
      },
      {
        title: 'Statistiche del sito rispettose della privacy',
        paragraphs: [
          'Solo su sense6.net, Cloudflare Web Analytics misura visualizzazioni delle pagine, visite stimate, provenienza del traffico e prestazioni del sito. Secondo Cloudflare, questo servizio non usa cookie, identificatori analitici nel localStorage né tecniche di fingerprinting. Queste statistiche sono separate dai conteggi giornalieri dei test conservati in D1. Le risposte, i punteggi, le misurazioni, il diario e gli eventi specifici degli esperimenti non vengono inviati a Web Analytics.',
        ],
      },
      {
        title: 'Hosting e sicurezza',
        paragraphs: [
          'Sense6 utilizza Cloudflare Pages per distribuire il sito, Cloudflare D1 nell’Unione europea per i totali anonimi e i controlli di sicurezza Cloudflare per limitare gli abusi. Come ogni fornitore di hosting, Cloudflare tratta necessariamente informazioni tecniche delle richieste, quali indirizzi IP e intestazioni, per distribuire e proteggere il servizio.',
          'Sense6 non usa queste informazioni tecniche per creare profili, fare pubblicità o misurare visitatori unici. Cloudflare può trattarle al di fuori della Svizzera o dello Spazio economico europeo in base alle proprie garanzie contrattuali. Consulta la {cloudflarePrivacy} e il {cloudflareDpa}.',
          'Sense6 non usa pixel pubblicitari, registrazioni delle sessioni né script che identificano i visitatori tramite fingerprinting. Cloudflare Web Analytics è descritto nella sezione precedente; il sito funziona anche se il beacon viene bloccato.',
        ],
      },
      {
        title: 'Base giuridica e i tuoi diritti',
        paragraphs: [
          'Questa informativa segue la Legge federale svizzera sulla protezione dei dati. Quando si applica il GDPR, il trattamento tecnico minimo necessario per distribuire e proteggere Sense6 si fonda sul nostro legittimo interesse a fornire un servizio affidabile e rispettoso della privacy.',
          'Puoi chiedere informazioni su accesso, rettifica, cancellazione o opposizione contattando {email}. Poiché i totali giornalieri non contengono identificatori e non possono essere collegati a una persona, Sense6 non può recuperare o cancellare una metrica appartenente a un visitatore specifico.',
        ],
      },
      {
        title: 'Modifiche',
        paragraphs: [
          'Se Sense6 aggiungerà account, caricamenti, risultati nel cloud, un altro fornitore di analisi o altri trattamenti, questa informativa e la progettazione della privacy saranno riesaminate prima del rilascio.',
        ],
      },
    ],
  },
  de: {
    title: 'Datenschutz bei Sense6',
    eyebrow: 'Datenschutz / verständlich erklärt',
    updated: 'Zuletzt aktualisiert am 14. Oktober 2026',
    back: 'Alle Tests',
    intro:
      'Ihre Tests bleiben auf Ihrem Gerät. Sense6 speichert in der eigenen Datenbank nur anonyme tägliche Aktivitätszahlen. Cloudflare liefert getrennt davon aggregierte Website- und Leistungsstatistiken ohne Analytics-Cookies oder Nutzerprofile.',
    summaryTitle: 'Kurz gesagt',
    summary:
      'Wir können Ihre Antworten oder Ergebnisse nicht sehen und versuchen nicht, Sie bei späteren Besuchen wiederzuerkennen.',
    sections: [
      {
        title: 'Wer verantwortlich ist',
        paragraphs: [
          'Sense6 ist ein unabhängiges, in der Schweiz betriebenes Projekt. Fragen und Anliegen zum Datenschutz können Sie an {email} senden.',
        ],
      },
      {
        title: 'Was in Ihrem Browser bleibt',
        paragraphs: [
          'Testantworten, Messwerte und Ergebnisse werden in Ihrem Browser verarbeitet und nicht an Sense6 übermittelt. Die gewählte Sprache, das Design, knappe letzte oder beste Ergebnisse und das private Journal mit mehreren Durchläufen können im lokalen Browserspeicher gesichert werden.',
          'Sie können einen Journaleintrag oder das gesamte Journal löschen. Alle Informationen entfernen Sie über die Websitedaten für sense6.net im Browser. Kopier-, Import- und Exportfunktionen laufen nur auf Ihre Auswahl hin. Ein kanonischer Export enthält Schemaname und -version, Exportzeit, Durchlauf- und Versuchskennungen, genaue Zeitstempel, gespeicherte Sprache, Protokollidentität und -version, Einrichtungspass, Qualitätsbewertung und -nachweise, Messkennungen, Werte, Einheiten, Grenzen und Modellintervalle sowie Durchlaufnotizen. Die Kennungen dienen der lokalen Deduplizierung; sie sind keine Konto- oder Netzwerkidentität.',
        ],
      },
      {
        title: 'Anonyme tägliche Zähler',
        paragraphs: [
          'Sense6 zählt Seitenaufrufe sowie den Start oder Abschluss eines benannten Tests. Wenn Berichtdownloads hinzukommen, kann auch gezählt werden, dass ein Bericht heruntergeladen wurde. Die Datenbank speichert nur den UTC-Tag, den Testnamen, den Ereignisnamen und die Gesamtsumme.',
          'Dies sind Aktivitätssummen, keine Zählung eindeutiger Personen. Die Metrikdatenbank speichert keine IP-Adressen, Kennungen, Fingerabdrücke, User-Agents, Referrer, genauen Zeitstempel, Antworten, Punktwerte oder Berichtsinhalte. Anonyme Summen werden nur so lange aufbewahrt, wie sie zum Verständnis des Dienstes nützlich sind.',
        ],
      },
      {
        title: 'Datenschutzfreundliche Website-Statistik',
        paragraphs: [
          'Nur auf sense6.net misst Cloudflare Web Analytics Seitenaufrufe, geschätzte Besuche, verweisende Seiten und die Ladeleistung. Laut Cloudflare verwendet dieser Dienst weder Cookies noch Analytics-Kennungen im lokalen Speicher oder Fingerprinting. Die Website-Statistiken sind von den täglichen D1-Testzählern getrennt. Antworten, Ergebnisse, Messungen, Tagebucheinträge und individuelle Testereignisse werden nicht an Web Analytics übermittelt.',
        ],
      },
      {
        title: 'Hosting und Sicherheit',
        paragraphs: [
          'Sense6 nutzt Cloudflare Pages zur Auslieferung der Website, Cloudflare D1 in der Europäischen Union für die anonymen Summen und Cloudflare-Sicherheitskontrollen zur Missbrauchsbegrenzung. Wie jeder Hosting-Anbieter verarbeitet Cloudflare notwendigerweise technische Anfrageinformationen wie IP-Adressen und Anfrage-Header, um den Dienst auszuliefern und zu schützen.',
          'Sense6 verwendet diese technischen Informationen nicht zur Profilbildung, für Werbung oder zur Messung eindeutiger Besucher. Cloudflare kann sie auf Grundlage seiner vertraglichen Garantien ausserhalb der Schweiz oder des Europäischen Wirtschaftsraums verarbeiten. Siehe die {cloudflarePrivacy} und den {cloudflareDpa}.',
          'Sense6 verwendet keine Werbepixel, Sitzungsaufzeichnungen oder Fingerprinting-Skripte. Cloudflare Web Analytics wird oben gesondert erläutert; die Website funktioniert auch bei blockiertem Beacon.',
        ],
      },
      {
        title: 'Rechtsgrundlage und Ihre Rechte',
        paragraphs: [
          'Diese Erklärung richtet sich nach dem schweizerischen Datenschutzgesetz. Soweit die DSGVO anwendbar ist, beruht die minimale technische Verarbeitung zur Bereitstellung und Absicherung von Sense6 auf unserem berechtigten Interesse an einem zuverlässigen, datenschutzfreundlichen Dienst.',
          'Sie können sich zu Auskunft, Berichtigung, Löschung oder Widerspruch an {email} wenden. Da die täglichen Summen keine Kennung enthalten und keiner Person zugeordnet werden können, kann Sense6 keine Metrik eines bestimmten Besuchers abrufen oder löschen.',
        ],
      },
      {
        title: 'Änderungen',
        paragraphs: [
          'Falls Sense6 später Konten, Uploads, in der Cloud gespeicherte Ergebnisse, einen weiteren Analyseanbieter oder andere Verarbeitungen einführt, werden diese Erklärung und das Datenschutzkonzept vor der Veröffentlichung überprüft.',
        ],
      },
    ],
  },
  fr: {
    title: 'Confidentialité chez Sense6',
    eyebrow: 'Confidentialité / en termes simples',
    updated: 'Dernière mise à jour : 14 octobre 2026',
    back: 'Tous les tests',
    intro:
      'Vos tests restent sur votre appareil. Sense6 ne conserve dans sa propre base que des totaux d’activité quotidiens anonymes. Cloudflare fournit séparément des statistiques agrégées de fréquentation et de performance, sans cookies analytiques ni profils utilisateurs.',
    summaryTitle: 'En bref',
    summary:
      'Nous ne pouvons pas voir vos réponses ou vos résultats et nous ne cherchons pas à vous reconnaître entre deux visites.',
    sections: [
      {
        title: 'Qui est responsable',
        paragraphs: [
          'Sense6 est un projet indépendant exploité en Suisse. Les questions et demandes relatives à la confidentialité peuvent être envoyées à {email}.',
        ],
      },
      {
        title: 'Ce qui reste dans votre navigateur',
        paragraphs: [
          'Les réponses, mesures et résultats sont traités dans votre navigateur et ne sont pas envoyés à Sense6. La langue, le thème, les derniers ou meilleurs résultats synthétiques et le journal privé de plusieurs sessions peuvent être enregistrés localement.',
          'Vous pouvez supprimer une entrée, effacer le journal complet ou retirer toutes les informations en effaçant les données du site sense6.net. Les fonctions de copie, d’import et d’export ne s’exécutent que lorsque vous les choisissez. Un export canonique contient le nom et la version du schéma, l’heure d’export, les identifiants de session et d’expérience, les horodatages exacts, la langue enregistrée, l’identité et la version du protocole, le passeport de configuration, l’évaluation et les éléments de qualité, les identifiants, valeurs, unités, limites et intervalles de modèle des mesures, ainsi que les notes de session. Les identifiants servent à la déduplication locale ; ils ne sont ni des identifiants de compte ni une identité réseau.',
        ],
      },
      {
        title: 'Comptages quotidiens anonymes',
        paragraphs: [
          'Sense6 compte les chargements du site ainsi que le démarrage ou l’achèvement d’un test nommé. Si le téléchargement de rapports est ajouté, le téléchargement d’un rapport pourra également être compté. La base de données ne conserve que le jour UTC, le nom du test, le nom de l’événement et le total.',
          'Il s’agit de totaux d’activité, et non d’un comptage de personnes uniques. La base de métriques ne conserve aucune adresse IP, aucun identifiant, aucune empreinte numérique, aucun user-agent ou référent, aucun horodatage précis, aucune réponse, aucun score et aucun contenu de rapport. Les totaux anonymes ne sont conservés que tant qu’ils restent utiles à la compréhension du service.',
        ],
      },
      {
        title: 'Statistiques du site respectueuses de la vie privée',
        paragraphs: [
          'Sur sense6.net uniquement, Cloudflare Web Analytics mesure les pages consultées, les visites estimées, les sites référents et les performances des pages. Selon Cloudflare, ce service n’utilise ni cookies, ni identifiants analytiques dans le stockage local, ni empreintes numériques des visiteurs. Ces rapports restent distincts des compteurs quotidiens de tests enregistrés dans D1. Les réponses, résultats, mesures, journaux et événements propres aux tests ne sont pas transmis à Web Analytics.',
        ],
      },
      {
        title: 'Hébergement et sécurité',
        paragraphs: [
          'Sense6 utilise Cloudflare Pages pour distribuer le site, Cloudflare D1 dans l’Union européenne pour les totaux anonymes et les contrôles de sécurité Cloudflare pour limiter les abus. Comme tout hébergeur, Cloudflare traite nécessairement des informations techniques de requête, telles que les adresses IP et les en-têtes, afin de distribuer et protéger le service.',
          'Sense6 n’utilise pas ces informations techniques pour établir des profils, faire de la publicité ou mesurer les visiteurs uniques. Cloudflare peut les traiter hors de Suisse ou de l’Espace économique européen conformément à ses garanties contractuelles. Consultez la {cloudflarePrivacy} et le {cloudflareDpa}.',
          'Sense6 n’utilise ni pixels publicitaires, ni enregistrement des sessions, ni scripts d’empreinte numérique. Cloudflare Web Analytics est décrit ci-dessus ; le site reste utilisable si la balise est bloquée.',
        ],
      },
      {
        title: 'Base juridique et vos droits',
        paragraphs: [
          'Cette déclaration respecte la loi fédérale suisse sur la protection des données. Lorsque le RGPD s’applique, le traitement technique minimal nécessaire pour distribuer et sécuriser Sense6 repose sur notre intérêt légitime à fournir un service fiable et respectueux de la vie privée.',
          'Vous pouvez poser toute question relative à l’accès, la rectification, l’effacement ou l’opposition en contactant {email}. Comme les totaux quotidiens ne contiennent aucun identifiant et ne peuvent être reliés à une personne, Sense6 ne peut pas retrouver ou supprimer la métrique d’un visiteur particulier.',
        ],
      },
      {
        title: 'Modifications',
        paragraphs: [
          'Si Sense6 ajoute des comptes, des téléversements, des résultats dans le cloud, un autre fournisseur de statistiques ou d’autres traitements, cette déclaration et la conception de la confidentialité seront réexaminées avant leur mise en service.',
        ],
      },
    ],
  },
  es: {
    title: 'Privacidad en Sense6',
    eyebrow: 'Privacidad / lenguaje claro',
    updated: 'Última actualización: 14 de octubre de 2026',
    back: 'Todas las pruebas',
    intro:
      'Tus pruebas permanecen en tu dispositivo. Sense6 solo guarda en su propia base de datos totales diarios anónimos de actividad. Cloudflare proporciona por separado estadísticas agregadas de visitas y rendimiento, sin cookies analíticas ni perfiles de usuario.',
    summaryTitle: 'En pocas palabras',
    summary: 'No podemos ver tus respuestas ni tus resultados y no intentamos reconocerte entre visitas.',
    sections: [
      {
        title: 'Quién es responsable',
        paragraphs: [
          'Sense6 es un proyecto independiente operado en Suiza. Puedes enviar preguntas y solicitudes sobre privacidad a {email}.',
        ],
      },
      {
        title: 'Lo que permanece en tu navegador',
        paragraphs: [
          'Las respuestas, mediciones y resultados se procesan en tu navegador y no se envían a Sense6. El idioma, el tema, los resultados resumidos más recientes o mejores y el diario privado de varias sesiones pueden guardarse localmente.',
          'Puedes eliminar una entrada, borrar todo el diario o retirar toda la información borrando los datos del sitio sense6.net. Las funciones de copia, importación y exportación solo se ejecutan cuando las eliges. Una exportación canónica contiene el nombre y la versión del esquema, la hora de exportación, identificadores de sesión y experimento, marcas de tiempo exactas, idioma registrado, identidad y versión del protocolo, pasaporte de configuración, calificación y pruebas de calidad, identificadores, valores, unidades, límites e intervalos de modelo de las mediciones, y notas de la sesión. Los identificadores permiten la deduplicación local; no son identificadores de cuenta ni identidad de red.',
        ],
      },
      {
        title: 'Recuentos diarios anónimos',
        paragraphs: [
          'Sense6 cuenta las cargas del sitio y cuándo se inicia o completa una prueba identificada. Si se añaden descargas de informes, también podrá contar que se descargó un informe. La base de datos solo conserva el día UTC, el nombre de la prueba, el nombre del evento y el recuento total.',
          'Son totales de actividad, no recuentos de personas únicas. La base de datos de métricas no almacena direcciones IP, identificadores, huellas digitales, agentes de usuario, referentes, marcas de tiempo exactas, respuestas, puntuaciones ni contenido de informes. Los totales anónimos solo se conservan mientras sigan siendo útiles para comprender el servicio.',
        ],
      },
      {
        title: 'Estadísticas del sitio respetuosas con la privacidad',
        paragraphs: [
          'Solo en sense6.net, Cloudflare Web Analytics mide visualizaciones de páginas, visitas estimadas, sitios de referencia y rendimiento de las páginas. Según Cloudflare, este servicio no utiliza cookies, identificadores analíticos en almacenamiento local ni huellas digitales de visitantes. Los informes del sitio son independientes de los contadores diarios de pruebas almacenados en D1. Las respuestas, puntuaciones, mediciones, diarios y eventos específicos de los experimentos no se envían a Web Analytics.',
        ],
      },
      {
        title: 'Alojamiento y seguridad',
        paragraphs: [
          'Sense6 utiliza Cloudflare Pages para servir el sitio, Cloudflare D1 en la Unión Europea para los totales anónimos y los controles de seguridad de Cloudflare para limitar abusos. Como cualquier proveedor de alojamiento, Cloudflare procesa necesariamente información técnica de las solicitudes, como direcciones IP y cabeceras, para entregar y proteger el servicio.',
          'Sense6 no utiliza esa información técnica para crear perfiles, mostrar publicidad o medir visitantes únicos. Cloudflare puede procesarla fuera de Suiza o del Espacio Económico Europeo con arreglo a sus garantías contractuales. Consulta la {cloudflarePrivacy} y el {cloudflareDpa}.',
          'Sense6 no utiliza píxeles publicitarios, grabación de sesiones ni scripts de huella digital. Cloudflare Web Analytics se explica arriba y el sitio sigue funcionando si se bloquea su baliza.',
        ],
      },
      {
        title: 'Base jurídica y tus derechos',
        paragraphs: [
          'Este aviso sigue la Ley Federal suiza de Protección de Datos. Cuando se aplica el RGPD, el tratamiento técnico mínimo necesario para entregar y proteger Sense6 se basa en nuestro interés legítimo en ofrecer un servicio fiable y respetuoso con la privacidad.',
          'Puedes consultar sobre acceso, rectificación, supresión u oposición contactando con {email}. Como los totales diarios no contienen identificadores y no pueden vincularse a una persona, Sense6 no puede recuperar ni eliminar una métrica perteneciente a un visitante concreto.',
        ],
      },
      {
        title: 'Cambios',
        paragraphs: [
          'Si Sense6 añade cuentas, archivos subidos, resultados guardados en la nube, otro proveedor de estadísticas u otros tratamientos, revisará este aviso y su diseño de privacidad antes de publicar esos cambios.',
        ],
      },
    ],
  },
  pt: {
    title: 'Privacidade na Sense6',
    eyebrow: 'Privacidade / linguagem clara',
    updated: 'Última atualização: 14 de outubro de 2026',
    back: 'Todos os testes',
    intro:
      'Os seus testes permanecem no seu dispositivo. A Sense6 conserva na sua própria base apenas totais diários anónimos de atividade. A Cloudflare fornece separadamente estatísticas agregadas de visitas e desempenho sem cookies de análise nem perfis de utilizador.',
    summaryTitle: 'Em resumo',
    summary: 'Não conseguimos ver as suas respostas ou resultados e não tentamos reconhecê-lo entre visitas.',
    sections: [
      {
        title: 'Quem é responsável',
        paragraphs: [
          'A Sense6 é um projeto independente operado na Suíça. Pode enviar perguntas e pedidos sobre privacidade para {email}.',
        ],
      },
      {
        title: 'O que permanece no seu navegador',
        paragraphs: [
          'As respostas, medições e resultados são processados no seu navegador e não são enviados para a Sense6. O idioma, o tema, os resultados resumidos mais recentes ou melhores e o diário privado de várias sessões podem ser guardados localmente.',
          'Pode eliminar uma entrada, apagar todo o diário ou remover todas as informações apagando os dados do site sense6.net. As funções de cópia, importação e exportação só são executadas quando as escolhe. Uma exportação canónica contém o nome e a versão do esquema, hora da exportação, identificadores da sessão e da experiência, marcas temporais exatas, idioma registado, identidade e versão do protocolo, passaporte da configuração, classificação e evidência de qualidade, identificadores, valores, unidades, limites e intervalos do modelo das medições, e notas da sessão. Os identificadores servem para deduplicação local; não são identificadores de conta nem identidade de rede.',
        ],
      },
      {
        title: 'Contagens diárias anónimas',
        paragraphs: [
          'A Sense6 conta os carregamentos do site e quando um teste identificado é iniciado ou concluído. Se forem adicionadas transferências de relatórios, poderá também contar que um relatório foi transferido. A base de dados guarda apenas o dia UTC, o nome do teste, o nome do evento e a contagem total.',
          'São totais de atividade, não contagens de pessoas únicas. A base de dados de métricas não guarda endereços IP, identificadores, impressões digitais, agentes do utilizador, referências, carimbos de data e hora exatos, respostas, pontuações ou conteúdo dos relatórios. Os totais anónimos são mantidos apenas enquanto forem úteis para compreender o serviço.',
        ],
      },
      {
        title: 'Estatísticas do site com respeito pela privacidade',
        paragraphs: [
          'Apenas em sense6.net, a Cloudflare Web Analytics mede visualizações de páginas, visitas estimadas, sites de referência e desempenho das páginas. Segundo a Cloudflare, este serviço não utiliza cookies, identificadores de análise no armazenamento local nem impressão digital de visitantes. Estes relatórios são separados dos contadores diários de testes guardados em D1. Respostas, pontuações, medições, diários e eventos específicos das experiências não são enviados para Web Analytics.',
        ],
      },
      {
        title: 'Alojamento e segurança',
        paragraphs: [
          'A Sense6 utiliza o Cloudflare Pages para disponibilizar o site, o Cloudflare D1 na União Europeia para os totais anónimos e os controlos de segurança da Cloudflare para limitar abusos. Tal como qualquer fornecedor de alojamento, a Cloudflare processa necessariamente informações técnicas dos pedidos, como endereços IP e cabeçalhos, para disponibilizar e proteger o serviço.',
          'A Sense6 não utiliza essas informações técnicas para criar perfis, apresentar publicidade ou medir visitantes únicos. A Cloudflare pode processá-las fora da Suíça ou do Espaço Económico Europeu ao abrigo das suas garantias contratuais. Consulte a {cloudflarePrivacy} e o {cloudflareDpa}.',
          'A Sense6 não utiliza píxeis publicitários, gravação de sessões nem scripts de impressão digital. A Cloudflare Web Analytics é descrita acima e o site continua funcional se o beacon for bloqueado.',
        ],
      },
      {
        title: 'Base jurídica e os seus direitos',
        paragraphs: [
          'Este aviso segue a Lei Federal suíça sobre a Proteção de Dados. Quando o RGPD se aplica, o tratamento técnico mínimo necessário para disponibilizar e proteger a Sense6 baseia-se no nosso interesse legítimo em fornecer um serviço fiável e respeitador da privacidade.',
          'Pode colocar questões sobre acesso, retificação, eliminação ou oposição contactando {email}. Como os totais diários não contêm identificadores e não podem ser associados a uma pessoa, a Sense6 não consegue recuperar ou eliminar uma métrica pertencente a um visitante específico.',
        ],
      },
      {
        title: 'Alterações',
        paragraphs: [
          'Se a Sense6 adicionar contas, carregamentos, resultados na nuvem, outro fornecedor de estatísticas ou outro tratamento, este aviso e a conceção da privacidade serão revistos antes do lançamento.',
        ],
      },
    ],
  },
});

const LINKS = Object.freeze({
  email: `<!--email_off--><a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a><!--/email_off-->`,
  cloudflarePrivacy:
    '<a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">Cloudflare Privacy Policy</a>',
  cloudflareDpa:
    '<a href="https://www.cloudflare.com/cloudflare-customer-dpa/" rel="noreferrer">Cloudflare Data Processing Addendum</a>',
});

export function renderPrivacy(context) {
  const { app, locale, localeHref } = context;
  const copy = privacyCopy(locale);
  if (!app.querySelector(`:scope > [data-sense6-view="privacy"][data-sense6-locale="${locale}"]`)) {
    app.innerHTML = privacyMarkup(copy, localeHref, locale);
  }

  return () => {};
}

/** @param {ReturnType<typeof privacyCopy>} copy @param {(route: string) => string} localeHref @param {string} locale */
export function privacyMarkup(copy, localeHref, locale) {
  return `
    <article class="privacy-view ui-container" data-sense6-view="privacy" data-sense6-locale="${locale}">
      <a class="back-link privacy-view__back" data-sense6-route="" href="${localeHref('')}">
        <span aria-hidden="true">←</span> ${copy.back}
      </a>

      <header class="privacy-hero">
        <div>
          <p class="ui-eyebrow">${copy.eyebrow}</p>
          <h1>${copy.title}</h1>
          <p class="privacy-hero__lede">${copy.intro}</p>
          <p class="privacy-hero__updated">${copy.updated}</p>
        </div>
        <div class="privacy-hero__instrument">
          <div class="privacy-vault" aria-hidden="true">
            <div class="privacy-vault__device">${Array.from({ length: 9 }, (_, index) => `<i style="--point:${index}"></i>`).join('')}<span></span></div>
            <div class="privacy-vault__channel"><i></i><i></i><i></i></div>
            <div class="privacy-vault__total">∑</div>
          </div>
          <aside class="privacy-summary" aria-labelledby="privacy-summary-title">
            <span aria-hidden="true">00</span>
            <div>
              <h2 id="privacy-summary-title">${copy.summaryTitle}</h2>
              <p>${copy.summary}</p>
            </div>
          </aside>
        </div>
      </header>

      <div class="privacy-boundary" aria-hidden="true"><span></span><i></i><i></i><i></i><strong>0→∑</strong></div>

      <div class="privacy-sections">
        ${copy.sections
          .map(
            (section, index) => `
              <section class="privacy-section" aria-labelledby="privacy-section-${index}">
                <span class="privacy-section__number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h2 id="privacy-section-${index}">${section.title}</h2>
                  ${section.paragraphs.map((paragraph) => `<p>${privacyHtml(paragraph)}</p>`).join('')}
                </div>
              </section>
            `,
          )
          .join('')}
      </div>
    </article>
  `;
}

export function privacyCopy(locale) {
  const copy = PRIVACY_COPY[locale] ?? supplementalPrivacy(locale) ?? PRIVACY_COPY.en;
  return audienceConfig.enabled ? audiencePrivacyCopy(copy, locale) : copy;
}

/** @param {string} locale */
export async function preparePrivacyCopy(locale) {
  await loadSupplementalLocale(locale);
  return privacyCopy(locale);
}

export function privacyHtml(text) {
  return Object.entries(LINKS).reduce((output, [name, link]) => output.replaceAll(`{${name}}`, link), text);
}
