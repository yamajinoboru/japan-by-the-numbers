'use strict';

/*
 * Japan by the Numbers — the figures this site shows.
 *
 * Every number below comes from Japan's official statistics, and each one
 * carries the publisher and year it was published in. Nothing here is
 * estimated by this site: the only computed values (shares, GDP per person)
 * are worked out from these rows at render time and labelled as computed.
 */
window.JBN = {

  /* Headline indicators, shown on the Overview and on their own views. */
  headlines: [
    {
      key: 'population',
      label: 'Population',
      value: 123.80,
      display: '123.80 million',
      unit: 'people',
      year: 2024,
      source: 'Statistics Bureau of Japan, Population Estimates'
    },
    {
      key: 'gdp',
      label: 'Nominal GDP',
      value: 609.4,
      display: '¥609.4 trillion',
      unit: 'yen',
      year: 2024,
      source: 'Cabinet Office, National Accounts'
    },
    {
      key: 'unemployment',
      label: 'Unemployment rate',
      value: 2.5,
      display: '2.5%',
      unit: 'of the labour force',
      year: 2024,
      source: 'Statistics Bureau of Japan, Labour Force Survey'
    },
    {
      key: 'cpi',
      label: 'Consumer prices (CPI)',
      value: 2.7,
      display: '+2.7%',
      unit: 'year on year',
      year: 2024,
      source: 'Statistics Bureau of Japan, Consumer Price Index'
    },
    {
      key: 'life',
      label: 'Life expectancy at birth',
      value: 84.0,
      display: '84.0 years',
      unit: 'years',
      year: 2023,
      source: 'Ministry of Health, Labour and Welfare, Life Tables'
    },
    {
      key: 'fertility',
      label: 'Total fertility rate',
      value: 1.15,
      display: '1.15',
      unit: 'children per woman',
      year: 2024,
      source: 'Ministry of Health, Labour and Welfare, Vital Statistics'
    }
  ],

  /* The 47 prefectures, 2020 Population Census, Statistics Bureau of Japan.
   * Listed largest first. Regions follow the Statistics Bureau grouping. */
  prefectures: [
    { name: 'Tokyo', kanji: '東京', region: 'Kanto', population: 14047594 },
    { name: 'Kanagawa', kanji: '神奈川', region: 'Kanto', population: 9237337 },
    { name: 'Osaka', kanji: '大阪', region: 'Kinki', population: 8837685 },
    { name: 'Aichi', kanji: '愛知', region: 'Chubu', population: 7542415 },
    { name: 'Saitama', kanji: '埼玉', region: 'Kanto', population: 7344765 },
    { name: 'Chiba', kanji: '千葉', region: 'Kanto', population: 6284480 },
    { name: 'Hyogo', kanji: '兵庫', region: 'Kinki', population: 5465002 },
    { name: 'Hokkaido', kanji: '北海道', region: 'Hokkaido', population: 5224614 },
    { name: 'Fukuoka', kanji: '福岡', region: 'Kyushu and Okinawa', population: 5135214 },
    { name: 'Shizuoka', kanji: '静岡', region: 'Chubu', population: 3633202 },
    { name: 'Ibaraki', kanji: '茨城', region: 'Kanto', population: 2867009 },
    { name: 'Hiroshima', kanji: '広島', region: 'Chugoku', population: 2799702 },
    { name: 'Kyoto', kanji: '京都', region: 'Kinki', population: 2578087 },
    { name: 'Miyagi', kanji: '宮城', region: 'Tohoku', population: 2301996 },
    { name: 'Niigata', kanji: '新潟', region: 'Chubu', population: 2201272 },
    { name: 'Nagano', kanji: '長野', region: 'Chubu', population: 2048011 },
    { name: 'Gifu', kanji: '岐阜', region: 'Chubu', population: 1978742 },
    { name: 'Gunma', kanji: '群馬', region: 'Kanto', population: 1939110 },
    { name: 'Tochigi', kanji: '栃木', region: 'Kanto', population: 1933146 },
    { name: 'Okayama', kanji: '岡山', region: 'Chugoku', population: 1888432 },
    { name: 'Fukushima', kanji: '福島', region: 'Tohoku', population: 1833152 },
    { name: 'Mie', kanji: '三重', region: 'Chubu', population: 1770254 },
    { name: 'Kumamoto', kanji: '熊本', region: 'Kyushu and Okinawa', population: 1738301 },
    { name: 'Kagoshima', kanji: '鹿児島', region: 'Kyushu and Okinawa', population: 1588256 },
    { name: 'Okinawa', kanji: '沖縄', region: 'Kyushu and Okinawa', population: 1467480 },
    { name: 'Shiga', kanji: '滋賀', region: 'Kinki', population: 1413885 },
    { name: 'Yamaguchi', kanji: '山口', region: 'Chugoku', population: 1342059 },
    { name: 'Ehime', kanji: '愛媛', region: 'Shikoku', population: 1334841 },
    { name: 'Nara', kanji: '奈良', region: 'Kinki', population: 1324473 },
    { name: 'Nagasaki', kanji: '長崎', region: 'Kyushu and Okinawa', population: 1312317 },
    { name: 'Aomori', kanji: '青森', region: 'Tohoku', population: 1237984 },
    { name: 'Iwate', kanji: '岩手', region: 'Tohoku', population: 1210534 },
    { name: 'Ishikawa', kanji: '石川', region: 'Chubu', population: 1132526 },
    { name: 'Oita', kanji: '大分', region: 'Kyushu and Okinawa', population: 1123852 },
    { name: 'Miyazaki', kanji: '宮崎', region: 'Kyushu and Okinawa', population: 1069576 },
    { name: 'Yamagata', kanji: '山形', region: 'Tohoku', population: 1068027 },
    { name: 'Toyama', kanji: '富山', region: 'Chubu', population: 1034814 },
    { name: 'Akita', kanji: '秋田', region: 'Tohoku', population: 959502 },
    { name: 'Kagawa', kanji: '香川', region: 'Shikoku', population: 950244 },
    { name: 'Wakayama', kanji: '和歌山', region: 'Kinki', population: 922584 },
    { name: 'Saga', kanji: '佐賀', region: 'Kyushu and Okinawa', population: 811442 },
    { name: 'Yamanashi', kanji: '山梨', region: 'Chubu', population: 809974 },
    { name: 'Fukui', kanji: '福井', region: 'Chubu', population: 766863 },
    { name: 'Tokushima', kanji: '徳島', region: 'Shikoku', population: 719559 },
    { name: 'Kochi', kanji: '高知', region: 'Shikoku', population: 691527 },
    { name: 'Shimane', kanji: '島根', region: 'Chugoku', population: 671126 },
    { name: 'Tottori', kanji: '鳥取', region: 'Chugoku', population: 553407 }
  ],

  /* Reference levels used for comparison. These are conventional reference
   * points, not measured statistics, and the site labels them as such. */
  references: {
    replacementFertility: 2.1,
    replacementFertilityNote: 'Replacement level: the rate at which a population replaces itself, about 2.1 children per woman.'
  }
};
