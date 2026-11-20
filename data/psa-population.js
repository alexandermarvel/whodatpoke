'use strict';
// Selected published PSA CardFacts and Cert Verification observations.
// Each count describes the exact English printing and the exact label grade.
(() => {
  const checked = '2026-11-18';
  const standardHolo = 'holo|||standard|';
  const unlimited = 'holo|unlimited||standard|';
  const firstEdition = 'holo|shadowless||standard|1st-edition';
  const shadowless = 'holo|shadowless||standard|';
  const cardFacts = (path, grades) => ({
    checked, grades, sources:[{url:'https://www.psacard.com/cardfacts/non-sports-cards/1999-nintendo-pokemon-game/' + path}]
  });
  const certs = evidence => ({
    checked,
    grades:Object.fromEntries(evidence.map(([grade,count]) => [grade,count])),
    sources:evidence.map(([grade,,cert]) => ({grade,url:`https://www.psacard.com/cert/${cert}/psa`}))
  });
  window.PSA_POPULATION = {records:{
    'en:base1-1':{
      [unlimited]:cardFacts('alakazam-holo-1/605244',{'10':457,'9':3698,'8':5226,'7':3825,'6':3307,'5':2553,'4':1039,'3':363,'2':160,'1.5':4,'1':235,auth:4}),
      [firstEdition]:cardFacts('alakazam-holo-1st-edition-1/605243',{'10':93,'9':524,'8':454,'7':356,'6':418,'5':421,'4':237,'3':110,'2':51,'1.5':4,'1':45,auth:7})
    },
    'en:base1-2':{
      [firstEdition]:cardFacts('blastoise-holo-1st-edition-2/605247',{'10':101,'9':719,'8':659,'7':542,'6':608,'5':629,'4':418,'3':238,'2':133,'1.5':7,'1':112,auth:14})
    },
    'en:base1-4':{
      [unlimited]:cardFacts('charizard-holo-4/605252',{'10':488,'9':8460,'8':16517,'5':17641,'4':11329,'3':6147,'2':3902,'1.5':144,'1':4652,auth:90}),
      [firstEdition]:cardFacts('charizard-holo-1st-edition-4/605253',{'10':123,'9':727,'8':722,'7':618,'6':867,'5':806,'4':651,'3':468,'2':254,'1.5':55,'1':221,auth:47}),
      [shadowless]:cardFacts('charizard-holo-shadowless-4/605254',{'10':58,'9':846,'8':1518,'7':1768,'6':2460,'5':2511,'4':2290,'3':1392,'2':897,'1.5':49,'1':1047,auth:40})
    },
    'en:base1-15':{
      [unlimited]:cardFacts('venusaur-holo-15/605283',{'10':583,'9':5792,'8':9392,'7':8582,'6':8338,'5':7565,'4':3980,'3':1717,'2':952,'1.5':33,'1':988,auth:15}),
      [firstEdition]:cardFacts('venusaur-holo-1st-edition-15/605284',{'10':145,'9':726,'8':626,'7':499,'6':550,'5':536,'4':358,'3':205,'2':113,'1.5':2,'1':90,auth:13})
    },
    'en:swsh3.5-74':{
      [standardHolo]:certs([['10',20990,'66070569'],['9',7539,'62993591']])
    },
    'en:swsh3.5-79':{
      [standardHolo]:certs([['10',18511,'64077701'],['9',8084,'162317010']])
    },
    'en:swsh4.5sv-SV107':{
      [standardHolo]:certs([['10',36901,'68132027'],['9',9602,'142332314']])
    },
    'en:swsh7-215':{
      [standardHolo]:certs([['10',22064,'142785875'],['9',6708,'82390384']])
    }
  }};
})();
