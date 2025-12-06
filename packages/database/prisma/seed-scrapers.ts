/**
 * Seed scraping configurations - MAXIMUM COVERAGE
 * Run with: npx tsx packages/database/prisma/seed-scrapers.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🕷️ Seeding MAXIMUM scraping configurations...');

  // ============================================
  // 🇫🇷 FRANCE - Sites de codes promo
  // ============================================
  const franceSites = [
    { name: 'Ma Reduc', url: 'https://www.ma-reduc.com/', priority: 10 },
    { name: 'iGraal', url: 'https://www.igraal.com/codes-promo', priority: 10 },
    { name: 'Radins', url: 'https://www.radins.com/codes-promo/', priority: 9 },
    { name: 'Groupon FR', url: 'https://www.groupon.fr/coupons', priority: 9 },
    { name: 'Poulpeo', url: 'https://www.poulpeo.com/codes-promo', priority: 8 },
    { name: 'CuponPromo FR', url: 'https://www.cuponpromos.fr/', priority: 8 },
    { name: 'Dealabs', url: 'https://www.dealabs.com/codes-promo', priority: 10 },
    { name: 'Plus de Bons Plans', url: 'https://www.plusdebonsplans.com/', priority: 7 },
    { name: 'Code Promo', url: 'https://www.codepromo.fr/', priority: 8 },
    { name: 'Reduc Avenue', url: 'https://www.reducavenue.com/', priority: 7 },
    { name: 'Coupon Network FR', url: 'https://www.couponnetworkfr.com/', priority: 6 },
    { name: 'Code Reduction', url: 'https://www.codereduction.fr/', priority: 7 },
    { name: 'Bon Reduc', url: 'https://www.bon-reduc.com/', priority: 7 },
    { name: 'Ebuyclub', url: 'https://www.ebuyclub.com/codes-promo', priority: 8 },
    { name: 'Widilo', url: 'https://www.widilo.fr/codes-promo', priority: 8 },
    { name: 'Netbuys', url: 'https://www.netbuys.fr/', priority: 6 },
    { name: 'Coupon Reduc', url: 'https://www.couponreduc.fr/', priority: 6 },
    { name: 'Global Savings Group FR', url: 'https://www.global-savings-group.com/fr/', priority: 7 },
    { name: 'Bons Plans Malins', url: 'https://www.bonsplansmalins.com/', priority: 6 },
    { name: '1001 Code Promo', url: 'https://www.1001codespromo.com/', priority: 6 },
  ];

  // ============================================
  // 🇩🇪 GERMANY - Gutschein Seiten
  // ============================================
  const germanySites = [
    { name: 'Mydealz', url: 'https://www.mydealz.de/gutscheine', priority: 10 },
    { name: 'Cuponation DE', url: 'https://www.cuponation.de/', priority: 10 },
    { name: 'Groupon DE', url: 'https://www.groupon.de/coupons', priority: 9 },
    { name: 'Gutschein', url: 'https://www.gutschein.de/', priority: 9 },
    { name: 'Sparwelt', url: 'https://www.sparwelt.de/', priority: 9 },
    { name: 'Coupons DE', url: 'https://www.coupons.de/', priority: 8 },
    { name: 'Gutscheine DE', url: 'https://www.gutscheine.de/', priority: 8 },
    { name: 'Black Friday DE', url: 'https://www.blackfriday.de/', priority: 7 },
    { name: 'Schnäppchenfuchs', url: 'https://www.schnaeppchenfuchs.com/', priority: 7 },
    { name: 'Focus Gutscheine', url: 'https://gutscheine.focus.de/', priority: 8 },
    { name: 'Bild Gutscheine', url: 'https://gutscheine.bild.de/', priority: 8 },
    { name: 'Stern Gutscheine', url: 'https://gutscheine.stern.de/', priority: 7 },
    { name: 'Computer Bild Gutscheine', url: 'https://gutscheine.computerbild.de/', priority: 7 },
    { name: 'Chip Gutscheine', url: 'https://gutscheine.chip.de/', priority: 7 },
    { name: 'T-Online Gutscheine', url: 'https://gutscheine.t-online.de/', priority: 7 },
    { name: 'GMX Gutscheine', url: 'https://gutscheine.gmx.net/', priority: 6 },
    { name: 'Web DE Gutscheine', url: 'https://gutscheine.web.de/', priority: 6 },
    { name: 'Sparbote', url: 'https://www.sparbote.de/', priority: 6 },
    { name: 'Dealbunny', url: 'https://www.dealbunny.de/', priority: 7 },
    { name: 'Preisjaeger', url: 'https://www.preisjaeger.at/', priority: 6 },
  ];

  // ============================================
  // 🇬🇧 UK - Voucher Sites
  // ============================================
  const ukSites = [
    { name: 'HotUKDeals', url: 'https://www.hotukdeals.com/vouchers', priority: 10 },
    { name: 'VoucherCodes UK', url: 'https://www.vouchercodes.co.uk/', priority: 10 },
    { name: 'MyVoucherCodes', url: 'https://www.myvouchercodes.co.uk/', priority: 9 },
    { name: 'Groupon UK', url: 'https://www.groupon.co.uk/coupons', priority: 9 },
    { name: 'VoucherCloud', url: 'https://www.vouchercloud.com/', priority: 8 },
    { name: 'NetVoucherCodes', url: 'https://www.netvouchercodes.co.uk/', priority: 8 },
    { name: 'Offer Codes UK', url: 'https://www.offercodes.co.uk/', priority: 7 },
    { name: 'Voucher Box UK', url: 'https://www.voucherbox.co.uk/', priority: 7 },
    { name: 'The Telegraph Vouchers', url: 'https://vouchers.telegraph.co.uk/', priority: 7 },
    { name: 'The Sun Vouchers', url: 'https://vouchers.thesun.co.uk/', priority: 7 },
    { name: 'Mirror Vouchers', url: 'https://vouchers.mirror.co.uk/', priority: 7 },
    { name: 'Express Vouchers', url: 'https://vouchers.express.co.uk/', priority: 6 },
    { name: 'Daily Mail Vouchers', url: 'https://vouchers.dailymail.co.uk/', priority: 7 },
    { name: 'Independent Vouchers', url: 'https://vouchers.independent.co.uk/', priority: 6 },
    { name: 'TopCashback Codes', url: 'https://www.topcashback.co.uk/voucher-codes/', priority: 9 },
    { name: 'Quidco Vouchers', url: 'https://www.quidco.com/voucher-codes/', priority: 8 },
    { name: 'Wowcher', url: 'https://www.wowcher.co.uk/', priority: 7 },
    { name: 'Savoo UK', url: 'https://www.savoo.co.uk/', priority: 7 },
    { name: 'Dealsplus UK', url: 'https://www.dealsplus.co.uk/', priority: 6 },
    { name: 'UK Promo Codes', url: 'https://www.ukpromocodes.co.uk/', priority: 6 },
  ];

  // ============================================
  // 🇪🇸 SPAIN - Códigos Descuento
  // ============================================
  const spainSites = [
    { name: 'Chollometro', url: 'https://www.chollometro.com/codigos-descuento', priority: 10 },
    { name: 'Cuponation ES', url: 'https://www.cuponation.es/', priority: 9 },
    { name: 'Groupon ES', url: 'https://www.groupon.es/coupons', priority: 8 },
    { name: 'Codigo Promocional', url: 'https://www.codigopromocional.com/', priority: 8 },
    { name: 'Descuentos El Pais', url: 'https://descuentos.elpais.com/', priority: 8 },
    { name: 'Descuentos ABC', url: 'https://descuentos.abc.es/', priority: 7 },
    { name: 'Descuentos El Mundo', url: 'https://descuentos.elmundo.es/', priority: 7 },
    { name: 'Codigo Descuento', url: 'https://www.codigodescuento.com/', priority: 7 },
    { name: 'Cupones Mágicos', url: 'https://www.cuponesmagicos.com/', priority: 7 },
    { name: 'Ofertas ES', url: 'https://www.ofertas.es/', priority: 6 },
    { name: 'Descuento City', url: 'https://www.descuentocity.es/', priority: 6 },
    { name: 'Picodi ES', url: 'https://www.picodi.com/es/', priority: 7 },
    { name: 'Descuentos La Vanguardia', url: 'https://descuentos.lavanguardia.com/', priority: 6 },
    { name: 'Beruby ES', url: 'https://es.beruby.com/', priority: 6 },
    { name: 'Ahorra Mas', url: 'https://www.ahorramas.com/', priority: 5 },
  ];

  // ============================================
  // 🇮🇹 ITALY - Codici Sconto
  // ============================================
  const italySites = [
    { name: 'Pepper IT', url: 'https://www.pepper.it/codici-sconto', priority: 10 },
    { name: 'Cuponation IT', url: 'https://www.cuponation.it/', priority: 9 },
    { name: 'Groupon IT', url: 'https://www.groupon.it/coupons', priority: 8 },
    { name: 'Piucodicisconto', url: 'https://www.piucodicisconto.com/', priority: 8 },
    { name: 'Sconti IT', url: 'https://www.sconti.it/', priority: 7 },
    { name: 'Corriere Sconti', url: 'https://sconti.corriere.it/', priority: 7 },
    { name: 'Codice Sconto', url: 'https://www.codicesconto.com/', priority: 7 },
    { name: 'La Repubblica Sconti', url: 'https://sconti.repubblica.it/', priority: 7 },
    { name: 'Gazzetta Sconti', url: 'https://sconti.gazzetta.it/', priority: 6 },
    { name: 'Picodi IT', url: 'https://www.picodi.com/it/', priority: 7 },
    { name: 'Codici Coupon', url: 'https://www.codicecoupon.com/', priority: 6 },
    { name: 'Promoqui', url: 'https://www.promoqui.it/', priority: 6 },
    { name: 'Trovaprezzi Sconti', url: 'https://www.trovaprezzi.it/codici-sconto', priority: 6 },
    { name: 'Risparmia Subito', url: 'https://www.risparmiasubito.it/', priority: 5 },
  ];

  // ============================================
  // 🇳🇱 NETHERLANDS - Kortingscode Sites
  // ============================================
  const netherlandsSites = [
    { name: 'Pepper NL', url: 'https://nl.pepper.com/kortingscodes', priority: 10 },
    { name: 'Cuponation NL', url: 'https://www.cuponation.nl/', priority: 9 },
    { name: 'Groupon NL', url: 'https://www.groupon.nl/coupons', priority: 8 },
    { name: 'Acties NL', url: 'https://www.acties.nl/', priority: 8 },
    { name: 'Kortingscode NL', url: 'https://www.kortingscode.nl/', priority: 8 },
    { name: 'Vouchers NL', url: 'https://www.vouchers.nl/', priority: 7 },
    { name: 'Telegraaf Korting', url: 'https://korting.telegraaf.nl/', priority: 7 },
    { name: 'AD Kortingscodes', url: 'https://kortingscodes.ad.nl/', priority: 7 },
    { name: 'RTL Kortingscodes', url: 'https://kortingscodes.rtl.nl/', priority: 6 },
    { name: 'Zeives', url: 'https://www.zeives.nl/', priority: 6 },
    { name: 'Shopalike NL', url: 'https://www.shopalike.nl/kortingscodes', priority: 6 },
    { name: 'Picodi NL', url: 'https://www.picodi.com/nl/', priority: 6 },
  ];

  // ============================================
  // 🇧🇪 BELGIUM
  // ============================================
  const belgiumSites = [
    { name: 'Pepper BE', url: 'https://www.pepper.be/kortingscodes', priority: 9 },
    { name: 'Cuponation BE', url: 'https://www.cuponation.be/', priority: 8 },
    { name: 'Groupon BE', url: 'https://www.groupon.be/coupons', priority: 7 },
    { name: 'Acties BE', url: 'https://www.acties.be/', priority: 7 },
    { name: 'Kortingscode BE', url: 'https://www.kortingscode.be/', priority: 7 },
    { name: 'Ma Reduc BE', url: 'https://www.ma-reduc.be/', priority: 7 },
    { name: 'Reducodepromo BE', url: 'https://www.reducodepromo.be/', priority: 6 },
    { name: 'Picodi BE', url: 'https://www.picodi.com/be/', priority: 6 },
  ];

  // ============================================
  // 🇵🇹 PORTUGAL
  // ============================================
  const portugalSites = [
    { name: 'Pepper PT', url: 'https://www.pepper.pt/codigos-desconto', priority: 9 },
    { name: 'Cuponation PT', url: 'https://www.cuponation.pt/', priority: 8 },
    { name: 'Groupon PT', url: 'https://www.groupon.pt/coupons', priority: 7 },
    { name: 'Codigo Promocional PT', url: 'https://www.codigopromocional.com.pt/', priority: 7 },
    { name: 'Picodi PT', url: 'https://www.picodi.com/pt/', priority: 6 },
    { name: 'Descontos PT', url: 'https://www.descontos.pt/', priority: 6 },
    { name: 'Promocode PT', url: 'https://www.promocode.pt/', priority: 6 },
  ];

  // ============================================
  // 🇵🇱 POLAND
  // ============================================
  const polandSites = [
    { name: 'Pepper PL', url: 'https://www.pepper.pl/kody-rabatowe', priority: 10 },
    { name: 'Cuponation PL', url: 'https://www.cuponation.pl/', priority: 9 },
    { name: 'Groupon PL', url: 'https://www.groupon.pl/coupons', priority: 8 },
    { name: 'Promocje', url: 'https://www.promocje.pl/', priority: 7 },
    { name: 'Kody Rabatowe', url: 'https://www.kodyrabatowe.pl/', priority: 8 },
    { name: 'Picodi PL', url: 'https://www.picodi.com/pl/', priority: 7 },
    { name: 'Rabato PL', url: 'https://www.rabato.com/pl/', priority: 6 },
    { name: 'Kupon PL', url: 'https://www.kupon.pl/', priority: 6 },
    { name: 'Fakt Rabaty', url: 'https://rabaty.fakt.pl/', priority: 6 },
    { name: 'Onet Rabaty', url: 'https://rabaty.onet.pl/', priority: 6 },
  ];

  // ============================================
  // 🇦🇹 AUSTRIA
  // ============================================
  const austriaSites = [
    { name: 'Preisjaeger AT', url: 'https://www.preisjaeger.at/gutscheine', priority: 9 },
    { name: 'Cuponation AT', url: 'https://www.cuponation.at/', priority: 8 },
    { name: 'Groupon AT', url: 'https://www.groupon.at/coupons', priority: 7 },
    { name: 'Gutschein AT', url: 'https://www.gutschein.at/', priority: 7 },
    { name: 'Krone Gutscheine', url: 'https://gutscheine.krone.at/', priority: 6 },
    { name: 'Kurier Gutscheine', url: 'https://gutscheine.kurier.at/', priority: 6 },
    { name: 'Picodi AT', url: 'https://www.picodi.com/at/', priority: 6 },
  ];

  // ============================================
  // 🇨🇭 SWITZERLAND
  // ============================================
  const switzerlandSites = [
    { name: 'Preispirat CH', url: 'https://www.preispirat.ch/', priority: 8 },
    { name: 'Cuponation CH', url: 'https://www.cuponation.ch/', priority: 8 },
    { name: 'Groupon CH', url: 'https://www.groupon.ch/coupons', priority: 7 },
    { name: 'Gutschein CH', url: 'https://www.gutschein.ch/', priority: 7 },
    { name: 'Picodi CH', url: 'https://www.picodi.com/ch/', priority: 6 },
    { name: '20 Min Gutscheine', url: 'https://gutscheine.20min.ch/', priority: 6 },
    { name: 'Blick Gutscheine', url: 'https://gutscheine.blick.ch/', priority: 6 },
  ];

  // ============================================
  // 🇸🇪 SWEDEN
  // ============================================
  const swedenSites = [
    { name: 'Prisjakt SE', url: 'https://www.prisjakt.nu/rabattkoder', priority: 9 },
    { name: 'Cuponation SE', url: 'https://www.cuponation.se/', priority: 8 },
    { name: 'Groupon SE', url: 'https://www.groupon.se/coupons', priority: 7 },
    { name: 'Rabattkod SE', url: 'https://www.rabattkod.se/', priority: 7 },
    { name: 'Expressen Rabattkoder', url: 'https://rabattkoder.expressen.se/', priority: 7 },
    { name: 'Aftonbladet Rabattkoder', url: 'https://rabattkoder.aftonbladet.se/', priority: 6 },
    { name: 'Picodi SE', url: 'https://www.picodi.com/se/', priority: 6 },
  ];

  // ============================================
  // 🇳🇴 NORWAY
  // ============================================
  const norwaySites = [
    { name: 'Prisjakt NO', url: 'https://www.prisjakt.no/rabattkoder', priority: 9 },
    { name: 'Cuponation NO', url: 'https://www.cuponation.no/', priority: 8 },
    { name: 'Groupon NO', url: 'https://www.groupon.no/coupons', priority: 7 },
    { name: 'Rabattkode NO', url: 'https://www.rabattkode.no/', priority: 7 },
    { name: 'VG Rabattkoder', url: 'https://rabattkoder.vg.no/', priority: 6 },
    { name: 'Picodi NO', url: 'https://www.picodi.com/no/', priority: 6 },
  ];

  // ============================================
  // 🇩🇰 DENMARK
  // ============================================
  const denmarkSites = [
    { name: 'Pepper DK', url: 'https://www.pepper.dk/rabatkoder', priority: 9 },
    { name: 'Cuponation DK', url: 'https://www.cuponation.dk/', priority: 8 },
    { name: 'Groupon DK', url: 'https://www.groupon.dk/coupons', priority: 7 },
    { name: 'Rabatkode DK', url: 'https://www.rabatkode.dk/', priority: 7 },
    { name: 'Picodi DK', url: 'https://www.picodi.com/dk/', priority: 6 },
    { name: 'BT Rabatkoder', url: 'https://rabatkoder.bt.dk/', priority: 6 },
  ];

  // ============================================
  // 🇫🇮 FINLAND
  // ============================================
  const finlandSites = [
    { name: 'Cuponation FI', url: 'https://www.cuponation.fi/', priority: 8 },
    { name: 'Groupon FI', url: 'https://www.groupon.fi/coupons', priority: 7 },
    { name: 'Alennuskoodi FI', url: 'https://www.alennuskoodi.fi/', priority: 7 },
    { name: 'Picodi FI', url: 'https://www.picodi.com/fi/', priority: 6 },
    { name: 'Iltasanomat Kupongit', url: 'https://kupongit.is.fi/', priority: 6 },
  ];

  // ============================================
  // 🇨🇿 CZECH REPUBLIC
  // ============================================
  const czechSites = [
    { name: 'Pepper CZ', url: 'https://www.pepper.cz/slevy', priority: 9 },
    { name: 'Cuponation CZ', url: 'https://www.cuponation.cz/', priority: 8 },
    { name: 'Groupon CZ', url: 'https://www.groupon.cz/coupons', priority: 7 },
    { name: 'Slevovy Kod', url: 'https://www.slevovykod.cz/', priority: 7 },
    { name: 'Picodi CZ', url: 'https://www.picodi.com/cz/', priority: 6 },
  ];

  // ============================================
  // 🇬🇷 GREECE
  // ============================================
  const greeceSites = [
    { name: 'Pepper GR', url: 'https://www.pepper.gr/promo-codes', priority: 8 },
    { name: 'Cuponation GR', url: 'https://www.cuponation.gr/', priority: 7 },
    { name: 'Groupon GR', url: 'https://www.groupon.gr/coupons', priority: 7 },
    { name: 'Picodi GR', url: 'https://www.picodi.com/gr/', priority: 6 },
  ];

  // ============================================
  // 🇭🇺 HUNGARY
  // ============================================
  const hungarySites = [
    { name: 'Pepper HU', url: 'https://www.pepper.hu/kuponkodok', priority: 8 },
    { name: 'Cuponation HU', url: 'https://www.cuponation.hu/', priority: 7 },
    { name: 'Groupon HU', url: 'https://www.groupon.hu/coupons', priority: 7 },
    { name: 'Kuponkod HU', url: 'https://www.kuponkod.hu/', priority: 6 },
    { name: 'Picodi HU', url: 'https://www.picodi.com/hu/', priority: 6 },
  ];

  // ============================================
  // 🇷🇴 ROMANIA
  // ============================================
  const romaniaSites = [
    { name: 'Pepper RO', url: 'https://www.pepper.ro/coduri-reducere', priority: 8 },
    { name: 'Cuponation RO', url: 'https://www.cuponation.ro/', priority: 7 },
    { name: 'Groupon RO', url: 'https://www.groupon.ro/coupons', priority: 7 },
    { name: 'Picodi RO', url: 'https://www.picodi.com/ro/', priority: 6 },
    { name: 'Coduri Reducere', url: 'https://www.codurireducere.ro/', priority: 6 },
  ];

  // ============================================
  // 🇮🇪 IRELAND
  // ============================================
  const irelandSites = [
    { name: 'Groupon IE', url: 'https://www.groupon.ie/coupons', priority: 8 },
    { name: 'VoucherCodes IE', url: 'https://www.vouchercodes.ie/', priority: 8 },
    { name: 'Pigsback', url: 'https://www.pigsback.com/', priority: 7 },
    { name: 'Picodi IE', url: 'https://www.picodi.com/ie/', priority: 6 },
    { name: 'Discount Codes IE', url: 'https://www.discountcodes.ie/', priority: 6 },
  ];

  // ============================================
  // 🌍 INTERNATIONAL
  // ============================================
  const internationalSites = [
    { name: 'RetailMeNot', url: 'https://www.retailmenot.com/', priority: 10 },
    { name: 'Coupons.com', url: 'https://www.coupons.com/', priority: 9 },
    { name: 'Honey (PayPal)', url: 'https://www.joinhoney.com/shop', priority: 9 },
    { name: 'Slickdeals', url: 'https://slickdeals.net/coupons/', priority: 9 },
    { name: 'DealNews', url: 'https://www.dealnews.com/c196/Coupons/', priority: 8 },
    { name: 'Brad\'s Deals', url: 'https://www.bradsdeals.com/', priority: 7 },
    { name: 'Offers.com', url: 'https://www.offers.com/', priority: 7 },
    { name: 'CouponCabin', url: 'https://www.couponcabin.com/', priority: 7 },
    { name: 'Rakuten', url: 'https://www.rakuten.com/coupons', priority: 8 },
    { name: 'Capital One Shopping', url: 'https://capitaloneshopping.com/', priority: 8 },
    { name: 'Ibotta', url: 'https://home.ibotta.com/', priority: 7 },
    { name: 'Swagbucks', url: 'https://www.swagbucks.com/shop', priority: 6 },
    { name: 'CouponBirds', url: 'https://www.couponbirds.com/', priority: 6 },
    { name: 'PromoCodeWatch', url: 'https://www.promocodewatch.com/', priority: 5 },
  ];

  // ============================================
  // 📺 YOUTUBE SEARCHES
  // ============================================
  const youtubeSearches = [
    { query: 'code promo', lang: 'fr', priority: 9 },
    { query: 'code promo zalando', lang: 'fr', priority: 8 },
    { query: 'code promo asos', lang: 'fr', priority: 8 },
    { query: 'code promo nike', lang: 'fr', priority: 8 },
    { query: 'code promo shein', lang: 'fr', priority: 8 },
    { query: 'code promo amazon', lang: 'fr', priority: 7 },
    { query: 'bon plan mode', lang: 'fr', priority: 7 },
    { query: 'haul try on code promo', lang: 'fr', priority: 7 },
    { query: 'promo code fashion haul', lang: 'en', priority: 8 },
    { query: 'promo code try on haul', lang: 'en', priority: 7 },
    { query: 'discount code haul', lang: 'en', priority: 7 },
    { query: 'gutscheincode', lang: 'de', priority: 8 },
    { query: 'rabattcode haul', lang: 'de', priority: 7 },
    { query: 'codigo descuento', lang: 'es', priority: 8 },
    { query: 'codice sconto', lang: 'it', priority: 8 },
    { query: 'kortingscode', lang: 'nl', priority: 7 },
  ];

  // ============================================
  // 🎵 TIKTOK HASHTAGS
  // ============================================
  const tiktokHashtags = [
    { hashtag: 'codepromo', priority: 9 },
    { hashtag: 'bonplan', priority: 8 },
    { hashtag: 'promocode', priority: 8 },
    { hashtag: 'discountcode', priority: 8 },
    { hashtag: 'codesreduction', priority: 7 },
    { hashtag: 'dealoftheday', priority: 7 },
    { hashtag: 'savemoney', priority: 6 },
    { hashtag: 'sheinhaul', priority: 8 },
    { hashtag: 'zalandohaul', priority: 7 },
    { hashtag: 'asoshaul', priority: 7 },
    { hashtag: 'fashionhaul', priority: 7 },
    { hashtag: 'tryonhaul', priority: 7 },
    { hashtag: 'gutscheincode', priority: 7 },
    { hashtag: 'rabattcode', priority: 6 },
    { hashtag: 'codigodescuento', priority: 6 },
    { hashtag: 'codicesconto', priority: 6 },
    { hashtag: 'kortingscode', priority: 6 },
    { hashtag: 'blackfridaydeals', priority: 8 },
    { hashtag: 'cybermonday', priority: 7 },
    { hashtag: 'soldes', priority: 7 },
  ];

  // ============================================
  // 📸 INSTAGRAM HASHTAGS
  // ============================================
  const instagramHashtags = [
    { hashtag: 'codepromo', priority: 8 },
    { hashtag: 'promocode', priority: 8 },
    { hashtag: 'discountcode', priority: 7 },
    { hashtag: 'couponcode', priority: 7 },
    { hashtag: 'deals', priority: 6 },
    { hashtag: 'influencercode', priority: 8 },
    { hashtag: 'sponsoredcode', priority: 7 },
  ];

  // Combine all sites
  const allCouponSites = [
    ...franceSites.map(s => ({ ...s, country: 'FR' })),
    ...germanySites.map(s => ({ ...s, country: 'DE' })),
    ...ukSites.map(s => ({ ...s, country: 'GB' })),
    ...spainSites.map(s => ({ ...s, country: 'ES' })),
    ...italySites.map(s => ({ ...s, country: 'IT' })),
    ...netherlandsSites.map(s => ({ ...s, country: 'NL' })),
    ...belgiumSites.map(s => ({ ...s, country: 'BE' })),
    ...portugalSites.map(s => ({ ...s, country: 'PT' })),
    ...polandSites.map(s => ({ ...s, country: 'PL' })),
    ...austriaSites.map(s => ({ ...s, country: 'AT' })),
    ...switzerlandSites.map(s => ({ ...s, country: 'CH' })),
    ...swedenSites.map(s => ({ ...s, country: 'SE' })),
    ...norwaySites.map(s => ({ ...s, country: 'NO' })),
    ...denmarkSites.map(s => ({ ...s, country: 'DK' })),
    ...finlandSites.map(s => ({ ...s, country: 'FI' })),
    ...czechSites.map(s => ({ ...s, country: 'CZ' })),
    ...greeceSites.map(s => ({ ...s, country: 'GR' })),
    ...hungarySites.map(s => ({ ...s, country: 'HU' })),
    ...romaniaSites.map(s => ({ ...s, country: 'RO' })),
    ...irelandSites.map(s => ({ ...s, country: 'IE' })),
    ...internationalSites.map(s => ({ ...s, country: 'INT' })),
  ];

  console.log(`\n📊 Total coupon sites: ${allCouponSites.length}`);
  console.log(`📺 YouTube searches: ${youtubeSearches.length}`);
  console.log(`🎵 TikTok hashtags: ${tiktokHashtags.length}`);
  console.log(`📸 Instagram hashtags: ${instagramHashtags.length}`);

  // Insert coupon sites
  let siteCount = 0;
  for (const site of allCouponSites) {
    try {
      await prisma.scrapingConfig.upsert({
        where: { type_target: { type: 'COUPON_SITE', target: site.url } },
        update: { name: site.name, priority: site.priority, isActive: true },
        create: {
          name: site.name,
          type: 'COUPON_SITE',
          target: site.url,
          schedule: '*/30 * * * *',
          priority: site.priority,
          config: { baseUrl: site.url, country: site.country },
          isActive: true,
        },
      });
      siteCount++;
    } catch (e) {
      console.error(`Error adding ${site.name}: ${e}`);
    }
  }
  console.log(`✅ Added ${siteCount} coupon sites`);

  // Insert YouTube searches
  let ytCount = 0;
  for (const yt of youtubeSearches) {
    try {
      await prisma.scrapingConfig.upsert({
        where: { type_target: { type: 'YOUTUBE_SEARCH', target: yt.query } },
        update: { priority: yt.priority, isActive: true },
        create: {
          name: `YouTube: ${yt.query}`,
          type: 'YOUTUBE_SEARCH',
          target: yt.query,
          schedule: '*/15 * * * *',
          priority: yt.priority,
          config: { searchQuery: yt.query, maxResults: 20, language: yt.lang },
          isActive: true,
        },
      });
      ytCount++;
    } catch (e) {
      console.error(`Error adding YouTube ${yt.query}: ${e}`);
    }
  }
  console.log(`✅ Added ${ytCount} YouTube searches`);

  // Insert TikTok hashtags
  let ttCount = 0;
  for (const tt of tiktokHashtags) {
    try {
      await prisma.scrapingConfig.upsert({
        where: { type_target: { type: 'TIKTOK_HASHTAG', target: tt.hashtag } },
        update: { priority: tt.priority, isActive: true },
        create: {
          name: `TikTok: #${tt.hashtag}`,
          type: 'TIKTOK_HASHTAG',
          target: tt.hashtag,
          schedule: '*/30 * * * *',
          priority: tt.priority,
          config: { hashtag: tt.hashtag, maxVideos: 20 },
          isActive: true,
        },
      });
      ttCount++;
    } catch (e) {
      console.error(`Error adding TikTok ${tt.hashtag}: ${e}`);
    }
  }
  console.log(`✅ Added ${ttCount} TikTok hashtags`);

  // Insert Instagram hashtags
  let igCount = 0;
  for (const ig of instagramHashtags) {
    try {
      await prisma.scrapingConfig.upsert({
        where: { type_target: { type: 'INSTAGRAM_HASHTAG', target: ig.hashtag } },
        update: { priority: ig.priority, isActive: true },
        create: {
          name: `Instagram: #${ig.hashtag}`,
          type: 'INSTAGRAM_HASHTAG',
          target: ig.hashtag,
          schedule: '*/60 * * * *',
          priority: ig.priority,
          config: { hashtag: ig.hashtag, maxPosts: 15 },
          isActive: true,
        },
      });
      igCount++;
    } catch (e) {
      console.error(`Error adding Instagram ${ig.hashtag}: ${e}`);
    }
  }
  console.log(`✅ Added ${igCount} Instagram hashtags`);

  const total = siteCount + ytCount + ttCount + igCount;
  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 TOTAL SCRAPING SOURCES: ${total}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 Coupon Sites:    ${siteCount}
📺 YouTube:         ${ytCount}
🎵 TikTok:          ${ttCount}
📸 Instagram:       ${igCount}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
