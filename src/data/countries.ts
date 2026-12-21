import type { LanguageCode } from '../../shared/types.ts';

export interface CountryEntry {
  code: string;
  es: string;
  en: string;
  it: string;
  fr: string;
  pt: string;
}

// Complete list of the 195 sovereign countries (193 UN members + Palestine + Vatican City)
export const COUNTRIES: CountryEntry[] = [
  { code: 'af', es: 'Afganistán', en: 'Afghanistan', it: 'Afghanistan', fr: 'Afghanistan', pt: 'Afeganistão' },
  { code: 'al', es: 'Albania', en: 'Albania', it: 'Albania', fr: 'Albanie', pt: 'Albânia' },
  { code: 'de', es: 'Alemania', en: 'Germany', it: 'Germania', fr: 'Allemagne', pt: 'Alemanha' },
  { code: 'ad', es: 'Andorra', en: 'Andorra', it: 'Andorra', fr: 'Andorre', pt: 'Andorra' },
  { code: 'ao', es: 'Angola', en: 'Angola', it: 'Angola', fr: 'Angola', pt: 'Angola' },
  { code: 'ag', es: 'Antigua y Barbuda', en: 'Antigua and Barbuda', it: 'Antigua e Barbuda', fr: 'Antigua-et-Barbuda', pt: 'Antígua e Barbuda' },
  { code: 'sa', es: 'Arabia Saudita', en: 'Saudi Arabia', it: 'Arabia Saudita', fr: 'Arabie saoudite', pt: 'Arábia Saudita' },
  { code: 'dz', es: 'Argelia', en: 'Algeria', it: 'Algeria', fr: 'Algérie', pt: 'Argélia' },
  { code: 'ar', es: 'Argentina', en: 'Argentina', it: 'Argentina', fr: 'Argentine', pt: 'Argentina' },
  { code: 'am', es: 'Armenia', en: 'Armenia', it: 'Armenia', fr: 'Arménie', pt: 'Armênia' },
  { code: 'au', es: 'Australia', en: 'Australia', it: 'Australia', fr: 'Australie', pt: 'Austrália' },
  { code: 'at', es: 'Austria', en: 'Austria', it: 'Austria', fr: 'Autriche', pt: 'Áustria' },
  { code: 'az', es: 'Azerbaiyán', en: 'Azerbaijan', it: 'Azerbaigian', fr: 'Azerbaïdjan', pt: 'Azerbaijão' },
  { code: 'bs', es: 'Bahamas', en: 'Bahamas', it: 'Bahamas', fr: 'Bahamas', pt: 'Bahamas' },
  { code: 'bh', es: 'Baréin', en: 'Bahrain', it: 'Bahrein', fr: 'Bahreïn', pt: 'Bahrein' },
  { code: 'bd', es: 'Bangladés', en: 'Bangladesh', it: 'Bangladesh', fr: 'Bangladesh', pt: 'Bangladesh' },
  { code: 'bb', es: 'Barbados', en: 'Barbados', it: 'Barbados', fr: 'Barbade', pt: 'Barbados' },
  { code: 'be', es: 'Bélgica', en: 'Belgium', it: 'Belgio', fr: 'Belgique', pt: 'Bélgica' },
  { code: 'bz', es: 'Belice', en: 'Belize', it: 'Belize', fr: 'Belize', pt: 'Belize' },
  { code: 'bj', es: 'Benín', en: 'Benin', it: 'Benin', fr: 'Bénin', pt: 'Benim' },
  { code: 'by', es: 'Bielorrusia', en: 'Belarus', it: 'Bielorussia', fr: 'Biélorussie', pt: 'Bielorrússia' },
  { code: 'bo', es: 'Bolivia', en: 'Bolivia', it: 'Bolivia', fr: 'Bolivie', pt: 'Bolívia' },
  { code: 'ba', es: 'Bosnia y Herzegovina', en: 'Bosnia and Herzegovina', it: 'Bosnia ed Erzegovina', fr: 'Bosnie-Herzégovine', pt: 'Bósnia e Herzegovina' },
  { code: 'bw', es: 'Botsuana', en: 'Botswana', it: 'Botswana', fr: 'Botswana', pt: 'Botsuana' },
  { code: 'br', es: 'Brasil', en: 'Brazil', it: 'Brasile', fr: 'Brésil', pt: 'Brasil' },
  { code: 'bn', es: 'Brunéi', en: 'Brunei', it: 'Brunei', fr: 'Brunei', pt: 'Brunei' },
  { code: 'bg', es: 'Bulgaria', en: 'Bulgaria', it: 'Bulgaria', fr: 'Bulgarie', pt: 'Bulgária' },
  { code: 'bf', es: 'Burkina Faso', en: 'Burkina Faso', it: 'Burkina Faso', fr: 'Burkina Faso', pt: 'Burkina Faso' },
  { code: 'bi', es: 'Burundi', en: 'Burundi', it: 'Burundi', fr: 'Burundi', pt: 'Burundi' },
  { code: 'bt', es: 'Bután', en: 'Bhutan', it: 'Bhutan', fr: 'Bhoutan', pt: 'Butão' },
  { code: 'cv', es: 'Cabo Verde', en: 'Cabo Verde', it: 'Capo Verde', fr: 'Cap-Vert', pt: 'Cabo Verde' },
  { code: 'kh', es: 'Camboya', en: 'Cambodia', it: 'Cambogia', fr: 'Cambodge', pt: 'Camboja' },
  { code: 'cm', es: 'Camerún', en: 'Cameroon', it: 'Camerun', fr: 'Cameroun', pt: 'Camarões' },
  { code: 'ca', es: 'Canadá', en: 'Canada', it: 'Canada', fr: 'Canada', pt: 'Canadá' },
  { code: 'qa', es: 'Catar', en: 'Qatar', it: 'Qatar', fr: 'Qatar', pt: 'Catar' },
  { code: 'td', es: 'Chad', en: 'Chad', it: 'Ciad', fr: 'Tchad', pt: 'Chade' },
  { code: 'cl', es: 'Chile', en: 'Chile', it: 'Cile', fr: 'Chili', pt: 'Chile' },
  { code: 'cn', es: 'China', en: 'China', it: 'Cina', fr: 'Chine', pt: 'China' },
  { code: 'cy', es: 'Chipre', en: 'Cyprus', it: 'Cipro', fr: 'Chypre', pt: 'Chipre' },
  { code: 'co', es: 'Colombia', en: 'Colombia', it: 'Colombia', fr: 'Colombie', pt: 'Colômbia' },
  { code: 'km', es: 'Comoras', en: 'Comoros', it: 'Comore', fr: 'Comores', pt: 'Comores' },
  { code: 'cg', es: 'Congo', en: 'Republic of the Congo', it: 'Repubblica del Congo', fr: 'République du Congo', pt: 'República do Congo' },
  { code: 'kp', es: 'Corea del Norte', en: 'North Korea', it: 'Corea del Nord', fr: 'Corée du Nord', pt: 'Coreia do Norte' },
  { code: 'kr', es: 'Corea del Sur', en: 'South Korea', it: 'Corea del Sud', fr: 'Corée du Sud', pt: 'Coreia do Sul' },
  { code: 'ci', es: 'Costa de Marfil', en: 'Ivory Coast', it: 'Costa d’Avorio', fr: 'Côte d’Ivoire', pt: 'Costa do Marfim' },
  { code: 'cr', es: 'Costa Rica', en: 'Costa Rica', it: 'Costa Rica', fr: 'Costa Rica', pt: 'Costa Rica' },
  { code: 'hr', es: 'Croacia', en: 'Croatia', it: 'Croazia', fr: 'Croatie', pt: 'Croácia' },
  { code: 'cu', es: 'Cuba', en: 'Cuba', it: 'Cuba', fr: 'Cuba', pt: 'Cuba' },
  { code: 'dk', es: 'Dinamarca', en: 'Denmark', it: 'Danimarca', fr: 'Danemark', pt: 'Dinamarca' },
  { code: 'dm', es: 'Dominica', en: 'Dominica', it: 'Dominica', fr: 'Dominique', pt: 'Dominica' },
  { code: 'ec', es: 'Ecuador', en: 'Ecuador', it: 'Ecuador', fr: 'Équateur', pt: 'Equador' },
  { code: 'eg', es: 'Egipto', en: 'Egypt', it: 'Egitto', fr: 'Égypte', pt: 'Egito' },
  { code: 'sv', es: 'El Salvador', en: 'El Salvador', it: 'El Salvador', fr: 'Salvador', pt: 'El Salvador' },
  { code: 'ae', es: 'Emiratos Árabes Unidos', en: 'United Arab Emirates', it: 'Emirati Arabi Uniti', fr: 'Émirats arabes unis', pt: 'Emirados Árabes Unidos' },
  { code: 'er', es: 'Eritrea', en: 'Eritrea', it: 'Eritrea', fr: 'Érythrée', pt: 'Eritreia' },
  { code: 'sk', es: 'Eslovaquia', en: 'Slovakia', it: 'Slovacchia', fr: 'Slovaquie', pt: 'Eslováquia' },
  { code: 'si', es: 'Eslovenia', en: 'Slovenia', it: 'Slovenia', fr: 'Slovénie', pt: 'Eslovênia' },
  { code: 'es', es: 'España', en: 'Spain', it: 'Spagna', fr: 'Espagne', pt: 'Espanha' },
  { code: 'us', es: 'Estados Unidos', en: 'United States', it: 'Stati Uniti', fr: 'États-Unis', pt: 'Estados Unidos' },
  { code: 'ee', es: 'Estonia', en: 'Estonia', it: 'Estonia', fr: 'Estonie', pt: 'Estônia' },
  { code: 'sz', es: 'Esuatini', en: 'Eswatini', it: 'Eswatini', fr: 'Eswatini', pt: 'Essuatíni' },
  { code: 'et', es: 'Etiopía', en: 'Ethiopia', it: 'Etiopia', fr: 'Éthiopie', pt: 'Etiópia' },
  { code: 'ph', es: 'Filipinas', en: 'Philippines', it: 'Filippine', fr: 'Philippines', pt: 'Filipinas' },
  { code: 'fi', es: 'Finlandia', en: 'Finland', it: 'Finlandia', fr: 'Finlande', pt: 'Finlândia' },
  { code: 'fj', es: 'Fiyi', en: 'Fiji', it: 'Figi', fr: 'Fidji', pt: 'Fiji' },
  { code: 'fr', es: 'Francia', en: 'France', it: 'Francia', fr: 'France', pt: 'França' },
  { code: 'ga', es: 'Gabón', en: 'Gabon', it: 'Gabon', fr: 'Gabon', pt: 'Gabão' },
  { code: 'gm', es: 'Gambia', en: 'Gambia', it: 'Gambia', fr: 'Gambie', pt: 'Gâmbia' },
  { code: 'ge', es: 'Georgia', en: 'Georgia', it: 'Georgia', fr: 'Géorgie', pt: 'Geórgia' },
  { code: 'gh', es: 'Ghana', en: 'Ghana', it: 'Ghana', fr: 'Ghana', pt: 'Gana' },
  { code: 'gd', es: 'Granada', en: 'Grenada', it: 'Grenada', fr: 'Grenade', pt: 'Granada' },
  { code: 'gr', es: 'Grecia', en: 'Greece', it: 'Grecia', fr: 'Grèce', pt: 'Grécia' },
  { code: 'gt', es: 'Guatemala', en: 'Guatemala', it: 'Guatemala', fr: 'Guatemala', pt: 'Guatemala' },
  { code: 'gn', es: 'Guinea', en: 'Guinea', it: 'Guinea', fr: 'Guinée', pt: 'Guiné' },
  { code: 'gw', es: 'Guinea-Bisáu', en: 'Guinea-Bissau', it: 'Guinea-Bissau', fr: 'Guinée-Bissau', pt: 'Guiné-Bissau' },
  { code: 'gq', es: 'Guinea Ecuatorial', en: 'Equatorial Guinea', it: 'Guinea Equatoriale', fr: 'Guinée équatoriale', pt: 'Guiné Equatorial' },
  { code: 'gy', es: 'Guyana', en: 'Guyana', it: 'Guyana', fr: 'Guyana', pt: 'Guiana' },
  { code: 'ht', es: 'Haití', en: 'Haiti', it: 'Haiti', fr: 'Haïti', pt: 'Haiti' },
  { code: 'hn', es: 'Honduras', en: 'Honduras', it: 'Honduras', fr: 'Honduras', pt: 'Honduras' },
  { code: 'hu', es: 'Hungría', en: 'Hungary', it: 'Ungheria', fr: 'Hongrie', pt: 'Hungria' },
  { code: 'in', es: 'India', en: 'India', it: 'India', fr: 'Inde', pt: 'Índia' },
  { code: 'id', es: 'Indonesia', en: 'Indonesia', it: 'Indonesia', fr: 'Indonésie', pt: 'Indonésia' },
  { code: 'iq', es: 'Irak', en: 'Iraq', it: 'Iraq', fr: 'Irak', pt: 'Iraque' },
  { code: 'ir', es: 'Irán', en: 'Iran', it: 'Iran', fr: 'Iran', pt: 'Irã' },
  { code: 'ie', es: 'Irlanda', en: 'Ireland', it: 'Irlanda', fr: 'Irlande', pt: 'Irlanda' },
  { code: 'is', es: 'Islandia', en: 'Iceland', it: 'Islanda', fr: 'Islande', pt: 'Islândia' },
  { code: 'mh', es: 'Islas Marshall', en: 'Marshall Islands', it: 'Isole Marshall', fr: 'Îles Marshall', pt: 'Ilhas Marshall' },
  { code: 'sb', es: 'Islas Salomón', en: 'Solomon Islands', it: 'Isole Salomone', fr: 'Îles Salomon', pt: 'Ilhas Salomão' },
  { code: 'il', es: 'Israel', en: 'Israel', it: 'Israele', fr: 'Israël', pt: 'Israel' },
  { code: 'it', es: 'Italia', en: 'Italy', it: 'Italia', fr: 'Italie', pt: 'Itália' },
  { code: 'jm', es: 'Jamaica', en: 'Jamaica', it: 'Giamaica', fr: 'Jamaïque', pt: 'Jamaica' },
  { code: 'jp', es: 'Japón', en: 'Japan', it: 'Giappone', fr: 'Japon', pt: 'Japão' },
  { code: 'jo', es: 'Jordania', en: 'Jordan', it: 'Giordania', fr: 'Jordanie', pt: 'Jordânia' },
  { code: 'kz', es: 'Kazajistán', en: 'Kazakhstan', it: 'Kazakistan', fr: 'Kazakhstan', pt: 'Cazaquistão' },
  { code: 'ke', es: 'Kenia', en: 'Kenya', it: 'Kenya', fr: 'Kenya', pt: 'Quênia' },
  { code: 'kg', es: 'Kirguistán', en: 'Kyrgyzstan', it: 'Kirghizistan', fr: 'Kirghizistan', pt: 'Quirguistão' },
  { code: 'ki', es: 'Kiribati', en: 'Kiribati', it: 'Kiribati', fr: 'Kiribati', pt: 'Kiribati' },
  { code: 'kw', es: 'Kuwait', en: 'Kuwait', it: 'Kuwait', fr: 'Koweït', pt: 'Kuwait' },
  { code: 'la', es: 'Laos', en: 'Laos', it: 'Laos', fr: 'Laos', pt: 'Laos' },
  { code: 'ls', es: 'Lesoto', en: 'Lesotho', it: 'Lesotho', fr: 'Lesotho', pt: 'Lesoto' },
  { code: 'lv', es: 'Letonia', en: 'Latvia', it: 'Lettonia', fr: 'Lettonie', pt: 'Letônia' },
  { code: 'lb', es: 'Líbano', en: 'Lebanon', it: 'Libano', fr: 'Liban', pt: 'Líbano' },
  { code: 'lr', es: 'Liberia', en: 'Liberia', it: 'Liberia', fr: 'Liberia', pt: 'Libéria' },
  { code: 'ly', es: 'Libia', en: 'Libya', it: 'Libia', fr: 'Libye', pt: 'Líbia' },
  { code: 'li', es: 'Liechtenstein', en: 'Liechtenstein', it: 'Liechtenstein', fr: 'Liechtenstein', pt: 'Liechtenstein' },
  { code: 'lt', es: 'Lituania', en: 'Lithuania', it: 'Lituania', fr: 'Lituanie', pt: 'Lituânia' },
  { code: 'lu', es: 'Luxemburgo', en: 'Luxembourg', it: 'Lussemburgo', fr: 'Luxembourg', pt: 'Luxemburgo' },
  { code: 'mk', es: 'Macedonia del Norte', en: 'North Macedonia', it: 'Macedonia del Nord', fr: 'Macédoine du Nord', pt: 'Macedônia do Norte' },
  { code: 'mg', es: 'Madagascar', en: 'Madagascar', it: 'Madagascar', fr: 'Madagascar', pt: 'Madagascar' },
  { code: 'my', es: 'Malasia', en: 'Malaysia', it: 'Malesia', fr: 'Malaisie', pt: 'Malásia' },
  { code: 'mw', es: 'Malaui', en: 'Malawi', it: 'Malawi', fr: 'Malawi', pt: 'Malaui' },
  { code: 'mv', es: 'Maldivas', en: 'Maldives', it: 'Maldive', fr: 'Maldives', pt: 'Maldivas' },
  { code: 'ml', es: 'Malí', en: 'Mali', it: 'Mali', fr: 'Mali', pt: 'Mali' },
  { code: 'mt', es: 'Malta', en: 'Malta', it: 'Malta', fr: 'Malte', pt: 'Malta' },
  { code: 'ma', es: 'Marruecos', en: 'Morocco', it: 'Marocco', fr: 'Maroc', pt: 'Marrocos' },
  { code: 'mu', es: 'Mauricio', en: 'Mauritius', it: 'Mauritius', fr: 'Maurice', pt: 'Maurício' },
  { code: 'mr', es: 'Mauritania', en: 'Mauritania', it: 'Mauritania', fr: 'Mauritanie', pt: 'Mauritânia' },
  { code: 'mx', es: 'México', en: 'Mexico', it: 'Messico', fr: 'Mexique', pt: 'México' },
  { code: 'fm', es: 'Micronesia', en: 'Micronesia', it: 'Micronesia', fr: 'Micronésie', pt: 'Micronésia' },
  { code: 'md', es: 'Moldavia', en: 'Moldova', it: 'Moldavia', fr: 'Moldavie', pt: 'Moldávia' },
  { code: 'mc', es: 'Mónaco', en: 'Monaco', it: 'Monaco', fr: 'Monaco', pt: 'Mônaco' },
  { code: 'mn', es: 'Mongolia', en: 'Mongolia', it: 'Mongolia', fr: 'Mongolie', pt: 'Mongólia' },
  { code: 'me', es: 'Montenegro', en: 'Montenegro', it: 'Montenegro', fr: 'Monténégro', pt: 'Montenegro' },
  { code: 'mz', es: 'Mozambique', en: 'Mozambique', it: 'Mozambico', fr: 'Mozambique', pt: 'Moçambique' },
  { code: 'mm', es: 'Myanmar', en: 'Myanmar', it: 'Myanmar', fr: 'Myanmar', pt: 'Mianmar' },
  { code: 'na', es: 'Namibia', en: 'Namibia', it: 'Namibia', fr: 'Namibie', pt: 'Namíbia' },
  { code: 'nr', es: 'Nauru', en: 'Nauru', it: 'Nauru', fr: 'Nauru', pt: 'Nauru' },
  { code: 'np', es: 'Nepal', en: 'Nepal', it: 'Nepal', fr: 'Népal', pt: 'Nepal' },
  { code: 'ni', es: 'Nicaragua', en: 'Nicaragua', it: 'Nicaragua', fr: 'Nicaragua', pt: 'Nicarágua' },
  { code: 'ne', es: 'Níger', en: 'Niger', it: 'Niger', fr: 'Niger', pt: 'Níger' },
  { code: 'ng', es: 'Nigeria', en: 'Nigeria', it: 'Nigeria', fr: 'Nigeria', pt: 'Nigéria' },
  { code: 'no', es: 'Noruega', en: 'Norway', it: 'Norvegia', fr: 'Norvège', pt: 'Noruega' },
  { code: 'nz', es: 'Nueva Zelanda', en: 'New Zealand', it: 'Nuova Zelanda', fr: 'Nouvelle-Zélande', pt: 'Nova Zelândia' },
  { code: 'om', es: 'Omán', en: 'Oman', it: 'Oman', fr: 'Oman', pt: 'Omã' },
  { code: 'nl', es: 'Países Bajos', en: 'Netherlands', it: 'Paesi Bassi', fr: 'Pays-Bas', pt: 'Países Baixos' },
  { code: 'pk', es: 'Pakistán', en: 'Pakistan', it: 'Pakistan', fr: 'Pakistan', pt: 'Paquistão' },
  { code: 'pw', es: 'Palaos', en: 'Palau', it: 'Palau', fr: 'Palaos', pt: 'Palau' },
  { code: 'ps', es: 'Palestina', en: 'Palestine', it: 'Palestina', fr: 'Palestine', pt: 'Palestina' },
  { code: 'pa', es: 'Panamá', en: 'Panama', it: 'Panama', fr: 'Panama', pt: 'Panamá' },
  { code: 'pg', es: 'Papúa Nueva Guinea', en: 'Papua New Guinea', it: 'Papua Nuova Guinea', fr: 'Papouasie-Nouvelle-Guinée', pt: 'Papua-Nova Guiné' },
  { code: 'py', es: 'Paraguay', en: 'Paraguay', it: 'Paraguay', fr: 'Paraguay', pt: 'Paraguai' },
  { code: 'pe', es: 'Perú', en: 'Peru', it: 'Perù', fr: 'Pérou', pt: 'Peru' },
  { code: 'pl', es: 'Polonia', en: 'Poland', it: 'Polonia', fr: 'Pologne', pt: 'Polônia' },
  { code: 'pt', es: 'Portugal', en: 'Portugal', it: 'Portogallo', fr: 'Portugal', pt: 'Portugal' },
  { code: 'gb', es: 'Reino Unido', en: 'United Kingdom', it: 'Regno Unito', fr: 'Royaume-Uni', pt: 'Reino Unido' },
  { code: 'cf', es: 'República Centroafricana', en: 'Central African Republic', it: 'Repubblica Centrafricana', fr: 'République centrafricaine', pt: 'República Centro-Africana' },
  { code: 'cz', es: 'República Checa', en: 'Czech Republic', it: 'Repubblica Ceca', fr: 'République tchèque', pt: 'República Tcheca' },
  { code: 'cd', es: 'República Democrática del Congo', en: 'DR Congo', it: 'RD del Congo', fr: 'RD Congo', pt: 'RD do Congo' },
  { code: 'do', es: 'República Dominicana', en: 'Dominican Republic', it: 'Repubblica Dominicana', fr: 'République dominicaine', pt: 'República Dominicana' },
  { code: 'rw', es: 'Ruanda', en: 'Rwanda', it: 'Ruanda', fr: 'Rwanda', pt: 'Ruanda' },
  { code: 'ro', es: 'Rumania', en: 'Romania', it: 'Romania', fr: 'Roumanie', pt: 'Romênia' },
  { code: 'ru', es: 'Rusia', en: 'Russia', it: 'Russia', fr: 'Russie', pt: 'Rússia' },
  { code: 'ws', es: 'Samoa', en: 'Samoa', it: 'Samoa', fr: 'Samoa', pt: 'Samoa' },
  { code: 'kn', es: 'San Cristóbal y Nieves', en: 'Saint Kitts and Nevis', it: 'Saint Kitts e Nevis', fr: 'Saint-Christophe-et-Niévès', pt: 'São Cristóvão e Neves' },
  { code: 'sm', es: 'San Marino', en: 'San Marino', it: 'San Marino', fr: 'Saint-Marin', pt: 'San Marino' },
  { code: 'vc', es: 'San Vicente y las Granadinas', en: 'Saint Vincent and the Grenadines', it: 'Saint Vincent e Grenadine', fr: 'Saint-Vincent-et-les-Grenadines', pt: 'São Vicente e Granadinas' },
  { code: 'lc', es: 'Santa Lucía', en: 'Saint Lucia', it: 'Santa Lucia', fr: 'Sainte-Lucie', pt: 'Santa Lúcia' },
  { code: 'st', es: 'Santo Tomé y Príncipe', en: 'Sao Tome and Principe', it: 'São Tomé e Príncipe', fr: 'Sao Tomé-et-Principe', pt: 'São Tomé e Príncipe' },
  { code: 'sn', es: 'Senegal', en: 'Senegal', it: 'Senegal', fr: 'Sénégal', pt: 'Senegal' },
  { code: 'rs', es: 'Serbia', en: 'Serbia', it: 'Serbia', fr: 'Serbie', pt: 'Sérvia' },
  { code: 'sc', es: 'Seychelles', en: 'Seychelles', it: 'Seychelles', fr: 'Seychelles', pt: 'Seicheles' },
  { code: 'sl', es: 'Sierra Leona', en: 'Sierra Leone', it: 'Sierra Leone', fr: 'Sierra Leone', pt: 'Serra Leoa' },
  { code: 'sg', es: 'Singapur', en: 'Singapore', it: 'Singapore', fr: 'Singapour', pt: 'Singapura' },
  { code: 'sy', es: 'Siria', en: 'Syria', it: 'Siria', fr: 'Syrie', pt: 'Síria' },
  { code: 'so', es: 'Somalia', en: 'Somalia', it: 'Somalia', fr: 'Somalie', pt: 'Somália' },
  { code: 'lk', es: 'Sri Lanka', en: 'Sri Lanka', it: 'Sri Lanka', fr: 'Sri Lanka', pt: 'Sri Lanka' },
  { code: 'za', es: 'Sudáfrica', en: 'South Africa', it: 'Sudafrica', fr: 'Afrique du Sud', pt: 'África do Sul' },
  { code: 'sd', es: 'Sudán', en: 'Sudan', it: 'Sudan', fr: 'Soudan', pt: 'Sudão' },
  { code: 'ss', es: 'Sudán del Sur', en: 'South Sudan', it: 'Sudan del Sud', fr: 'Soudan du Sud', pt: 'Sudão do Sul' },
  { code: 'se', es: 'Suecia', en: 'Sweden', it: 'Svezia', fr: 'Suède', pt: 'Suécia' },
  { code: 'ch', es: 'Suiza', en: 'Switzerland', it: 'Svizzera', fr: 'Suisse', pt: 'Suíça' },
  { code: 'sr', es: 'Surinam', en: 'Suriname', it: 'Suriname', fr: 'Suriname', pt: 'Suriname' },
  { code: 'th', es: 'Tailandia', en: 'Thailand', it: 'Thailandia', fr: 'Thaïlande', pt: 'Tailândia' },
  { code: 'tz', es: 'Tanzania', en: 'Tanzania', it: 'Tanzania', fr: 'Tanzanie', pt: 'Tanzânia' },
  { code: 'tj', es: 'Tayikistán', en: 'Tajikistan', it: 'Tagikistan', fr: 'Tadjikistan', pt: 'Tajiquistão' },
  { code: 'tl', es: 'Timor Oriental', en: 'Timor-Leste', it: 'Timor Est', fr: 'Timor oriental', pt: 'Timor-Leste' },
  { code: 'tg', es: 'Togo', en: 'Togo', it: 'Togo', fr: 'Togo', pt: 'Togo' },
  { code: 'to', es: 'Tonga', en: 'Tonga', it: 'Tonga', fr: 'Tonga', pt: 'Tonga' },
  { code: 'tt', es: 'Trinidad y Tobago', en: 'Trinidad and Tobago', it: 'Trinidad e Tobago', fr: 'Trinité-et-Tobago', pt: 'Trinidad e Tobago' },
  { code: 'tn', es: 'Túnez', en: 'Tunisia', it: 'Tunisia', fr: 'Tunisie', pt: 'Tunísia' },
  { code: 'tm', es: 'Turkmenistán', en: 'Turkmenistan', it: 'Turkmenistan', fr: 'Turkménistan', pt: 'Turcomenistão' },
  { code: 'tr', es: 'Turquía', en: 'Turkey', it: 'Turchia', fr: 'Turquie', pt: 'Turquia' },
  { code: 'tv', es: 'Tuvalu', en: 'Tuvalu', it: 'Tuvalu', fr: 'Tuvalu', pt: 'Tuvalu' },
  { code: 'ua', es: 'Ucrania', en: 'Ukraine', it: 'Ucraina', fr: 'Ukraine', pt: 'Ucrânia' },
  { code: 'ug', es: 'Uganda', en: 'Uganda', it: 'Uganda', fr: 'Ouganda', pt: 'Uganda' },
  { code: 'uy', es: 'Uruguay', en: 'Uruguay', it: 'Uruguay', fr: 'Uruguay', pt: 'Uruguai' },
  { code: 'uz', es: 'Uzbekistán', en: 'Uzbekistan', it: 'Uzbekistan', fr: 'Ouzbékistan', pt: 'Uzbequistão' },
  { code: 'vu', es: 'Vanuatu', en: 'Vanuatu', it: 'Vanuatu', fr: 'Vanuatu', pt: 'Vanuatu' },
  { code: 'va', es: 'Vaticano', en: 'Vatican City', it: 'Città del Vaticano', fr: 'Vatican', pt: 'Vaticano' },
  { code: 've', es: 'Venezuela', en: 'Venezuela', it: 'Venezuela', fr: 'Venezuela', pt: 'Venezuela' },
  { code: 'vn', es: 'Vietnam', en: 'Vietnam', it: 'Vietnam', fr: 'Vietnam', pt: 'Vietnã' },
  { code: 'ye', es: 'Yemen', en: 'Yemen', it: 'Yemen', fr: 'Yémen', pt: 'Iêmen' },
  { code: 'dj', es: 'Yibuti', en: 'Djibouti', it: 'Gibuti', fr: 'Djibouti', pt: 'Djibuti' },
  { code: 'zm', es: 'Zambia', en: 'Zambia', it: 'Zambia', fr: 'Zambie', pt: 'Zâmbia' },
  { code: 'zw', es: 'Zimbabue', en: 'Zimbabwe', it: 'Zimbabwe', fr: 'Zimbabwe', pt: 'Zimbábue' },
];

const COUNTRY_BY_CODE = new Map<string, CountryEntry>(COUNTRIES.map((c) => [c.code, c]));

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getCountryByCode(code: string): CountryEntry | undefined {
  return COUNTRY_BY_CODE.get(code.toLowerCase());
}

export function getCountryName(code: string, lang: LanguageCode): string {
  if (!code) return '';
  const entry = COUNTRY_BY_CODE.get(code.toLowerCase());
  return entry ? entry[lang] : code.toUpperCase();
}

export function searchCountries(query: string, lang: LanguageCode, limit = 8): CountryEntry[] {
  const q = normalizeText(query);
  if (!q) {
    return COUNTRIES.slice(0, limit);
  }

  const startsWith: CountryEntry[] = [];
  const includes: CountryEntry[] = [];
  const otherLangMatches: CountryEntry[] = [];

  for (const country of COUNTRIES) {
    const primary = normalizeText(country[lang]);
    if (primary.startsWith(q)) {
      startsWith.push(country);
    } else if (primary.includes(q)) {
      includes.push(country);
    } else {
      const altMatch =
        country.code === q ||
        normalizeText(country.es).includes(q) ||
        normalizeText(country.en).includes(q) ||
        normalizeText(country.it).includes(q) ||
        normalizeText(country.fr).includes(q) ||
        normalizeText(country.pt).includes(q);
      if (altMatch) otherLangMatches.push(country);
    }
  }

  return [...startsWith, ...includes, ...otherLangMatches].slice(0, limit);
}

export function findExactCountry(query: string, lang: LanguageCode): CountryEntry | undefined {
  const q = normalizeText(query);
  if (!q) return undefined;
  return COUNTRIES.find(
    (c) =>
      normalizeText(c[lang]) === q ||
      normalizeText(c.es) === q ||
      normalizeText(c.en) === q ||
      normalizeText(c.it) === q ||
      normalizeText(c.fr) === q ||
      normalizeText(c.pt) === q ||
      c.code === q
  );
}
