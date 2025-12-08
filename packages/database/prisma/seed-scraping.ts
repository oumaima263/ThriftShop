/**
 * Seed Scraping Configurations
 * Adds ~200 European e-commerce sites with scraping configs
 */

import { PrismaClient, ScraperType } from '@prisma/client';

const prisma = new PrismaClient();

// List of ~200 European e-commerce sites organized by category
const MERCHANTS_DATA = [
  // Fashion (50 sites)
  { name: 'Zalando', domain: 'zalando.com', category: 'fashion', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'ASOS', domain: 'asos.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'H&M', domain: 'hm.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Zara', domain: 'zara.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Mango', domain: 'mango.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Uniqlo', domain: 'uniqlo.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Boohoo', domain: 'boohoo.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'PrettyLittleThing', domain: 'prettylittlething.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Missguided', domain: 'missguided.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Nasty Gal', domain: 'nastygal.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Shein', domain: 'shein.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'About You', domain: 'aboutyou.de', category: 'fashion', countries: ['DE', 'AT', 'NL', 'BE', 'PL'] },
  { name: 'Otto', domain: 'otto.de', category: 'fashion', countries: ['DE', 'AT'] },
  { name: 'C&A', domain: 'c-and-a.com', category: 'fashion', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Primark', domain: 'primark.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Next', domain: 'next.co.uk', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'River Island', domain: 'riverisland.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Topshop', domain: 'topshop.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'New Look', domain: 'newlook.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Marks & Spencer', domain: 'marksandspencer.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Debenhams', domain: 'debenhams.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'House of Fraser', domain: 'houseoffraser.co.uk', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'JD Sports', domain: 'jdsports.co.uk', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Foot Locker', domain: 'footlocker.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Zalando Lounge', domain: 'zalando-lounge.de', category: 'fashion', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Vinted', domain: 'vinted.fr', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Vestiaire Collective', domain: 'vestiairecollective.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'The Outnet', domain: 'theoutnet.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Yoox', domain: 'yoox.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Net-a-Porter', domain: 'net-a-porter.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Matches Fashion', domain: 'matchesfashion.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Farfetch', domain: 'farfetch.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Mytheresa', domain: 'mytheresa.com', category: 'fashion', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: '24S', domain: '24s.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Ssense', domain: 'ssense.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'Lyst', domain: 'lyst.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Stradivarius', domain: 'stradivarius.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Bershka', domain: 'bershka.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Pull & Bear', domain: 'pullandbear.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Massimo Dutti', domain: 'massimodutti.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Oysho', domain: 'oysho.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Uterqüe', domain: 'uterque.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'COS', domain: 'cos.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Arket', domain: 'arket.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Weekday', domain: 'weekday.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Monki', domain: 'monki.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: '& Other Stories', domain: 'stories.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  
  // Electronics (30 sites)
  { name: 'Amazon DE', domain: 'amazon.de', category: 'electronics', countries: ['DE', 'AT'] },
  { name: 'Amazon FR', domain: 'amazon.fr', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'Amazon ES', domain: 'amazon.es', category: 'electronics', countries: ['ES'] },
  { name: 'Amazon IT', domain: 'amazon.it', category: 'electronics', countries: ['IT'] },
  { name: 'Amazon UK', domain: 'amazon.co.uk', category: 'electronics', countries: ['GB'] },
  { name: 'MediaMarkt', domain: 'mediamarkt.de', category: 'electronics', countries: ['DE', 'AT', 'NL', 'BE', 'PL'] },
  { name: 'Saturn', domain: 'saturn.de', category: 'electronics', countries: ['DE', 'AT'] },
  { name: 'Fnac', domain: 'fnac.com', category: 'electronics', countries: ['FR', 'ES', 'PT', 'BE'] },
  { name: 'Darty', domain: 'darty.com', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'Boulanger', domain: 'boulanger.com', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'LDLC', domain: 'ldlc.com', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'Materiel.net', domain: 'materiel.net', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'Coolblue', domain: 'coolblue.nl', category: 'electronics', countries: ['NL', 'BE'] },
  { name: 'Bol.com', domain: 'bol.com', category: 'electronics', countries: ['NL', 'BE'] },
  { name: 'Wehkamp', domain: 'wehkamp.nl', category: 'electronics', countries: ['NL', 'BE'] },
  { name: 'El Corte Inglés', domain: 'elcorteingles.es', category: 'electronics', countries: ['ES', 'PT'] },
  { name: 'PC Componentes', domain: 'pccomponentes.com', category: 'electronics', countries: ['ES', 'PT'] },
  { name: 'Alternate', domain: 'alternate.de', category: 'electronics', countries: ['DE', 'AT', 'NL', 'BE'] },
  { name: 'Mindfactory', domain: 'mindfactory.de', category: 'electronics', countries: ['DE', 'AT'] },
  { name: 'Caseking', domain: 'caseking.de', category: 'electronics', countries: ['DE', 'AT'] },
  { name: 'Overclockers', domain: 'overclockers.co.uk', category: 'electronics', countries: ['GB'] },
  { name: 'Scan', domain: 'scan.co.uk', category: 'electronics', countries: ['GB'] },
  { name: 'Currys', domain: 'currys.co.uk', category: 'electronics', countries: ['GB', 'IE'] },
  { name: 'Argos', domain: 'argos.co.uk', category: 'electronics', countries: ['GB', 'IE'] },
  { name: 'John Lewis', domain: 'johnlewis.com', category: 'electronics', countries: ['GB', 'IE'] },
  { name: 'AO.com', domain: 'ao.com', category: 'electronics', countries: ['GB', 'IE'] },
  { name: 'Very', domain: 'very.co.uk', category: 'electronics', countries: ['GB', 'IE'] },
  { name: 'Littlewoods', domain: 'littlewoods.com', category: 'electronics', countries: ['GB', 'IE'] },
  { name: 'Unieuro', domain: 'unieuro.it', category: 'electronics', countries: ['IT'] },
  { name: 'Euronics', domain: 'euronics.it', category: 'electronics', countries: ['IT'] },
  
  // Beauty & Cosmetics (25 sites)
  { name: 'Sephora', domain: 'sephora.fr', category: 'beauty', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Sephora DE', domain: 'sephora.de', category: 'beauty', countries: ['DE', 'AT'] },
  { name: 'Douglas', domain: 'douglas.de', category: 'beauty', countries: ['DE', 'AT', 'PL', 'NL', 'BE'] },
  { name: 'Lookfantastic', domain: 'lookfantastic.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Feelunique', domain: 'feelunique.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Cult Beauty', domain: 'cultbeauty.co.uk', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Space NK', domain: 'spacenk.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Beauty Bay', domain: 'beautybay.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'The Ordinary', domain: 'theordinary.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Glossier', domain: 'glossier.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Fenty Beauty', domain: 'fentybeauty.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'MAC Cosmetics', domain: 'maccosmetics.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'NARS', domain: 'narscosmetics.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Urban Decay', domain: 'urbandecay.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Too Faced', domain: 'toofaced.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Benefit Cosmetics', domain: 'benefitcosmetics.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Charlotte Tilbury', domain: 'charlottetilbury.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Pat McGrath Labs', domain: 'patmcgrath.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Drunk Elephant', domain: 'drunkelephant.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'The Inkey List', domain: 'theinkeylist.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Paula\'s Choice', domain: 'paulaschoice.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'CeraVe', domain: 'cerave.com', category: 'beauty', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'La Roche-Posay', domain: 'laroche-posay.com', category: 'beauty', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Vichy', domain: 'vichy.com', category: 'beauty', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Avene', domain: 'avene.com', category: 'beauty', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  
  // Sports & Outdoors (20 sites)
  { name: 'Nike', domain: 'nike.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Adidas', domain: 'adidas.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Puma', domain: 'puma.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Reebok', domain: 'reebok.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Under Armour', domain: 'underarmour.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'New Balance', domain: 'newbalance.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Vans', domain: 'vans.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Converse', domain: 'converse.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Decathlon', domain: 'decathlon.fr', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Intersport', domain: 'intersport.de', category: 'sports', countries: ['DE', 'AT', 'NL', 'BE', 'PL'] },
  { name: 'SportScheck', domain: 'sportscheck.de', category: 'sports', countries: ['DE', 'AT'] },
  { name: 'Wiggle', domain: 'wiggle.com', category: 'sports', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Chain Reaction Cycles', domain: 'chainreactioncycles.com', category: 'sports', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'ProBikeKit', domain: 'probikekit.com', category: 'sports', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Alltricks', domain: 'alltricks.fr', category: 'sports', countries: ['FR', 'BE'] },
  { name: 'Go Sport', domain: 'go-sport.com', category: 'sports', countries: ['FR', 'BE'] },
  { name: 'Sport Direct', domain: 'sportsdirect.com', category: 'sports', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'JD Sports', domain: 'jdsports.co.uk', category: 'sports', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Foot Locker', domain: 'footlocker.com', category: 'sports', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Size?', domain: 'size.co.uk', category: 'sports', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  
  // Food & Delivery (15 sites)
  { name: 'Uber Eats', domain: 'ubereats.com', category: 'food', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Deliveroo', domain: 'deliveroo.co.uk', category: 'food', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Just Eat', domain: 'just-eat.co.uk', category: 'food', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Takeaway.com', domain: 'takeaway.com', category: 'food', countries: ['NL', 'BE', 'DE', 'AT', 'PL'] },
  { name: 'Lieferando', domain: 'lieferando.de', category: 'food', countries: ['DE', 'AT'] },
  { name: 'Foodpanda', domain: 'foodpanda.de', category: 'food', countries: ['DE', 'AT'] },
  { name: 'HelloFresh', domain: 'hellofresh.de', category: 'food', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Marley Spoon', domain: 'marleyspoon.de', category: 'food', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Gousto', domain: 'gousto.co.uk', category: 'food', countries: ['GB'] },
  { name: 'Blue Apron', domain: 'blueapron.com', category: 'food', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Domino\'s Pizza', domain: 'dominos.co.uk', category: 'food', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Pizza Hut', domain: 'pizzahut.co.uk', category: 'food', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'McDonald\'s', domain: 'mcdonalds.com', category: 'food', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Burger King', domain: 'burgerking.de', category: 'food', countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'KFC', domain: 'kfc.co.uk', category: 'food', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  
  // Travel (15 sites)
  { name: 'Booking.com', domain: 'booking.com', category: 'travel', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Expedia', domain: 'expedia.co.uk', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Kayak', domain: 'kayak.co.uk', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Skyscanner', domain: 'skyscanner.net', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Trivago', domain: 'trivago.co.uk', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Hotels.com', domain: 'hotels.com', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Agoda', domain: 'agoda.com', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Airbnb', domain: 'airbnb.co.uk', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Ryanair', domain: 'ryanair.com', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'EasyJet', domain: 'easyjet.com', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Lufthansa', domain: 'lufthansa.com', category: 'travel', countries: ['DE', 'AT', 'FR', 'ES', 'IT', 'NL', 'BE'] },
  { name: 'British Airways', domain: 'britishairways.com', category: 'travel', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Air France', domain: 'airfrance.fr', category: 'travel', countries: ['FR', 'BE', 'DE', 'ES', 'IT', 'NL', 'AT'] },
  { name: 'Iberia', domain: 'iberia.com', category: 'travel', countries: ['ES', 'PT', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Alitalia', domain: 'alitalia.com', category: 'travel', countries: ['IT', 'FR', 'DE', 'ES', 'NL', 'BE', 'AT'] },
  
  // Home & Garden (20 sites) - using 'fashion' category as fallback
  { name: 'IKEA', domain: 'ikea.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Wayfair', domain: 'wayfair.co.uk', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Made.com', domain: 'made.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'West Elm', domain: 'westelm.co.uk', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Anthropologie', domain: 'anthropologie.com', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'Home24', domain: 'home24.de', category: 'fashion', countries: ['DE', 'AT', 'NL', 'BE', 'PL'] },
  { name: 'Home & Garden', domain: 'homeandgarden.de', category: 'fashion', countries: ['DE', 'AT'] },
  { name: 'Maisons du Monde', domain: 'maisonsdumonde.com', category: 'fashion', countries: ['FR', 'BE', 'DE', 'ES', 'IT', 'NL', 'AT'] },
  { name: 'Conforama', domain: 'conforama.fr', category: 'fashion', countries: ['FR', 'BE'] },
  { name: 'But', domain: 'but.fr', category: 'fashion', countries: ['FR', 'BE'] },
  { name: 'Habitat', domain: 'habitat.fr', category: 'fashion', countries: ['FR', 'BE', 'GB'] },
  { name: 'La Redoute', domain: 'laredoute.fr', category: 'fashion', countries: ['FR', 'BE'] },
  { name: 'Casa', domain: 'casa.fr', category: 'fashion', countries: ['FR', 'BE'] },
  { name: 'Zara Home', domain: 'zarahome.com', category: 'fashion', countries: ['ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'AT'] },
  { name: 'H&M Home', domain: 'hm.com', category: 'fashion', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'Dunelm', domain: 'dunelm.com', category: 'fashion', countries: ['GB', 'IE'] },
  { name: 'Next Home', domain: 'next.co.uk', category: 'fashion', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'] },
  { name: 'John Lewis Home', domain: 'johnlewis.com', category: 'fashion', countries: ['GB', 'IE'] },
  { name: 'Argos Home', domain: 'argos.co.uk', category: 'fashion', countries: ['GB', 'IE'] },
  { name: 'Wayfair DE', domain: 'wayfair.de', category: 'fashion', countries: ['DE', 'AT', 'NL', 'BE'] },
  
  // General Retail (25 sites)
  { name: 'eBay', domain: 'ebay.co.uk', category: 'electronics', countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'] },
  { name: 'eBay DE', domain: 'ebay.de', category: 'electronics', countries: ['DE', 'AT'] },
  { name: 'eBay FR', domain: 'ebay.fr', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'eBay ES', domain: 'ebay.es', category: 'electronics', countries: ['ES', 'PT'] },
  { name: 'eBay IT', domain: 'ebay.it', category: 'electronics', countries: ['IT'] },
  { name: 'Aliexpress', domain: 'aliexpress.com', category: 'electronics', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Wish', domain: 'wish.com', category: 'electronics', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Temu', domain: 'temu.com', category: 'electronics', countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL', 'GB'] },
  { name: 'Cdiscount', domain: 'cdiscount.com', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'Rakuten', domain: 'rakuten.fr', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'Rue du Commerce', domain: 'rueducommerce.fr', category: 'electronics', countries: ['FR', 'BE'] },
  { name: 'La Fnac', domain: 'fnac.com', category: 'electronics', countries: ['FR', 'ES', 'PT', 'BE'] },
  { name: 'Carrefour', domain: 'carrefour.fr', category: 'food', countries: ['FR', 'BE', 'ES', 'IT'] },
  { name: 'Auchan', domain: 'auchan.fr', category: 'food', countries: ['FR', 'BE'] },
  { name: 'Leclerc', domain: 'e.leclerc', category: 'food', countries: ['FR', 'BE'] },
  { name: 'Monoprix', domain: 'monoprix.fr', category: 'food', countries: ['FR', 'BE'] },
  { name: 'Casino', domain: 'casino.fr', category: 'food', countries: ['FR', 'BE'] },
  { name: 'Intermarché', domain: 'intermarche.com', category: 'food', countries: ['FR', 'BE'] },
  { name: 'Tesco', domain: 'tesco.com', category: 'food', countries: ['GB', 'IE'] },
  { name: 'Sainsbury\'s', domain: 'sainsburys.co.uk', category: 'food', countries: ['GB', 'IE'] },
  { name: 'Asda', domain: 'asda.com', category: 'food', countries: ['GB', 'IE'] },
  { name: 'Morrisons', domain: 'morrisons.com', category: 'food', countries: ['GB', 'IE'] },
  { name: 'Waitrose', domain: 'waitrose.com', category: 'food', countries: ['GB', 'IE'] },
  { name: 'Ocado', domain: 'ocado.com', category: 'food', countries: ['GB', 'IE'] },
  { name: 'Coop', domain: 'coop.ch', category: 'food', countries: ['CH', 'DE', 'AT'] },
];

async function main() {
  console.log('🌱 Seeding merchants and scraping configs...');

  // Get categories
  const categories = await prisma.category.findMany();
  const categoryMap = new Map(categories.map(c => [c.slug, c]));

  let merchantsCreated = 0;
  let configsCreated = 0;

  for (const merchantData of MERCHANTS_DATA) {
    const category = categoryMap.get(merchantData.category);
    if (!category) {
      console.warn(`Category ${merchantData.category} not found, skipping ${merchantData.name}`);
      continue;
    }

    // Create or update merchant
    // Generate a unique slug
    let baseSlug = merchantData.domain.replace(/\.(com|co\.uk|de|fr|es|it|nl|be|at|pl|ch)$/, '');
    let slug = baseSlug;
    let slugCounter = 1;
    
    // Check if slug exists and make it unique
    while (await prisma.merchant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${slugCounter}`;
      slugCounter++;
    }
    
    const merchant = await prisma.merchant.upsert({
      where: { domain: merchantData.domain },
      update: {
        isActive: true,
        countries: merchantData.countries,
        slug: slug, // Update slug if needed
      },
      create: {
        name: merchantData.name,
        slug: slug,
        domain: merchantData.domain,
        logo: `https://logo.clearbit.com/${merchantData.domain}`,
        categoryId: category.id,
        countries: merchantData.countries,
        isActive: true,
        hasAffiliateProgram: Math.random() > 0.3, // 70% have affiliate programs
      },
    });

    merchantsCreated++;

    // Link merchant to affiliate network if they have a program
    if (merchant.hasAffiliateProgram) {
      // Check if this is an Amazon merchant
      const isAmazon = merchantData.domain.startsWith('amazon.');
      
      if (isAmazon) {
        // Link to Amazon Associates network
        const amazonNetwork = await prisma.affiliateNetwork.findUnique({
          where: { name: 'Amazon Associates' },
        });

        if (amazonNetwork) {
          const existingLink = await prisma.merchantNetwork.findUnique({
            where: {
              merchantId_networkId: {
                merchantId: merchant.id,
                networkId: amazonNetwork.id,
              },
            },
          });

          if (!existingLink) {
            await prisma.merchantNetwork.create({
              data: {
                merchantId: merchant.id,
                networkId: amazonNetwork.id,
                programId: merchantData.domain, // e.g., "amazon.fr"
                isActive: true,
                isPrimary: true,
                commissionRate: 1.0, // Amazon typically 1-3% depending on category
                cookieDuration: 24, // Amazon cookie duration
              },
            });
          }
        }
      } else {
        // Get AWIN network (most common in Europe for other merchants)
        const awinNetwork = await prisma.affiliateNetwork.findUnique({
          where: { name: 'AWIN' },
        });

        if (awinNetwork) {
          const existingLink = await prisma.merchantNetwork.findUnique({
            where: {
              merchantId_networkId: {
                merchantId: merchant.id,
                networkId: awinNetwork.id,
              },
            },
          });

          if (!existingLink) {
            await prisma.merchantNetwork.create({
              data: {
                merchantId: merchant.id,
                networkId: awinNetwork.id,
                programId: `MERCHANT_${merchant.slug.toUpperCase()}`,
                isActive: true,
                isPrimary: true,
                commissionRate: Math.random() * 10 + 5, // 5-15% commission
                cookieDuration: 30,
              },
            });
          }
        }
      }
    }

    // Create scraping config for website
    const existingWebsiteConfig = await prisma.scrapingConfig.findFirst({
      where: {
        merchantId: merchant.id,
        type: ScraperType.BRAND_WEBSITE,
      },
    });

    if (existingWebsiteConfig) {
      await prisma.scrapingConfig.update({
        where: { id: existingWebsiteConfig.id },
        data: {
          isActive: true,
          schedule: '* * * * *',
          priority: 5,
        },
      });
    } else {
      await prisma.scrapingConfig.create({
        data: {
          name: `${merchant.name} Website`,
          type: ScraperType.BRAND_WEBSITE,
          url: `https://${merchantData.domain}`,
          merchantId: merchant.id,
          schedule: '* * * * *',
          priority: 5,
          isActive: true,
          minDelayMs: 1000,
          maxDelayMs: 5000,
          maxRequestsPerHour: 60,
        },
      });
    }

    configsCreated++;

    // Create coupon site scraping config (if applicable)
    if (Math.random() > 0.7) { // 30% chance
      const existingCouponConfig = await prisma.scrapingConfig.findFirst({
        where: {
          merchantId: merchant.id,
          type: ScraperType.COUPON_SITE,
        },
      });

      if (existingCouponConfig) {
        await prisma.scrapingConfig.update({
          where: { id: existingCouponConfig.id },
          data: { isActive: true },
        });
      } else {
        await prisma.scrapingConfig.create({
          data: {
            name: `${merchant.name} Coupon Sites`,
            type: ScraperType.COUPON_SITE,
            merchantId: merchant.id,
            schedule: '*/5 * * * *',
            priority: 3,
            isActive: true,
            minDelayMs: 2000,
            maxDelayMs: 10000,
            maxRequestsPerHour: 30,
          },
        });
      }
      configsCreated++;
    }
  }

  // Add coupon sites scraping configs (European coupon aggregators)
  const couponSites = [
    // France
    { name: 'RetailMeNot FR', url: 'https://www.retailmenot.fr/', priority: 10 },
    { name: 'Groupon FR', url: 'https://www.groupon.fr/coupons', priority: 9 },
    { name: 'Code Promo FR', url: 'https://www.codepromo.fr/', priority: 9 },
    { name: 'Bon de Réduction', url: 'https://www.bons-de-reduction.com/', priority: 8 },
    { name: 'Poulpeo', url: 'https://www.poulpeo.com/', priority: 8 },
    { name: 'Code Réduction', url: 'https://www.code-reduction.com/', priority: 7 },
    { name: 'Code Promo Shop', url: 'https://www.codepromoshop.com/', priority: 7 },
    { name: 'Promo Code', url: 'https://www.promo-code.fr/', priority: 7 },
    { name: 'Code Promo Gratuit', url: 'https://www.codepromogratuit.com/', priority: 6 },
    
    // UK
    { name: 'VoucherCodes UK', url: 'https://www.vouchercodes.co.uk/', priority: 10 },
    { name: 'MyVoucherCodes', url: 'https://www.myvouchercodes.co.uk/', priority: 9 },
    { name: 'HotUKDeals', url: 'https://www.hotukdeals.com/vouchers', priority: 10 },
    { name: 'Groupon UK', url: 'https://www.groupon.co.uk/coupons', priority: 9 },
    { name: 'VoucherCloud', url: 'https://www.vouchercloud.com/', priority: 8 },
    { name: 'NetVoucherCodes', url: 'https://www.netvouchercodes.co.uk/', priority: 8 },
    { name: 'Voucher Box UK', url: 'https://www.voucherbox.co.uk/', priority: 7 },
    { name: 'TopCashback Codes', url: 'https://www.topcashback.co.uk/voucher-codes/', priority: 9 },
    { name: 'Quidco Vouchers', url: 'https://www.quidco.com/voucher-codes/', priority: 8 },
    
    // Germany
    { name: 'Gutschein.de', url: 'https://www.gutschein.de/', priority: 10 },
    { name: 'Groupon DE', url: 'https://www.groupon.de/coupons', priority: 9 },
    { name: 'Gutscheinpony', url: 'https://www.gutscheinpony.de/', priority: 8 },
    { name: 'Gutscheinsammler', url: 'https://www.gutscheinsammler.de/', priority: 8 },
    { name: 'Rabattcode', url: 'https://www.rabattcode.de/', priority: 7 },
    { name: 'Sparwelt', url: 'https://www.sparwelt.de/', priority: 7 },
    
    // Spain
    { name: 'Cupon.es', url: 'https://www.cupon.es/', priority: 9 },
    { name: 'Groupon ES', url: 'https://www.groupon.es/coupons', priority: 8 },
    { name: 'Descuentos', url: 'https://www.descuentos.com/', priority: 8 },
    { name: 'Cupones', url: 'https://www.cupones.com/', priority: 7 },
    
    // Italy
    { name: 'Groupon IT', url: 'https://www.groupon.it/coupons', priority: 8 },
    { name: 'Sconti', url: 'https://www.sconti.it/', priority: 8 },
    { name: 'Codice Sconto', url: 'https://www.codicesconto.it/', priority: 7 },
    
    // Netherlands
    { name: 'Groupon NL', url: 'https://www.groupon.nl/coupons', priority: 8 },
    { name: 'Vouchers NL', url: 'https://www.vouchers.nl/', priority: 7 },
    { name: 'Kortingscode', url: 'https://www.kortingscode.nl/', priority: 8 },
    
    // Belgium
    { name: 'Groupon BE', url: 'https://www.groupon.be/coupons', priority: 7 },
    
    // Poland
    { name: 'Groupon PL', url: 'https://www.groupon.pl/coupons', priority: 8 },
    { name: 'Kody Rabatowe', url: 'https://www.kodyrabatowe.pl/', priority: 8 },
    
    // Global
    { name: 'RetailMeNot', url: 'https://www.retailmenot.com/', priority: 10 },
    { name: 'Honey', url: 'https://www.joinhoney.com/', priority: 9 },
    { name: 'CouponFollow', url: 'https://couponfollow.com/', priority: 8 },
  ];

  for (const site of couponSites) {
    const existing = await prisma.scrapingConfig.findFirst({
      where: {
        name: site.name,
        type: ScraperType.COUPON_SITE,
      },
    });

    if (existing) {
      await prisma.scrapingConfig.update({
        where: { id: existing.id },
        data: {
          isActive: true,
          schedule: '*/5 * * * *',
          priority: site.priority,
        },
      });
    } else {
      await prisma.scrapingConfig.create({
        data: {
          name: site.name,
          type: ScraperType.COUPON_SITE,
          url: site.url,
          schedule: '*/5 * * * *',
          priority: site.priority,
          isActive: true,
          minDelayMs: 2000,
          maxDelayMs: 10000,
          maxRequestsPerHour: 30,
        },
      });
    }
    configsCreated++;
  }

  // Add YouTube and TikTok scraping configs (generic searches)
  const youtubeConfigs = [
    { name: 'YouTube Promo Codes Search', type: ScraperType.YOUTUBE_SEARCH, query: 'promo code discount coupon' },
    { name: 'YouTube Fashion Codes', type: ScraperType.YOUTUBE_SEARCH, query: 'fashion promo code discount' },
    { name: 'YouTube Tech Deals', type: ScraperType.YOUTUBE_SEARCH, query: 'tech discount code deal' },
  ];

  for (const config of youtubeConfigs) {
    const existing = await prisma.scrapingConfig.findFirst({
      where: {
        name: config.name,
        type: config.type,
      },
    });

    if (existing) {
      await prisma.scrapingConfig.update({
        where: { id: existing.id },
        data: {
          isActive: true,
          schedule: '*/2 * * * *',
        },
      });
    } else {
      await prisma.scrapingConfig.create({
        data: {
          name: config.name,
          type: config.type,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(config.query)}`,
          schedule: '*/2 * * * *',
          priority: 7,
          isActive: true,
          minDelayMs: 2000,
          maxDelayMs: 8000,
          maxRequestsPerHour: 30,
        },
      });
    }
    configsCreated++;
  }

  const tiktokConfigs = [
    { name: 'TikTok Promo Codes Hashtag', type: ScraperType.TIKTOK_HASHTAG, hashtag: 'promocode' },
    { name: 'TikTok Discount Hashtag', type: ScraperType.TIKTOK_HASHTAG, hashtag: 'discountcode' },
    { name: 'TikTok Deals Hashtag', type: ScraperType.TIKTOK_HASHTAG, hashtag: 'deals' },
  ];

  for (const config of tiktokConfigs) {
    const existing = await prisma.scrapingConfig.findFirst({
      where: {
        name: config.name,
        type: config.type,
      },
    });

    if (existing) {
      await prisma.scrapingConfig.update({
        where: { id: existing.id },
        data: {
          isActive: true,
          schedule: '*/3 * * * *',
        },
      });
    } else {
      await prisma.scrapingConfig.create({
        data: {
          name: config.name,
          type: config.type,
          url: `https://www.tiktok.com/tag/${config.hashtag}`,
          schedule: '*/3 * * * *',
          priority: 6,
          isActive: true,
          minDelayMs: 3000,
          maxDelayMs: 10000,
          maxRequestsPerHour: 20,
        },
      });
    }
    configsCreated++;
  }

  console.log('');
  console.log('✅ Scraping seed completed!');
  console.log(`   Merchants: ${merchantsCreated}`);
  console.log(`   Scraping Configs: ${configsCreated}`);
  console.log('');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

