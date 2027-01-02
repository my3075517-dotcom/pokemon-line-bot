// Pokémon GO 報怪解析核心邏輯
// 由公開解析器 bao-guai-jie-xi-qi-2.html 抽出（資料表 + parseAll/formatSpawn/geo/時區），
// 介面（DOM）部分已移除。解析器改版後請重新抽出同步，勿手改此檔的資料表。
"use strict";
var SPECIES_DATA="Bulbasaur|妙蛙種子|ld;Ivysaur|妙蛙草|ld;Venusaur|妙蛙花|ld;Charmander|小火龍|j;Charmeleon|火恐龍|j;Charizard|噴火龍|jc;Squirtle|傑尼龜|k;Wartortle|卡咪龜|k;Blastoise|水箭龜|k;Caterpie|綠毛蟲|g;Metapod|鐵甲蛹|g;Butterfree|巴大蝶|gc;Weedle|獨角蟲|gd;Kakuna|鐵殼蛹|gd;Beedrill|大針蜂|gd;Pidgey|波波|ac;Pidgeotto|比比鳥|ac;Pidgeot|大比鳥|ac;Rattata|小拉達|a;Raticate|拉達|a;Spearow|烈雀|ac;Fearow|大嘴雀|ac;Ekans|阿柏蛇|d;Arbok|阿柏怪|d;Pikachu|皮卡丘|m;Raichu|雷丘|m;Sandshrew|穿山鼠|e;Sandslash|穿山王|e;Nidoran♀|尼多蘭|d;Nidorina|尼多娜|d;Nidoqueen|尼多后|de;Nidoran♂|尼多朗|d;Nidorino|尼多力諾|d;Nidoking|尼多王|de;Clefairy|皮皮|r;Clefable|皮可西|r;Vulpix|六尾|j;Ninetales|九尾|j;Jigglypuff|胖丁|ar;Wigglytuff|胖可丁|ar;Zubat|超音蝠|dc;Golbat|大嘴蝠|dc;Oddish|走路草|ld;Gloom|臭臭花|ld;Vileplume|霸王花|ld;Paras|派拉斯|gl;Parasect|派拉斯特|gl;Venonat|毛球|gd;Venomoth|摩魯蛾|gd;Diglett|地鼠|e;Dugtrio|三地鼠|e;Meowth|喵喵|a;Persian|貓老大|a;Psyduck|可達鴨|k;Golduck|哥達鴨|k;Mankey|猴怪|b;Primeape|火爆猴|b;Growlithe|卡蒂狗|j;Arcanine|風速狗|j;Poliwag|蚊香蝌蚪|k;Poliwhirl|蚊香君|k;Poliwrath|蚊香泳士|kb;Abra|凱西|n;Kadabra|勇基拉|n;Alakazam|胡地|n;Machop|腕力|b;Machoke|豪力|b;Machamp|怪力|b;Bellsprout|喇叭芽|ld;Weepinbell|口呆花|ld;Victreebel|大食花|ld;Tentacool|瑪瑙水母|kd;Tentacruel|毒刺水母|kd;Geodude|小拳石|fe;Graveler|隆隆石|fe;Golem|隆隆岩|fe;Ponyta|小火馬|j;Rapidash|烈焰馬|j;Slowpoke|呆呆獸|kn;Slowbro|呆殼獸|kn;Magnemite|小磁怪|mi;Magneton|三合一磁怪|mi;Farfetch’d|大蔥鴨|ac;Doduo|嘟嘟|ac;Dodrio|嘟嘟利|ac;Seel|小海獅|k;Dewgong|白海獅|ko;Grimer|臭泥|d;Muk|臭臭泥|d;Shellder|大舌貝|k;Cloyster|刺甲貝|ko;Gastly|鬼斯|hd;Haunter|鬼斯通|hd;Gengar|耿鬼|hd;Onix|大岩蛇|fe;Drowzee|催眠貘|n;Hypno|引夢貘人|n;Krabby|大鉗蟹|k;Kingler|巨鉗蟹|k;Voltorb|霹靂電球|m;Electrode|頑皮雷彈|m;Exeggcute|蛋蛋|ln;Exeggutor|椰蛋樹|ln;Cubone|卡拉卡拉|e;Marowak|嘎啦嘎啦|e;Hitmonlee|飛腿郎|b;Hitmonchan|快拳郎|b;Lickitung|大舌頭|a;Koffing|瓦斯彈|d;Weezing|雙彈瓦斯|d;Rhyhorn|獨角犀牛|ef;Rhydon|鑽角犀獸|ef;Chansey|吉利蛋|a;Tangela|蔓藤怪|l;Kangaskhan|袋獸|a;Horsea|墨海馬|k;Seadra|海刺龍|k;Goldeen|角金魚|k;Seaking|金魚王|k;Staryu|海星星|k;Starmie|寶石海星|kn;Mr. Mime|魔牆人偶|nr;Scyther|飛天螳螂|gc;Jynx|迷唇姐|on;Electabuzz|電擊獸|m;Magmar|鴨嘴火獸|j;Pinsir|凱羅斯|g;Tauros|肯泰羅|a;Magikarp|鯉魚王|k;Gyarados|暴鯉龍|kc;Lapras|拉普拉斯|ko;Ditto|百變怪|a;Eevee|伊布|a;Vaporeon|水伊布|k;Jolteon|雷伊布|m;Flareon|火伊布|j;Porygon|多邊獸|a;Omanyte|菊石獸|fk;Omastar|多刺菊石獸|fk;Kabuto|化石盔|fk;Kabutops|鐮刀盔|fk;Aerodactyl|化石翼龍|fc;Snorlax|卡比獸|a;Articuno|急凍鳥|oc;Zapdos|閃電鳥|mc;Moltres|火焰鳥|jc;Dratini|迷你龍|p;Dragonair|哈克龍|p;Dragonite|快龍|pc;Mewtwo|超夢|n;Mew|夢幻|n;Chikorita|菊草葉|l;Bayleef|月桂葉|l;Meganium|大竺葵|l;Cyndaquil|火球鼠|j;Quilava|火岩鼠|j;Typhlosion|火爆獸|j;Totodile|小鋸鱷|k;Croconaw|藍鱷|k;Feraligatr|大力鱷|k;Sentret|尾立|a;Furret|大尾立|a;Hoothoot|咕咕|ac;Noctowl|貓頭夜鷹|ac;Ledyba|芭瓢蟲|gc;Ledian|安瓢蟲|gc;Spinarak|圓絲蛛|gd;Ariados|阿利多斯|gd;Crobat|叉字蝠|dc;Chinchou|燈籠魚|km;Lanturn|電燈怪|km;Pichu|皮丘|m;Cleffa|皮寶寶|r;Igglybuff|寶寶丁|ar;Togepi|波克比|r;Togetic|波克基古|rc;Natu|天然雀|nc;Xatu|天然鳥|nc;Mareep|咩利羊|m;Flaaffy|茸茸羊|m;Ampharos|電龍|m;Bellossom|美麗花|l;Marill|瑪力露|kr;Azumarill|瑪力露麗|kr;Sudowoodo|樹才怪|f;Politoed|蚊香蛙皇|k;Hoppip|毽子草|lc;Skiploom|毽子花|lc;Jumpluff|毽子棉|lc;Aipom|長尾怪手|a;Sunkern|向日種子|l;Sunflora|向日花怪|l;Yanma|蜻蜻蜓|gc;Wooper|烏波|ke;Quagsire|沼王|ke;Espeon|太陽伊布|n;Umbreon|月亮伊布|q;Murkrow|黑暗鴉|qc;Slowking|呆呆王|kn;Misdreavus|夢妖|h;Unown|未知圖騰|n;Wobbuffet|果然翁|n;Girafarig|麒麟奇|an;Pineco|榛果球|g;Forretress|佛烈托斯|gi;Dunsparce|土龍弟弟|a;Gligar|天蠍|ec;Steelix|大鋼蛇|ie;Snubbull|布魯|r;Granbull|布魯皇|r;Qwilfish|千針魚|kd;Scizor|巨鉗螳螂|gi;Shuckle|壺壺|gf;Heracross|赫拉克羅斯|gb;Sneasel|狃拉|qo;Teddiursa|熊寶寶|a;Ursaring|圈圈熊|a;Slugma|熔岩蟲|j;Magcargo|熔岩蝸牛|jf;Swinub|小山豬|oe;Piloswine|長毛豬|oe;Corsola|太陽珊瑚|kf;Remoraid|鐵炮魚|k;Octillery|章魚桶|k;Delibird|信使鳥|oc;Mantine|巨翅飛魚|kc;Skarmory|盔甲鳥|ic;Houndour|戴魯比|qj;Houndoom|黑魯加|qj;Kingdra|刺龍王|kp;Phanpy|小小象|e;Donphan|頓甲|e;Porygon2|多邊獸Ⅱ|a;Stantler|驚角鹿|a;Smeargle|圖圖犬|a;Tyrogue|無畏小子|b;Hitmontop|戰舞郎|b;Smoochum|迷唇娃|on;Elekid|電擊怪|m;Magby|鴨嘴寶寶|j;Miltank|大奶罐|a;Blissey|幸福蛋|a;Raikou|雷公|m;Entei|炎帝|j;Suicune|水君|k;Larvitar|幼基拉斯|fe;Pupitar|沙基拉斯|fe;Tyranitar|班基拉斯|fq;Lugia|洛奇亞|nc;Ho-Oh|鳳王|jc;Celebi|時拉比|nl;Treecko|木守宮|l;Grovyle|森林蜥蜴|l;Sceptile|蜥蜴王|l;Torchic|火稚雞|j;Combusken|力壯雞|jb;Blaziken|火焰雞|jb;Mudkip|水躍魚|k;Marshtomp|沼躍魚|ke;Swampert|巨沼怪|ke;Poochyena|土狼犬|q;Mightyena|大狼犬|q;Zigzagoon|蛇紋熊|a;Linoone|直衝熊|a;Wurmple|刺尾蟲|g;Silcoon|甲殼繭|g;Beautifly|狩獵鳳蝶|gc;Cascoon|盾甲繭|g;Dustox|毒粉蛾|gd;Lotad|蓮葉童子|kl;Lombre|蓮帽小童|kl;Ludicolo|樂天河童|kl;Seedot|橡實果|l;Nuzleaf|長鼻葉|lq;Shiftry|狡猾天狗|lq;Taillow|傲骨燕|ac;Swellow|大王燕|ac;Wingull|長翅鷗|kc;Pelipper|大嘴鷗|kc;Ralts|拉魯拉絲|nr;Kirlia|奇魯莉安|nr;Gardevoir|沙奈朵|nr;Surskit|溜溜糖球|gk;Masquerain|雨翅蛾|gc;Shroomish|蘑蘑菇|l;Breloom|斗笠菇|lb;Slakoth|懶人獺|a;Vigoroth|過動猿|a;Slaking|請假王|a;Nincada|土居忍士|ge;Ninjask|鐵面忍者|gc;Shedinja|脫殼忍者|gh;Whismur|咕妞妞|a;Loudred|吼爆彈|a;Exploud|爆音怪|a;Makuhita|幕下力士|b;Hariyama|鐵掌力士|b;Azurill|露力麗|ar;Nosepass|朝北鼻|f;Skitty|向尾喵|a;Delcatty|優雅貓|a;Sableye|勾魂眼|qh;Mawile|大嘴娃|ir;Aron|可可多拉|if;Lairon|可多拉|if;Aggron|波士可多拉|if;Meditite|瑪沙那|bn;Medicham|恰雷姆|bn;Electrike|落雷獸|m;Manectric|雷電獸|m;Plusle|正電拍拍|m;Minun|負電拍拍|m;Volbeat|電螢蟲|g;Illumise|甜甜螢|g;Roselia|毒薔薇|ld;Gulpin|溶食獸|d;Swalot|吞食獸|d;Carvanha|利牙魚|kq;Sharpedo|巨牙鯊|kq;Wailmer|吼吼鯨|k;Wailord|吼鯨王|k;Numel|呆火駝|je;Camerupt|噴火駝|je;Torkoal|煤炭龜|j;Spoink|跳跳豬|n;Grumpig|噗噗豬|n;Spinda|晃晃斑|a;Trapinch|大顎蟻|e;Vibrava|超音波幼蟲|ep;Flygon|沙漠蜻蜓|ep;Cacnea|刺球仙人掌|l;Cacturne|夢歌仙人掌|lq;Swablu|青綿鳥|ac;Altaria|七夕青鳥|pc;Zangoose|貓鼬斬|a;Seviper|飯匙蛇|d;Lunatone|月石|fn;Solrock|太陽岩|fn;Barboach|泥泥鰍|ke;Whiscash|鯰魚王|ke;Corphish|龍蝦小兵|k;Crawdaunt|鐵螯龍蝦|kq;Baltoy|天秤偶|en;Claydol|念力土偶|en;Lileep|觸手百合|fl;Cradily|搖籃百合|fl;Anorith|太古羽蟲|fg;Armaldo|太古盔甲|fg;Feebas|醜醜魚|k;Milotic|美納斯|k;Castform|飄浮泡泡|a;Kecleon|變隱龍|a;Shuppet|怨影娃娃|h;Banette|詛咒娃娃|h;Duskull|夜巡靈|h;Dusclops|彷徨夜靈|h;Tropius|熱帶龍|lc;Chimecho|風鈴鈴|n;Absol|阿勃梭魯|q;Wynaut|小果然|n;Snorunt|雪童子|o;Glalie|冰鬼護|o;Spheal|海豹球|ok;Sealeo|海魔獅|ok;Walrein|帝牙海獅|ok;Clamperl|珍珠貝|k;Huntail|獵斑魚|k;Gorebyss|櫻花魚|k;Relicanth|古空棘魚|kf;Luvdisc|愛心魚|k;Bagon|寶貝龍|p;Shelgon|甲殼龍|p;Salamence|暴飛龍|pc;Beldum|鐵啞鈴|in;Metang|金屬怪|in;Metagross|巨金怪|in;Regirock|雷吉洛克|f;Regice|雷吉艾斯|o;Registeel|雷吉斯奇魯|i;Latias|拉帝亞斯|pn;Latios|拉帝歐斯|pn;Kyogre|蓋歐卡|k;Groudon|固拉多|e;Rayquaza|烈空坐|pc;Jirachi|基拉祈|in;Deoxys|代歐奇希斯|n;Turtwig|草苗龜|l;Grotle|樹林龜|l;Torterra|土台龜|le;Chimchar|小火焰猴|j;Monferno|猛火猴|jb;Infernape|烈焰猴|jb;Piplup|波加曼|k;Prinplup|波皇子|k;Empoleon|帝王拿波|ki;Starly|姆克兒|ac;Staravia|姆克鳥|ac;Staraptor|姆克鷹|ac;Bidoof|大牙狸|a;Bibarel|大尾狸|ak;Kricketot|圓法師|g;Kricketune|音箱蟀|g;Shinx|小貓怪|m;Luxio|勒克貓|m;Luxray|倫琴貓|m;Budew|含羞苞|ld;Roserade|羅絲雷朵|ld;Cranidos|頭蓋龍|f;Rampardos|戰槌龍|f;Shieldon|盾甲龍|fi;Bastiodon|護城龍|fi;Burmy|結草兒|g;Wormadam|結草貴婦|gl;Mothim|紳士蛾|gc;Combee|三蜜蜂|gc;Vespiquen|蜂女王|gc;Pachirisu|帕奇利茲|m;Buizel|泳圈鼬|k;Floatzel|浮潛鼬|k;Cherubi|櫻花寶|l;Cherrim|櫻花兒|l;Shellos|無殼海兔|k;Gastrodon|海兔獸|ke;Ambipom|雙尾怪手|a;Drifloon|飄飄球|hc;Drifblim|隨風球|hc;Buneary|捲捲耳|a;Lopunny|長耳兔|a;Mismagius|夢妖魔|h;Honchkrow|烏鴉頭頭|qc;Glameow|魅力喵|a;Purugly|東施喵|a;Chingling|鈴鐺響|n;Stunky|臭鼬噗|dq;Skuntank|坦克臭鼬|dq;Bronzor|銅鏡怪|in;Bronzong|青銅鐘|in;Bonsly|盆才怪|f;Mime Jr.|魔尼尼|nr;Happiny|小福蛋|a;Chatot|聒噪鳥|ac;Spiritomb|花岩怪|hq;Gible|圓陸鯊|pe;Gabite|尖牙陸鯊|pe;Garchomp|烈咬陸鯊|pe;Munchlax|小卡比獸|a;Riolu|利歐路|b;Lucario|路卡利歐|bi;Hippopotas|沙河馬|e;Hippowdon|河馬獸|e;Skorupi|鉗尾蠍|dg;Drapion|龍王蠍|dq;Croagunk|不良蛙|db;Toxicroak|毒骷蛙|db;Carnivine|尖牙籠|l;Finneon|螢光魚|k;Lumineon|霓虹魚|k;Mantyke|小球飛魚|kc;Snover|雪笠怪|lo;Abomasnow|暴雪王|lo;Weavile|瑪狃拉|qo;Magnezone|自爆磁怪|mi;Lickilicky|大舌舔|a;Rhyperior|超甲狂犀|ef;Tangrowth|巨蔓藤|l;Electivire|電擊魔獸|m;Magmortar|鴨嘴炎獸|j;Togekiss|波克基斯|rc;Yanmega|遠古巨蜓|gc;Leafeon|葉伊布|l;Glaceon|冰伊布|o;Gliscor|天蠍王|ec;Mamoswine|象牙豬|oe;Porygon-Z|多邊獸Ｚ|a;Gallade|艾路雷朵|nb;Probopass|大朝北鼻|fi;Dusknoir|黑夜魔靈|h;Froslass|雪妖女|oh;Rotom|洛托姆|mh;Uxie|由克希|n;Mesprit|艾姆利多|n;Azelf|亞克諾姆|n;Dialga|帝牙盧卡|ip;Palkia|帕路奇亞|kp;Heatran|席多藍恩|ji;Regigigas|雷吉奇卡斯|a;Giratina|騎拉帝納|hp;Cresselia|克雷色利亞|n;Phione|霏歐納|k;Manaphy|瑪納霏|k;Darkrai|達克萊伊|q;Shaymin|謝米|l;Arceus|阿爾宙斯|a;Victini|比克提尼|nj;Snivy|藤藤蛇|l;Servine|青藤蛇|l;Serperior|君主蛇|l;Tepig|暖暖豬|j;Pignite|炒炒豬|jb;Emboar|炎武王|jb;Oshawott|水水獺|k;Dewott|雙刃丸|k;Samurott|大劍鬼|k;Patrat|探探鼠|a;Watchog|步哨鼠|a;Lillipup|小約克|a;Herdier|哈約克|a;Stoutland|長毛狗|a;Purrloin|扒手貓|q;Liepard|酷豹|q;Pansage|花椰猴|l;Simisage|花椰猿|l;Pansear|爆香猴|j;Simisear|爆香猿|j;Panpour|冷水猴|k;Simipour|冷水猿|k;Munna|食夢夢|n;Musharna|夢夢蝕|n;Pidove|豆豆鴿|ac;Tranquill|咕咕鴿|ac;Unfezant|高傲雉雞|ac;Blitzle|斑斑馬|m;Zebstrika|雷電斑馬|m;Roggenrola|石丸子|f;Boldore|地幔岩|f;Gigalith|龐岩怪|f;Woobat|滾滾蝙蝠|nc;Swoobat|心蝙蝠|nc;Drilbur|螺釘地鼠|e;Excadrill|龍頭地鼠|ei;Audino|差不多娃娃|a;Timburr|搬運小匠|b;Gurdurr|鐵骨土人|b;Conkeldurr|修建老匠|b;Tympole|圓蝌蚪|k;Palpitoad|藍蟾蜍|ke;Seismitoad|蟾蜍王|ke;Throh|投摔鬼|b;Sawk|打擊鬼|b;Sewaddle|蟲寶包|gl;Swadloon|寶包繭|gl;Leavanny|保母蟲|gl;Venipede|百足蜈蚣|gd;Whirlipede|車輪毬|gd;Scolipede|蜈蚣王|gd;Cottonee|木棉球|lr;Whimsicott|風妖精|lr;Petilil|百合根娃娃|l;Lilligant|裙兒小姐|l;Basculin|野蠻鱸魚|k;Sandile|黑眼鱷|eq;Krokorok|混混鱷|eq;Krookodile|流氓鱷|eq;Darumaka|火紅不倒翁|j;Darmanitan|達摩狒狒|j;Maractus|沙鈴仙人掌|l;Dwebble|石居蟹|gf;Crustle|岩殿居蟹|gf;Scraggy|滑滑小子|qb;Scrafty|頭巾混混|qb;Sigilyph|象徵鳥|nc;Yamask|哭哭面具|h;Cofagrigus|死神棺|h;Tirtouga|原蓋海龜|kf;Carracosta|肋骨海龜|kf;Archen|始祖小鳥|fc;Archeops|始祖大鳥|fc;Trubbish|破破袋|d;Garbodor|灰塵山|d;Zorua|索羅亞|q;Zoroark|索羅亞克|q;Minccino|泡沫栗鼠|a;Cinccino|奇諾栗鼠|a;Gothita|哥德寶寶|n;Gothorita|哥德小童|n;Gothitelle|哥德小姐|n;Solosis|單卵細胞球|n;Duosion|雙卵細胞球|n;Reuniclus|人造細胞卵|n;Ducklett|鴨寶寶|kc;Swanna|舞天鵝|kc;Vanillite|迷你冰|o;Vanillish|多多冰|o;Vanilluxe|雙倍多多冰|o;Deerling|四季鹿|al;Sawsbuck|萌芽鹿|al;Emolga|電飛鼠|mc;Karrablast|蓋蓋蟲|g;Escavalier|騎士蝸牛|gi;Foongus|哎呀球菇|ld;Amoonguss|敗露球菇|ld;Frillish|輕飄飄|kh;Jellicent|胖嘟嘟|kh;Alomomola|保母曼波|k;Joltik|電電蟲|gm;Galvantula|電蜘蛛|gm;Ferroseed|種子鐵球|li;Ferrothorn|堅果啞鈴|li;Klink|齒輪兒|i;Klang|齒輪組|i;Klinklang|齒輪怪|i;Tynamo|麻麻小魚|m;Eelektrik|麻麻鰻|m;Eelektross|麻麻鰻魚王|m;Elgyem|小灰怪|n;Beheeyem|大宇怪|n;Litwick|燭光靈|hj;Lampent|燈火幽靈|hj;Chandelure|水晶燈火靈|hj;Axew|牙牙|p;Fraxure|斧牙龍|p;Haxorus|雙斧戰龍|p;Cubchoo|噴嚏熊|o;Beartic|凍原熊|o;Cryogonal|幾何雪花|o;Shelmet|小嘴蝸|g;Accelgor|敏捷蟲|g;Stunfisk|泥巴魚|em;Mienfoo|功夫鼬|b;Mienshao|師父鼬|b;Druddigon|赤面龍|p;Golett|泥偶小人|eh;Golurk|泥偶巨人|eh;Pawniard|駒刀小兵|qi;Bisharp|劈斬司令|qi;Bouffalant|爆炸頭水牛|a;Rufflet|毛頭小鷹|ac;Braviary|勇士雄鷹|ac;Vullaby|禿鷹丫頭|qc;Mandibuzz|禿鷹娜|qc;Heatmor|熔蟻獸|j;Durant|鐵蟻|gi;Deino|單首龍|qp;Zweilous|雙首暴龍|qp;Hydreigon|三首惡龍|qp;Larvesta|燃燒蟲|gj;Volcarona|火神蛾|gj;Cobalion|勾帕路翁|ib;Terrakion|代拉基翁|fb;Virizion|畢力吉翁|lb;Tornadus|龍捲雲|c;Thundurus|雷電雲|mc;Reshiram|萊希拉姆|pj;Zekrom|捷克羅姆|pm;Landorus|土地雲|ec;Kyurem|酋雷姆|po;Keldeo|凱路迪歐|kb;Meloetta|美洛耶塔|an;Genesect|蓋諾賽克特|gi;Chespin|哈力栗|l;Quilladin|胖胖哈力|l;Chesnaught|布里卡隆|lb;Fennekin|火狐狸|j;Braixen|長尾火狐|j;Delphox|妖火紅狐|jn;Froakie|呱呱泡蛙|k;Frogadier|呱頭蛙|k;Greninja|甲賀忍蛙|kq;Bunnelby|掘掘兔|a;Diggersby|掘地兔|ae;Fletchling|小箭雀|ac;Fletchinder|火箭雀|jc;Talonflame|烈箭鷹|jc;Scatterbug|粉蝶蟲|g;Spewpa|粉蝶蛹|g;Vivillon|彩粉蝶|gc;Litleo|小獅獅|ja;Pyroar|火炎獅|ja;Flabébé|花蓓蓓|r;Floette|花葉蒂|r;Florges|花潔夫人|r;Skiddo|坐騎小羊|l;Gogoat|坐騎山羊|l;Pancham|頑皮熊貓|b;Pangoro|流氓熊貓|bq;Furfrou|多麗米亞|a;Espurr|妙喵|n;Meowstic|超能妙喵|n;Honedge|獨劍鞘|ih;Doublade|雙劍鞘|ih;Aegislash|堅盾劍怪|ih;Spritzee|粉香香|r;Aromatisse|芳香精|r;Swirlix|綿綿泡芙|r;Slurpuff|胖甜妮|r;Inkay|好啦魷|qn;Malamar|烏賊王|qn;Binacle|龜腳腳|fk;Barbaracle|龜足巨鎧|fk;Skrelp|垃垃藻|dk;Dragalge|毒藻龍|dp;Clauncher|鐵臂槍蝦|k;Clawitzer|鋼炮臂蝦|k;Helioptile|傘電蜥|ma;Heliolisk|光電傘蜥|ma;Tyrunt|寶寶暴龍|fp;Tyrantrum|怪顎龍|fp;Amaura|冰雪龍|fo;Aurorus|冰雪巨龍|fo;Sylveon|仙子伊布|r;Hawlucha|摔角鷹人|bc;Dedenne|咚咚鼠|mr;Carbink|小碎鑽|fr;Goomy|黏黏寶|p;Sliggoo|黏美兒|p;Goodra|黏美龍|p;Klefki|鑰圈兒|ir;Phantump|小木靈|hl;Trevenant|朽木妖|hl;Pumpkaboo|南瓜精|hl;Gourgeist|南瓜怪人|hl;Bergmite|冰寶|o;Avalugg|冰岩怪|o;Noibat|嗡蝠|cp;Noivern|音波龍|cp;Xerneas|哲爾尼亞斯|r;Yveltal|伊裴爾塔爾|qc;Zygarde|基格爾德|pe;Diancie|蒂安希|fr;Hoopa|胡帕|nh;Volcanion|波爾凱尼恩|jk;Rowlet|木木梟|lc;Dartrix|投羽梟|lc;Decidueye|狙射樹梟|lh;Litten|火斑喵|j;Torracat|炎熱喵|j;Incineroar|熾焰咆哮虎|jq;Popplio|球球海獅|k;Brionne|花漾海獅|k;Primarina|西獅海壬|kr;Pikipek|小篤兒|ac;Trumbeak|喇叭啄鳥|ac;Toucannon|銃嘴大鳥|ac;Yungoos|貓鼬少|a;Gumshoos|貓鼬探長|a;Grubbin|強顎雞母蟲|g;Charjabug|蟲電寶|gm;Vikavolt|鍬農炮蟲|gm;Crabrawler|好勝蟹|b;Crabominable|好勝毛蟹|bo;Oricorio|花舞鳥|jc;Cutiefly|萌虻|gr;Ribombee|蝶結萌虻|gr;Rockruff|岩狗狗|f;Lycanroc|鬃岩狼人|f;Wishiwashi|弱丁魚|k;Mareanie|好壞星|dk;Toxapex|超壞星|dk;Mudbray|泥驢仔|e;Mudsdale|重泥挽馬|e;Dewpider|滴蛛|kg;Araquanid|滴蛛霸|kg;Fomantis|偽螳草|l;Lurantis|蘭螳花|l;Morelull|睡睡菇|lr;Shiinotic|燈罩夜菇|lr;Salandit|夜盜火蜥|dj;Salazzle|焰后蜥|dj;Stufful|童偶熊|ab;Bewear|穿著熊|ab;Bounsweet|甜竹竹|l;Steenee|甜舞妮|l;Tsareena|甜冷美后|l;Comfey|花療環環|r;Oranguru|智揮猩|an;Passimian|投擲猴|b;Wimpod|膽小蟲|gk;Golisopod|具甲武者|gk;Sandygast|沙丘娃|he;Palossand|噬沙堡爺|he;Pyukumuku|拳海參|k;Type: Null|屬性：空|a;Silvally|銀伴戰獸|a;Minior|小隕星|fc;Komala|樹枕尾熊|a;Turtonator|爆焰龜獸|jp;Togedemaru|托戈德瑪爾|mi;Mimikyu|謎擬Ｑ|hr;Bruxish|磨牙彩皮魚|kn;Drampa|老翁龍|ap;Dhelmise|破破舵輪|hl;Jangmo-o|心鱗寶|p;Hakamo-o|鱗甲龍|pb;Kommo-o|杖尾鱗甲龍|pb;Tapu Koko|卡璞・鳴鳴|mr;Tapu Lele|卡璞・蝶蝶|nr;Tapu Bulu|卡璞・哞哞|lr;Tapu Fini|卡璞・鰭鰭|kr;Cosmog|科斯莫古|n;Cosmoem|科斯莫姆|n;Solgaleo|索爾迦雷歐|ni;Lunala|露奈雅拉|nh;Nihilego|虛吾伊德|fd;Buzzwole|爆肌蚊|gb;Pheromosa|費洛美螂|gb;Xurkitree|電束木|m;Celesteela|鐵火輝夜|ic;Kartana|紙御劍|li;Guzzlord|惡食大王|qp;Necrozma|奈克洛茲瑪|n;Magearna|瑪機雅娜|ir;Marshadow|瑪夏多|bh;Poipole|毒貝比|d;Naganadel|四顎針龍|dp;Stakataka|壘磊石|fi;Blacephalon|砰頭小丑|jh;Zeraora|捷拉奧拉|m;Meltan|美錄坦|i;Melmetal|美錄梅塔|i;Grookey|敲音猴|l;Thwackey|啪咚猴|l;Rillaboom|轟擂金剛猩|l;Scorbunny|炎兔兒|j;Raboot|騰蹴小將|j;Cinderace|閃焰王牌|j;Sobble|淚眼蜥|k;Drizzile|變澀蜥|k;Inteleon|千面避役|k;Skwovet|貪心栗鼠|a;Greedent|藏飽栗鼠|a;Rookidee|稚山雀|c;Corvisquire|藍鴉|c;Corviknight|鋼鎧鴉|ci;Blipbug|索偵蟲|g;Dottler|天罩蟲|gn;Orbeetle|以歐路普|gn;Nickit|偷兒狐|q;Thievul|狐大盜|q;Gossifleur|幼棉棉|l;Eldegoss|白蓬蓬|l;Wooloo|毛辮羊|a;Dubwool|毛毛角羊|a;Chewtle|咬咬龜|k;Drednaw|暴噬龜|kf;Yamper|來電汪|m;Boltund|逐電犬|m;Rolycoly|小炭仔|f;Carkol|大炭車|fj;Coalossal|巨炭山|fj;Applin|啃果蟲|lp;Flapple|蘋裹龍|lp;Appletun|豐蜜龍|lp;Silicobra|沙包蛇|e;Sandaconda|沙螺蟒|e;Cramorant|古月鳥|ck;Arrokuda|刺梭魚|k;Barraskewda|戽斗尖梭|k;Toxel|毒電嬰|md;Toxtricity|顫弦蠑螈|md;Sizzlipede|燒火蚣|jg;Centiskorch|焚焰蚣|jg;Clobbopus|拳拳蛸|b;Grapploct|八爪武師|b;Sinistea|來悲茶|h;Polteageist|怖思壺|h;Hatenna|迷布莉姆|n;Hattrem|提布莉姆|n;Hatterene|布莉姆溫|nr;Impidimp|搗蛋小妖|qr;Morgrem|詐唬魔|qr;Grimmsnarl|長毛巨魔|qr;Obstagoon|堵攔熊|qa;Perrserker|喵頭目|i;Cursola|魔靈珊瑚|h;Sirfetch’d|蔥遊兵|b;Mr. Rime|踏冰人偶|on;Runerigus|死神板|eh;Milcery|小仙奶|r;Alcremie|霜奶仙|r;Falinks|列陣兵|b;Pincurchin|啪嚓海膽|m;Snom|雪吞蟲|og;Frosmoth|雪絨蛾|og;Stonjourner|巨石丁|f;Eiscue|冰砌鵝|o;Indeedee|愛管侍|na;Morpeko|莫魯貝可|mq;Cufant|銅象|i;Copperajah|大王銅象|i;Dracozolt|雷鳥龍|mp;Arctozolt|雷鳥海獸|mo;Dracovish|鰓魚龍|kp;Arctovish|鰓魚海獸|ko;Duraludon|鋁鋼龍|ip;Dreepy|多龍梅西亞|ph;Drakloak|多龍奇|ph;Dragapult|多龍巴魯托|ph;Zacian|蒼響|r;Zamazenta|藏瑪然特|b;Eternatus|無極汰那|dp;Kubfu|熊徒弟|b;Urshifu|武道熊師|bq;Zarude|薩戮德|ql;Regieleki|雷吉艾勒奇|m;Regidrago|雷吉鐸拉戈|p;Glastrier|雪暴馬|o;Spectrier|靈幽馬|h;Calyrex|蕾冠王|nl;Wyrdeer|詭角鹿|an;Kleavor|劈斧螳螂|gf;Ursaluna|月月熊|ea;Basculegion|幽尾玄魚|kh;Sneasler|大狃拉|bd;Overqwil|萬針魚|qd;Enamorus|眷戀雲|rc;Sprigatito|新葉喵|l;Floragato|蒂蕾喵|l;Meowscarada|魔幻假面喵|lq;Fuecoco|呆火鱷|j;Crocalor|炙燙鱷|j;Skeledirge|骨紋巨聲鱷|jh;Quaxly|潤水鴨|k;Quaxwell|湧躍鴨|k;Quaquaval|狂歡浪舞鴨|kb;Lechonk|愛吃豚|a;Oinkologne|飄香豚|a;Tarountula|團珠蛛|g;Spidops|操陷蛛|g;Nymble|豆蟋蟀|g;Lokix|烈腿蝗|gq;Pawmi|布撥|m;Pawmo|布土撥|mb;Pawmot|巴布土撥|mb;Tandemaus|一對鼠|a;Maushold|一家鼠|a;Fidough|狗仔包|r;Dachsbun|麻花犬|r;Smoliv|迷你芙|la;Dolliv|奧利紐|la;Arboliva|奧利瓦|la;Squawkabilly|怒鸚哥|ac;Nacli|鹽石寶|f;Naclstack|鹽石壘|f;Garganacl|鹽石巨靈|f;Charcadet|炭小侍|j;Armarouge|紅蓮鎧騎|jn;Ceruledge|蒼炎刃鬼|jh;Tadbulb|光蚪仔|m;Bellibolt|電肚蛙|m;Wattrel|電海燕|mc;Kilowattrel|大電海燕|mc;Maschiff|偶叫獒|q;Mabosstiff|獒教父|q;Shroodle|滋汁鼴|da;Grafaiai|塗標客|da;Bramblin|納噬草|lh;Brambleghast|怖納噬草|lh;Toedscool|原野水母|el;Toedscruel|陸地水母|el;Klawf|毛崖蟹|f;Capsakid|熱辣娃|l;Scovillain|狠辣椒|lj;Rellor|蟲滾泥|g;Rabsca|蟲甲聖|gn;Flittle|飄飄雛|n;Espathra|超能豔鴕|n;Tinkatink|小鍛匠|ri;Tinkatuff|巧鍛匠|ri;Tinkaton|巨鍛匠|ri;Wiglett|海地鼠|k;Wugtrio|三海地鼠|k;Bombirdier|下石鳥|cq;Finizen|波普海豚|k;Palafin|海豚俠|k;Varoom|噗隆隆|id;Revavroom|普隆隆姆|id;Cyclizar|摩托蜥|pa;Orthworm|拖拖蚓|i;Glimmet|晶光芽|fd;Glimmora|晶光花|fd;Greavard|墓仔狗|h;Houndstone|墓揚犬|h;Flamigo|纏紅鶴|cb;Cetoddle|走鯨|o;Cetitan|浩大鯨|o;Veluza|輕身鱈|kn;Dondozo|吃吼霸|k;Tatsugiri|米立龍|pk;Annihilape|棄世猴|bh;Clodsire|土王|de;Farigiraf|奇麒麟|an;Dudunsparce|土龍節節|a;Kingambit|仆斬將軍|qi;Great Tusk|雄偉牙|eb;Scream Tail|吼叫尾|rn;Brute Bonnet|猛惡菇|lq;Flutter Mane|振翼髮|hr;Slither Wing|爬地翅|gb;Sandy Shocks|沙鐵皮|me;Iron Treads|鐵轍跡|ei;Iron Bundle|鐵包袱|ok;Iron Hands|鐵臂膀|bm;Iron Jugulis|鐵脖頸|qc;Iron Moth|鐵毒蛾|jd;Iron Thorns|鐵荊棘|fm;Frigibax|涼脊龍|po;Arctibax|凍脊龍|po;Baxcalibur|戟脊龍|po;Gimmighoul|索財靈|h;Gholdengo|賽富豪|ih;Wo-Chien|古簡蝸|ql;Chien-Pao|古劍豹|qo;Ting-Lu|古鼎鹿|qe;Chi-Yu|古玉魚|qj;Roaring Moon|轟鳴月|pq;Iron Valiant|鐵武者|rb;Koraidon|故勒頓|bp;Miraidon|密勒頓|mp;Walking Wake|波盪水|kp;Iron Leaves|鐵斑葉|ln;Dipplin|裹蜜蟲|lp;Poltchageist|斯魔茶|lh;Sinistcha|來悲粗茶|lh;Okidogi|夠讚狗|db;Munkidori|願增猿|dn;Fezandipiti|吉雉雞|dr;Ogerpon|厄鬼椪|l;Archaludon|鋁鋼橋龍|ip;Hydrapple|蜜集大蛇|lp;Gouging Fire|破空焰|jp;Raging Bolt|猛雷鼓|mp;Iron Boulder|鐵磐岩|fn;Iron Crown|鐵頭殼|in;Terapagos|太樂巴戈斯|a;Pecharunt|桃歹郎|dh";
var FORM_DATA={"deoxys-attack":[386,"n"],"deoxys-defense":[386,"n"],"deoxys-speed":[386,"n"],"wormadam-sandy":[413,"ge"],"wormadam-trash":[413,"gi"],"shaymin-sky":[492,"lc"],"giratina-origin":[487,"hp"],"rotom-heat":[479,"mj"],"rotom-wash":[479,"mk"],"rotom-frost":[479,"mo"],"rotom-fan":[479,"mc"],"rotom-mow":[479,"ml"],"castform-sunny":[351,"j"],"castform-rainy":[351,"k"],"castform-snowy":[351,"o"],"basculin-blue-striped":[550,"k"],"darmanitan-zen":[555,"jn"],"meloetta-pirouette":[648,"ab"],"tornadus-therian":[641,"c"],"thundurus-therian":[642,"mc"],"landorus-therian":[645,"ec"],"kyurem-black":[646,"po"],"kyurem-white":[646,"po"],"keldeo-resolute":[647,"kb"],"meowstic-female":[678,"n"],"aegislash-blade":[681,"ih"],"pumpkaboo-small":[710,"hl"],"pumpkaboo-large":[710,"hl"],"pumpkaboo-super":[710,"hl"],"gourgeist-small":[711,"hl"],"gourgeist-large":[711,"hl"],"gourgeist-super":[711,"hl"],"venusaur-mega":[3,"ld"],"charizard-mega-x":[6,"jp"],"charizard-mega-y":[6,"jc"],"blastoise-mega":[9,"k"],"alakazam-mega":[65,"n"],"gengar-mega":[94,"hd"],"kangaskhan-mega":[115,"a"],"pinsir-mega":[127,"gc"],"gyarados-mega":[130,"kq"],"aerodactyl-mega":[142,"fc"],"mewtwo-mega-x":[150,"nb"],"mewtwo-mega-y":[150,"n"],"ampharos-mega":[181,"mp"],"scizor-mega":[212,"gi"],"heracross-mega":[214,"gb"],"houndoom-mega":[229,"qj"],"tyranitar-mega":[248,"fq"],"blaziken-mega":[257,"jb"],"gardevoir-mega":[282,"nr"],"mawile-mega":[303,"ir"],"aggron-mega":[306,"i"],"medicham-mega":[308,"bn"],"manectric-mega":[310,"m"],"banette-mega":[354,"h"],"absol-mega":[359,"q"],"garchomp-mega":[445,"pe"],"lucario-mega":[448,"bi"],"abomasnow-mega":[460,"lo"],"floette-eternal":[670,"r"],"latias-mega":[380,"pn"],"latios-mega":[381,"pn"],"swampert-mega":[260,"ke"],"sceptile-mega":[254,"lp"],"sableye-mega":[302,"qh"],"altaria-mega":[334,"pr"],"gallade-mega":[475,"nb"],"audino-mega":[531,"ar"],"sharpedo-mega":[319,"kq"],"slowbro-mega":[80,"kn"],"steelix-mega":[208,"ie"],"pidgeot-mega":[18,"ac"],"glalie-mega":[362,"o"],"diancie-mega":[719,"fr"],"metagross-mega":[376,"in"],"kyogre-primal":[382,"k"],"groudon-primal":[383,"ej"],"rayquaza-mega":[384,"pc"],"pikachu-rock-star":[25,"m"],"pikachu-belle":[25,"m"],"pikachu-pop-star":[25,"m"],"pikachu-phd":[25,"m"],"pikachu-libre":[25,"m"],"pikachu-cosplay":[25,"m"],"hoopa-unbound":[720,"nq"],"camerupt-mega":[323,"je"],"lopunny-mega":[428,"ab"],"salamence-mega":[373,"pc"],"beedrill-mega":[15,"gd"],"rattata-alola":[19,"qa"],"raticate-alola":[20,"qa"],"raticate-totem-alola":[20,"qa"],"pikachu-original-cap":[25,"m"],"pikachu-hoenn-cap":[25,"m"],"pikachu-sinnoh-cap":[25,"m"],"pikachu-unova-cap":[25,"m"],"pikachu-kalos-cap":[25,"m"],"pikachu-alola-cap":[25,"m"],"raichu-alola":[26,"mn"],"sandshrew-alola":[27,"oi"],"sandslash-alola":[28,"oi"],"vulpix-alola":[37,"o"],"ninetales-alola":[38,"or"],"diglett-alola":[50,"ei"],"dugtrio-alola":[51,"ei"],"meowth-alola":[52,"q"],"persian-alola":[53,"q"],"geodude-alola":[74,"fm"],"graveler-alola":[75,"fm"],"golem-alola":[76,"fm"],"grimer-alola":[88,"dq"],"muk-alola":[89,"dq"],"exeggutor-alola":[103,"lp"],"marowak-alola":[105,"jh"],"greninja-battle-bond":[658,"kq"],"greninja-ash":[658,"kq"],"zygarde-10-power-construct":[718,"pe"],"zygarde-50-power-construct":[718,"pe"],"zygarde-complete":[718,"pe"],"gumshoos-totem":[735,"a"],"vikavolt-totem":[738,"gm"],"oricorio-pom-pom":[741,"mc"],"oricorio-pau":[741,"nc"],"oricorio-sensu":[741,"hc"],"lycanroc-midnight":[745,"f"],"wishiwashi-school":[746,"k"],"lurantis-totem":[754,"l"],"salazzle-totem":[758,"dj"],"minior-orange-meteor":[774,"fc"],"minior-yellow-meteor":[774,"fc"],"minior-green-meteor":[774,"fc"],"minior-blue-meteor":[774,"fc"],"minior-indigo-meteor":[774,"fc"],"minior-violet-meteor":[774,"fc"],"minior-red":[774,"fc"],"minior-orange":[774,"fc"],"minior-yellow":[774,"fc"],"minior-green":[774,"fc"],"minior-blue":[774,"fc"],"minior-indigo":[774,"fc"],"minior-violet":[774,"fc"],"mimikyu-busted":[778,"hr"],"mimikyu-totem-disguised":[778,"hr"],"mimikyu-totem-busted":[778,"hr"],"kommo-o-totem":[784,"pb"],"magearna-original":[801,"ir"],"pikachu-partner-cap":[25,"m"],"marowak-totem":[105,"jh"],"ribombee-totem":[743,"gr"],"rockruff-own-tempo":[744,"f"],"lycanroc-dusk":[745,"f"],"araquanid-totem":[752,"kg"],"togedemaru-totem":[777,"mi"],"necrozma-dusk":[800,"ni"],"necrozma-dawn":[800,"nh"],"necrozma-ultra":[800,"np"],"pikachu-starter":[25,"m"],"eevee-starter":[133,"a"],"pikachu-world-cap":[25,"m"],"meowth-galar":[52,"i"],"ponyta-galar":[77,"n"],"rapidash-galar":[78,"nr"],"slowpoke-galar":[79,"n"],"slowbro-galar":[80,"dn"],"farfetchd-galar":[83,"b"],"weezing-galar":[110,"dr"],"mr-mime-galar":[122,"on"],"articuno-galar":[144,"nc"],"zapdos-galar":[145,"bc"],"moltres-galar":[146,"qc"],"slowking-galar":[199,"dn"],"corsola-galar":[222,"h"],"zigzagoon-galar":[263,"qa"],"linoone-galar":[264,"qa"],"darumaka-galar":[554,"o"],"darmanitan-galar-standard":[555,"o"],"darmanitan-galar-zen":[555,"oj"],"yamask-galar":[562,"eh"],"stunfisk-galar":[618,"ei"],"zygarde-10":[718,"pe"],"cramorant-gulping":[845,"ck"],"cramorant-gorging":[845,"ck"],"toxtricity-low-key":[849,"md"],"eiscue-noice":[875,"o"],"indeedee-female":[876,"na"],"morpeko-hangry":[877,"mq"],"zacian-crowned":[888,"ri"],"zamazenta-crowned":[889,"bi"],"eternatus-eternamax":[890,"dp"],"urshifu-rapid-strike":[892,"bk"],"zarude-dada":[893,"ql"],"calyrex-ice":[898,"no"],"calyrex-shadow":[898,"nh"],"venusaur-gmax":[3,"ld"],"charizard-gmax":[6,"jc"],"blastoise-gmax":[9,"k"],"butterfree-gmax":[12,"gc"],"pikachu-gmax":[25,"m"],"meowth-gmax":[52,"a"],"machamp-gmax":[68,"b"],"gengar-gmax":[94,"hd"],"kingler-gmax":[99,"k"],"lapras-gmax":[131,"ko"],"eevee-gmax":[133,"a"],"snorlax-gmax":[143,"a"],"garbodor-gmax":[569,"d"],"melmetal-gmax":[809,"i"],"rillaboom-gmax":[812,"l"],"cinderace-gmax":[815,"j"],"inteleon-gmax":[818,"k"],"corviknight-gmax":[823,"ci"],"orbeetle-gmax":[826,"gn"],"drednaw-gmax":[834,"kf"],"coalossal-gmax":[839,"fj"],"flapple-gmax":[841,"lp"],"appletun-gmax":[842,"lp"],"sandaconda-gmax":[844,"e"],"toxtricity-amped-gmax":[849,"md"],"centiskorch-gmax":[851,"jg"],"hatterene-gmax":[858,"nr"],"grimmsnarl-gmax":[861,"qr"],"alcremie-gmax":[869,"r"],"copperajah-gmax":[879,"i"],"duraludon-gmax":[884,"ip"],"urshifu-single-strike-gmax":[892,"bq"],"urshifu-rapid-strike-gmax":[892,"bk"],"toxtricity-low-key-gmax":[849,"md"],"growlithe-hisui":[58,"jf"],"arcanine-hisui":[59,"jf"],"voltorb-hisui":[100,"ml"],"electrode-hisui":[101,"ml"],"typhlosion-hisui":[157,"jh"],"qwilfish-hisui":[211,"qd"],"sneasel-hisui":[215,"bd"],"samurott-hisui":[503,"kq"],"lilligant-hisui":[549,"lb"],"zorua-hisui":[570,"ah"],"zoroark-hisui":[571,"ah"],"braviary-hisui":[628,"nc"],"sliggoo-hisui":[705,"ip"],"goodra-hisui":[706,"ip"],"avalugg-hisui":[713,"of"],"decidueye-hisui":[724,"lb"],"dialga-origin":[483,"ip"],"palkia-origin":[484,"kp"],"basculin-white-striped":[550,"k"],"basculegion-female":[902,"kh"],"enamorus-therian":[905,"rc"],"tauros-paldea-combat-breed":[128,"b"],"tauros-paldea-blaze-breed":[128,"bj"],"tauros-paldea-aqua-breed":[128,"bk"],"wooper-paldea":[194,"de"],"oinkologne-female":[916,"a"],"dudunsparce-three-segment":[982,"a"],"palafin-hero":[964,"k"],"maushold-family-of-three":[925,"a"],"tatsugiri-droopy":[978,"pk"],"tatsugiri-stretchy":[978,"pk"],"squawkabilly-blue-plumage":[931,"ac"],"squawkabilly-yellow-plumage":[931,"ac"],"squawkabilly-white-plumage":[931,"ac"],"gimmighoul-roaming":[999,"h"],"koraidon-limited-build":[1007,"bp"],"koraidon-sprinting-build":[1007,"bp"],"koraidon-swimming-build":[1007,"bp"],"koraidon-gliding-build":[1007,"bp"],"miraidon-low-power-mode":[1008,"mp"],"miraidon-drive-mode":[1008,"mp"],"miraidon-aquatic-mode":[1008,"mp"],"miraidon-glide-mode":[1008,"mp"],"ursaluna-bloodmoon":[901,"ea"],"ogerpon-wellspring-mask":[1017,"lk"],"ogerpon-hearthflame-mask":[1017,"lj"],"ogerpon-cornerstone-mask":[1017,"lf"],"terapagos-terastal":[1024,"a"],"terapagos-stellar":[1024,"a"],"clefable-mega":[36,"rc"],"victreebel-mega":[71,"ld"],"starmie-mega":[121,"kn"],"dragonite-mega":[149,"pc"],"meganium-mega":[154,"lr"],"feraligatr-mega":[160,"kp"],"skarmory-mega":[227,"ic"],"froslass-mega":[478,"oh"],"emboar-mega":[500,"jb"],"excadrill-mega":[530,"ei"],"scolipede-mega":[545,"gd"],"scrafty-mega":[560,"qb"],"eelektross-mega":[604,"m"],"chandelure-mega":[609,"hj"],"chesnaught-mega":[652,"lb"],"delphox-mega":[655,"jn"],"greninja-mega":[658,"kq"],"pyroar-mega":[668,"ja"],"floette-mega":[670,"r"],"malamar-mega":[687,"qn"],"barbaracle-mega":[689,"fb"],"dragalge-mega":[691,"dp"],"hawlucha-mega":[701,"bc"],"zygarde-mega":[718,"pe"],"drampa-mega":[780,"ap"],"falinks-mega":[870,"b"],"raichu-mega-x":[26,"m"],"raichu-mega-y":[26,"m"],"chimecho-mega":[358,"ni"],"absol-mega-z":[359,"qh"],"staraptor-mega":[398,"bc"],"garchomp-mega-z":[445,"p"],"lucario-mega-z":[448,"bi"],"heatran-mega":[485,"ji"],"darkrai-mega":[491,"q"],"golurk-mega":[623,"eh"],"meowstic-male-mega":[678,"n"],"crabominable-mega":[740,"bo"],"golisopod-mega":[768,"gi"],"magearna-mega":[801,"ir"],"magearna-original-mega":[801,"ir"],"zeraora-mega":[807,"m"],"scovillain-mega":[952,"lj"],"glimmora-mega":[970,"fd"],"tatsugiri-curly-mega":[978,"pk"],"tatsugiri-droopy-mega":[978,"pk"],"tatsugiri-stretchy-mega":[978,"pk"],"baxcalibur-mega":[998,"po"],"meowstic-female-mega":[678,"n"]};
var MOVE_DATA={"Pound":"拍擊","Karate Chop":"空手劈","Double Slap":"連環巴掌","Comet Punch":"連續拳","Mega Punch":"百萬噸重拳","Pay Day":"聚寶功","Fire Punch":"火焰拳","Ice Punch":"冰凍拳","Thunder Punch":"雷電拳","Scratch":"抓","Vise Grip":"夾住","Guillotine":"斷頭鉗","Razor Wind":"旋風刀","Swords Dance":"劍舞","Cut":"居合斬","Gust":"起風","Wing Attack":"翅膀攻擊","Whirlwind":"吹飛","Fly":"飛翔","Bind":"綁緊","Slam":"摔打","Vine Whip":"藤鞭","Stomp":"踩踏","Double Kick":"二連踢","Mega Kick":"百萬噸重踢","Jump Kick":"飛踢","Rolling Kick":"迴旋踢","Sand Attack":"潑沙","Headbutt":"頭錘","Horn Attack":"角撞","Fury Attack":"亂擊","Horn Drill":"角鑽","Tackle":"撞擊","Body Slam":"泰山壓頂","Wrap":"緊束","Take Down":"猛撞","Thrash":"大鬧一番","Double-Edge":"捨身衝撞","Tail Whip":"搖尾巴","Poison Sting":"毒針","Twineedle":"雙針","Pin Missile":"飛彈針","Leer":"瞪眼","Bite":"咬住","Growl":"叫聲","Roar":"吼叫","Sing":"唱歌","Supersonic":"超音波","Sonic Boom":"音爆","Disable":"定身法","Acid":"溶解液","Ember":"火花","Flamethrower":"噴射火焰","Mist":"白霧","Water Gun":"水槍","Hydro Pump":"水炮","Surf":"衝浪","Ice Beam":"冰凍光束","Blizzard":"暴風雪","Psybeam":"幻象光線","Bubble Beam":"泡沫光線","Aurora Beam":"極光束","Hyper Beam":"破壞光線","Peck":"啄","Drill Peck":"啄鑽","Submission":"地獄翻滾","Low Kick":"踢倒","Counter":"雙倍奉還","Seismic Toss":"地球上投","Strength":"怪力","Absorb":"吸取","Mega Drain":"超級吸取","Leech Seed":"寄生種子","Growth":"生長","Razor Leaf":"飛葉快刀","Solar Beam":"日光束","Poison Powder":"毒粉","Stun Spore":"麻痺粉","Sleep Powder":"催眠粉","Petal Dance":"花瓣舞","String Shot":"吐絲","Dragon Rage":"龍之怒","Fire Spin":"火焰旋渦","Thunder Shock":"電擊","Thunderbolt":"十萬伏特","Thunder Wave":"電磁波","Thunder":"打雷","Rock Throw":"落石","Earthquake":"地震","Fissure":"地裂","Dig":"挖洞","Toxic":"劇毒","Confusion":"念力","Psychic":"精神強念","Hypnosis":"催眠術","Meditate":"瑜伽姿勢","Agility":"高速移動","Quick Attack":"電光一閃","Rage":"憤怒","Teleport":"瞬間移動","Night Shade":"黑夜魔影","Mimic":"模仿","Screech":"刺耳聲","Double Team":"影子分身","Recover":"自我再生","Harden":"變硬","Minimize":"變小","Smokescreen":"煙幕","Confuse Ray":"奇異之光","Withdraw":"縮入殼中","Defense Curl":"變圓","Barrier":"屏障","Light Screen":"光牆","Haze":"黑霧","Reflect":"反射壁","Focus Energy":"聚氣","Bide":"忍耐","Metronome":"揮指","Mirror Move":"鸚鵡學舌","Self-Destruct":"自爆","Egg Bomb":"炸蛋","Lick":"舌舔","Smog":"濁霧","Sludge":"污泥攻擊","Bone Club":"骨棒","Fire Blast":"大字爆炎","Waterfall":"攀瀑","Clamp":"貝殼夾擊","Swift":"高速星星","Skull Bash":"火箭頭錘","Spike Cannon":"尖刺加農炮","Constrict":"纏繞","Amnesia":"瞬間失憶","Kinesis":"折彎湯匙","Soft-Boiled":"生蛋","High Jump Kick":"飛膝踢","Glare":"大蛇瞪眼","Dream Eater":"食夢","Poison Gas":"毒瓦斯","Barrage":"投球","Leech Life":"吸血","Lovely Kiss":"惡魔之吻","Sky Attack":"神鳥猛擊","Transform":"變身","Bubble":"泡沫","Dizzy Punch":"迷昏拳","Spore":"蘑菇孢子","Flash":"閃光","Psywave":"精神波","Splash":"躍起","Acid Armor":"溶化","Crabhammer":"蟹鉗錘","Explosion":"大爆炸","Fury Swipes":"亂抓","Bonemerang":"骨頭回力鏢","Rest":"睡覺","Rock Slide":"岩崩","Hyper Fang":"必殺門牙","Sharpen":"稜角化","Conversion":"紋理","Tri Attack":"三重攻擊","Super Fang":"憤怒門牙","Slash":"劈開","Substitute":"替身","Struggle":"掙扎","Sketch":"寫生","Triple Kick":"三連踢","Thief":"小偷","Spider Web":"蛛網","Mind Reader":"心之眼","Nightmare":"惡夢","Flame Wheel":"火焰輪","Snore":"打鼾","Curse":"詛咒","Flail":"抓狂","Conversion 2":"紋理２","Aeroblast":"氣旋攻擊","Cotton Spore":"棉孢子","Reversal":"起死回生","Spite":"怨恨","Powder Snow":"細雪","Protect":"守住","Mach Punch":"音速拳","Scary Face":"鬼面","Feint Attack":"出奇一擊","Sweet Kiss":"天使之吻","Belly Drum":"腹鼓","Sludge Bomb":"污泥炸彈","Mud-Slap":"擲泥","Octazooka":"章魚桶炮","Spikes":"撒菱","Zap Cannon":"電磁炮","Foresight":"識破","Destiny Bond":"同命","Perish Song":"滅亡之歌","Icy Wind":"冰凍之風","Detect":"看穿","Bone Rush":"骨棒亂打","Lock-On":"鎖定","Outrage":"逆鱗","Sandstorm":"沙暴","Giga Drain":"終極吸取","Endure":"挺住","Charm":"撒嬌","Rollout":"滾動","False Swipe":"點到為止","Swagger":"虛張聲勢","Milk Drink":"喝牛奶","Spark":"電光","Fury Cutter":"連斬","Steel Wing":"鋼翼","Mean Look":"黑色目光","Attract":"迷人","Sleep Talk":"夢話","Heal Bell":"治癒鈴聲","Return":"報恩","Present":"禮物","Frustration":"遷怒","Safeguard":"神秘守護","Pain Split":"分擔痛楚","Sacred Fire":"神聖之火","Magnitude":"震級","Dynamic Punch":"爆裂拳","Megahorn":"超級角擊","Dragon Breath":"龍息","Baton Pass":"接棒","Encore":"再來一次","Pursuit":"追打","Rapid Spin":"高速旋轉","Sweet Scent":"甜甜香氣","Iron Tail":"鐵尾","Metal Claw":"金屬爪","Vital Throw":"借力摔","Morning Sun":"晨光","Synthesis":"光合作用","Moonlight":"月光","Hidden Power":"覺醒力量","Cross Chop":"十字劈","Twister":"龍捲風","Rain Dance":"求雨","Sunny Day":"大晴天","Crunch":"咬碎","Mirror Coat":"鏡面反射","Psych Up":"自我暗示","Extreme Speed":"神速","Ancient Power":"原始之力","Shadow Ball":"暗影球","Future Sight":"預知未來","Rock Smash":"碎岩","Whirlpool":"潮旋","Beat Up":"圍攻","Fake Out":"擊掌奇襲","Uproar":"吵鬧","Stockpile":"蓄力","Spit Up":"噴出","Swallow":"吞下","Heat Wave":"熱風","Hail":"冰雹","Torment":"無理取鬧","Flatter":"吹捧","Will-O-Wisp":"鬼火","Memento":"臨別禮物","Facade":"硬撐","Focus Punch":"真氣拳","Smelling Salts":"清醒","Follow Me":"看我嘛","Nature Power":"自然之力","Charge":"充電","Taunt":"挑釁","Helping Hand":"幫助","Trick":"戲法","Role Play":"扮演","Wish":"祈願","Assist":"借助","Ingrain":"扎根","Superpower":"蠻力","Magic Coat":"魔法反射","Recycle":"回收利用","Revenge":"報復","Brick Break":"劈瓦","Yawn":"哈欠","Knock Off":"拍落","Endeavor":"蠻幹","Eruption":"噴火","Skill Swap":"特性互換","Imprison":"封印","Refresh":"煥然一新","Grudge":"怨念","Snatch":"搶奪","Secret Power":"秘密之力","Dive":"潛水","Arm Thrust":"猛推","Camouflage":"保護色","Tail Glow":"螢火","Luster Purge":"潔淨光芒","Mist Ball":"薄霧球","Feather Dance":"羽毛舞","Teeter Dance":"搖晃舞","Blaze Kick":"火焰踢","Mud Sport":"玩泥巴","Ice Ball":"冰球","Needle Arm":"尖刺臂","Slack Off":"偷懶","Hyper Voice":"巨聲","Poison Fang":"劇毒牙","Crush Claw":"撕裂爪","Blast Burn":"爆炸烈焰","Hydro Cannon":"加農水炮","Meteor Mash":"彗星拳","Astonish":"驚嚇","Weather Ball":"氣象球","Aromatherapy":"芳香治療","Fake Tears":"假哭","Air Cutter":"空氣利刃","Overheat":"過熱","Odor Sleuth":"氣味偵測","Rock Tomb":"岩石封鎖","Silver Wind":"銀色旋風","Metal Sound":"金屬音","Grass Whistle":"草笛","Tickle":"搔癢","Cosmic Power":"宇宙力量","Water Spout":"噴水","Signal Beam":"信號光束","Shadow Punch":"暗影拳","Extrasensory":"神通力","Sky Uppercut":"衝天拳","Sand Tomb":"流沙地獄","Sheer Cold":"絕對零度","Muddy Water":"濁流","Bullet Seed":"種子機關槍","Aerial Ace":"燕返","Icicle Spear":"冰錐","Iron Defense":"鐵壁","Block":"擋路","Howl":"長嚎","Dragon Claw":"龍爪","Frenzy Plant":"瘋狂植物","Bulk Up":"健美","Bounce":"彈跳","Mud Shot":"泥巴射擊","Poison Tail":"毒尾","Covet":"渴望","Volt Tackle":"伏特攻擊","Magical Leaf":"魔法葉","Water Sport":"玩水","Calm Mind":"冥想","Leaf Blade":"葉刃","Dragon Dance":"龍之舞","Rock Blast":"岩石爆擊","Shock Wave":"電擊波","Water Pulse":"水之波動","Doom Desire":"破滅之願","Psycho Boost":"精神突進","Roost":"羽棲","Gravity":"重力","Miracle Eye":"奇跡之眼","Wake-Up Slap":"喚醒巴掌","Hammer Arm":"臂錘","Gyro Ball":"陀螺球","Healing Wish":"治癒之願","Brine":"鹽水","Natural Gift":"自然之恩","Feint":"佯攻","Pluck":"啄食","Tailwind":"順風","Acupressure":"點穴","Metal Burst":"金屬爆炸","U-turn":"急速折返","Close Combat":"近身戰","Payback":"以牙還牙","Assurance":"惡意追擊","Embargo":"查封","Fling":"投擲","Psycho Shift":"精神轉移","Trump Card":"王牌","Heal Block":"回復封鎖","Wring Out":"絞緊","Power Trick":"力量戲法","Gastro Acid":"胃液","Lucky Chant":"幸運咒語","Me First":"搶先一步","Copycat":"仿效","Power Swap":"力量互換","Guard Swap":"防守互換","Punishment":"懲罰","Last Resort":"珍藏","Worry Seed":"煩惱種子","Sucker Punch":"突襲","Toxic Spikes":"毒菱","Heart Swap":"心靈互換","Aqua Ring":"水流環","Magnet Rise":"電磁飄浮","Flare Blitz":"閃焰衝鋒","Force Palm":"發勁","Aura Sphere":"波導彈","Rock Polish":"岩石打磨","Poison Jab":"毒擊","Dark Pulse":"惡之波動","Night Slash":"暗襲要害","Aqua Tail":"水流尾","Seed Bomb":"種子炸彈","Air Slash":"空氣斬","X-Scissor":"十字剪","Bug Buzz":"蟲鳴","Dragon Pulse":"龍之波動","Dragon Rush":"龍之俯衝","Power Gem":"力量寶石","Drain Punch":"吸取拳","Vacuum Wave":"真空波","Focus Blast":"真氣彈","Energy Ball":"能量球","Brave Bird":"勇鳥猛攻","Earth Power":"大地之力","Switcheroo":"掉包","Giga Impact":"終極衝擊","Nasty Plot":"詭計","Bullet Punch":"子彈拳","Avalanche":"雪崩","Ice Shard":"冰礫","Shadow Claw":"暗影爪","Thunder Fang":"雷電牙","Ice Fang":"冰凍牙","Fire Fang":"火焰牙","Shadow Sneak":"影子偷襲","Mud Bomb":"泥巴炸彈","Psycho Cut":"精神利刃","Zen Headbutt":"意念頭錘","Mirror Shot":"鏡光射擊","Flash Cannon":"加農光炮","Rock Climb":"攀岩","Defog":"清除濃霧","Trick Room":"戲法空間","Draco Meteor":"流星群","Discharge":"放電","Lava Plume":"噴煙","Leaf Storm":"飛葉風暴","Power Whip":"強力鞭打","Rock Wrecker":"岩石炮","Cross Poison":"十字毒刃","Gunk Shot":"垃圾射擊","Iron Head":"鐵頭","Magnet Bomb":"磁鐵炸彈","Stone Edge":"尖石攻擊","Captivate":"誘惑","Stealth Rock":"隱形岩","Grass Knot":"打草結","Chatter":"喋喋不休","Judgment":"制裁光礫","Bug Bite":"蟲咬","Charge Beam":"充電光束","Wood Hammer":"木槌","Aqua Jet":"水流噴射","Attack Order":"攻擊指令","Defend Order":"防禦指令","Heal Order":"回復指令","Head Smash":"雙刃頭錘","Double Hit":"二連擊","Roar of Time":"時光咆哮","Spacial Rend":"亞空裂斬","Lunar Dance":"新月舞","Crush Grip":"捏碎","Magma Storm":"熔岩風暴","Dark Void":"暗黑洞","Seed Flare":"種子閃光","Ominous Wind":"奇異之風","Shadow Force":"暗影潛襲","Hone Claws":"磨爪","Wide Guard":"廣域防守","Guard Split":"防守平分","Power Split":"力量平分","Wonder Room":"奇妙空間","Psyshock":"精神衝擊","Venoshock":"毒液衝擊","Autotomize":"身體輕量化","Rage Powder":"憤怒粉","Telekinesis":"意念移物","Magic Room":"魔法空間","Smack Down":"擊落","Storm Throw":"山嵐摔","Flame Burst":"烈焰濺射","Sludge Wave":"污泥波","Quiver Dance":"蝶舞","Heavy Slam":"重磅衝撞","Synchronoise":"同步干擾","Electro Ball":"電球","Soak":"浸水","Flame Charge":"蓄能焰襲","Coil":"盤蜷","Low Sweep":"下盤踢","Acid Spray":"酸液炸彈","Foul Play":"欺詐","Simple Beam":"單純光束","Entrainment":"找夥伴","After You":"您先請","Round":"輪唱","Echoed Voice":"回聲","Chip Away":"逐步擊破","Clear Smog":"清除之煙","Stored Power":"輔助力量","Quick Guard":"快速防守","Ally Switch":"交換場地","Scald":"熱水","Shell Smash":"破殼","Heal Pulse":"治癒波動","Hex":"禍不單行","Sky Drop":"自由落體","Shift Gear":"換檔","Circle Throw":"巴投","Incinerate":"燒盡","Quash":"延後","Acrobatics":"雜技","Reflect Type":"鏡面屬性","Retaliate":"報仇","Final Gambit":"搏命","Bestow":"傳遞禮物","Inferno":"煉獄","Water Pledge":"水之誓約","Fire Pledge":"火之誓約","Grass Pledge":"草之誓約","Volt Switch":"伏特替換","Struggle Bug":"蟲之抵抗","Bulldoze":"重踏","Frost Breath":"冰息","Dragon Tail":"龍尾","Work Up":"自我激勵","Electroweb":"電網","Wild Charge":"瘋狂伏特","Drill Run":"直衝鑽","Dual Chop":"二連劈","Heart Stamp":"愛心印章","Horn Leech":"木角","Sacred Sword":"聖劍","Razor Shell":"貝殼刃","Heat Crash":"高溫重壓","Leaf Tornado":"青草攪拌器","Steamroller":"瘋狂滾壓","Cotton Guard":"棉花防守","Night Daze":"暗黑爆破","Psystrike":"精神擊破","Tail Slap":"掃尾拍打","Hurricane":"暴風","Head Charge":"爆炸頭突擊","Gear Grind":"齒輪飛盤","Searing Shot":"火焰彈","Techno Blast":"高科技光炮","Relic Song":"古老之歌","Secret Sword":"神秘之劍","Glaciate":"冰封世界","Bolt Strike":"雷擊","Blue Flare":"青焰","Fiery Dance":"火之舞","Freeze Shock":"冰凍伏特","Ice Burn":"極寒冷焰","Snarl":"大聲咆哮","Icicle Crash":"冰柱墜擊","V-create":"Ｖ熱焰","Fusion Flare":"交錯火焰","Fusion Bolt":"交錯閃電","Flying Press":"飛身重壓","Mat Block":"掀榻榻米","Belch":"打嗝","Rototiller":"耕地","Sticky Web":"黏黏網","Fell Stinger":"致命針刺","Phantom Force":"潛靈奇襲","Trick-or-Treat":"萬聖夜","Noble Roar":"戰吼","Ion Deluge":"等離子浴","Parabolic Charge":"拋物面充電","Forest’s Curse":"森林詛咒","Petal Blizzard":"落英繽紛","Freeze-Dry":"冷凍乾燥","Disarming Voice":"魅惑之聲","Parting Shot":"拋下狠話","Topsy-Turvy":"顛倒","Draining Kiss":"吸取之吻","Crafty Shield":"戲法防守","Flower Shield":"鮮花防守","Grassy Terrain":"青草場地","Misty Terrain":"薄霧場地","Electrify":"輸電","Play Rough":"嬉鬧","Fairy Wind":"妖精之風","Moonblast":"月亮之力","Boomburst":"爆音波","Fairy Lock":"妖精之鎖","King’s Shield":"王者盾牌","Play Nice":"和睦相處","Confide":"密語","Diamond Storm":"鑽石風暴","Steam Eruption":"蒸汽爆炸","Hyperspace Hole":"異次元洞","Water Shuriken":"飛水手裡劍","Mystical Fire":"魔法火焰","Spiky Shield":"尖刺防守","Aromatic Mist":"芳香薄霧","Eerie Impulse":"怪異電波","Venom Drench":"毒液陷阱","Powder":"粉塵","Geomancy":"大地掌控","Magnetic Flux":"磁場操控","Happy Hour":"歡樂時光","Electric Terrain":"電氣場地","Dazzling Gleam":"魔法閃耀","Celebrate":"慶祝","Hold Hands":"牽手","Baby-Doll Eyes":"圓瞳","Nuzzle":"蹭蹭臉頰","Hold Back":"手下留情","Infestation":"死纏爛打","Power-Up Punch":"增強拳","Oblivion Wing":"死亡之翼","Thousand Arrows":"千箭齊發","Thousand Waves":"千波激盪","Land’s Wrath":"大地神力","Light of Ruin":"破滅之光","Origin Pulse":"根源波動","Precipice Blades":"斷崖之劍","Dragon Ascent":"畫龍點睛","Hyperspace Fury":"異次元猛攻","Breakneck Blitz":"究極無敵大衝撞","All-Out Pummeling":"全力無雙激烈拳","Supersonic Skystrike":"極速俯衝轟烈撞","Acid Downpour":"強酸劇毒滅絕雨","Tectonic Rage":"地隆嘯天大終結","Continental Crush":"毀天滅地巨岩墜","Savage Spin-Out":"絕對捕食迴旋斬","Never-Ending Nightmare":"無盡暗夜之誘惑","Corkscrew Crash":"超絕螺旋連擊","Inferno Overdrive":"超強極限爆焰彈","Hydro Vortex":"超級水流大漩渦","Bloom Doom":"絢爛繽紛花怒放","Gigavolt Havoc":"終極伏特狂雷閃","Shattered Psyche":"至高精神破壞波","Subzero Slammer":"激狂大地萬里冰","Devastating Drake":"究極巨龍震天地","Black Hole Eclipse":"黑洞吞噬萬物滅","Twinkle Tackle":"可愛星星飛天撞","Catastropika":"皮卡皮卡必殺擊","Shore Up":"集沙","First Impression":"迎頭一擊","Baneful Bunker":"碉堡","Spirit Shackle":"縫影","Darkest Lariat":"ＤＤ金勾臂","Sparkling Aria":"泡影的詠歎調","Ice Hammer":"冰錘","Floral Healing":"花療","High Horsepower":"十萬馬力","Strength Sap":"吸取力量","Solar Blade":"日光刃","Leafage":"樹葉","Spotlight":"聚光燈","Toxic Thread":"毒絲","Laser Focus":"磨礪","Gear Up":"輔助齒輪","Throat Chop":"地獄突刺","Pollen Puff":"花粉團","Anchor Shot":"擲錨","Psychic Terrain":"精神場地","Lunge":"猛撲","Fire Lash":"火焰鞭","Power Trip":"囂張","Burn Up":"燃盡","Speed Swap":"速度互換","Smart Strike":"修長之角","Purify":"淨化","Revelation Dance":"覺醒之舞","Core Enforcer":"核心懲罰者","Trop Kick":"熱帶踢","Instruct":"號令","Beak Blast":"鳥嘴加農炮","Clanging Scales":"鱗片噪音","Dragon Hammer":"龍錘","Brutal Swing":"狂舞揮打","Aurora Veil":"極光幕","Sinister Arrow Raid":"遮天蔽日暗影箭","Malicious Moonsault":"極惡飛躍粉碎擊","Oceanic Operetta":"海神莊嚴交響樂","Guardian of Alola":"巨人衛士・阿羅拉","Soul-Stealing 7-Star Strike":"七星奪魂腿","Stoked Sparksurfer":"駕雷馭電戲衝浪","Pulverizing Pancake":"認真起來大爆擊","Extreme Evoboost":"九彩昇華齊聚頂","Genesis Supernova":"起源超新星大爆炸","Shell Trap":"陷阱甲殼","Fleur Cannon":"花朵加農炮","Psychic Fangs":"精神之牙","Stomping Tantrum":"跺腳","Shadow Bone":"暗影之骨","Accelerock":"衝岩","Liquidation":"水流裂破","Prismatic Laser":"稜鏡鐳射","Spectral Thief":"暗影偷盜","Sunsteel Strike":"流星閃衝","Moongeist Beam":"暗影之光","Tearful Look":"淚眼汪汪","Zing Zap":"麻麻刺刺","Nature’s Madness":"自然之怒","Multi-Attack":"多屬性攻擊","10,000,000 Volt Thunderbolt":"千萬伏特","Mind Blown":"驚爆大頭","Plasma Fists":"等離子閃電拳","Photon Geyser":"光子噴湧","Light That Burns the Sky":"焚天滅世熾光爆","Searing Sunraze Smash":"日光迴旋下蒼穹","Menacing Moonraze Maelstrom":"月華飛濺落靈霄","Let’s Snuggle Forever":"親密無間大亂揍","Splintered Stormshards":"狼嘯石牙颶風暴","Clangorous Soulblaze":"熾魂熱舞烈音爆","Zippy Zap":"電電加速","Splishy Splash":"滔滔衝浪","Floaty Fall":"飄飄墜落","Pika Papow":"閃閃雷光","Bouncy Bubble":"活活氣泡","Buzzy Buzz":"麻麻電擊","Sizzly Slide":"熊熊火爆","Glitzy Glow":"嘩嘩氣場","Baddy Bad":"壞壞領域","Sappy Seed":"茁茁轟炸","Freezy Frost":"冰冰霜凍","Sparkly Swirl":"亮亮風暴","Veevee Volley":"砰砰擊破","Double Iron Bash":"鋼拳雙擊","Max Guard":"極巨防壁","Dynamax Cannon":"極巨炮","Snipe Shot":"狙擊","Jaw Lock":"緊咬不放","Stuff Cheeks":"大快朵頤","No Retreat":"背水一戰","Tar Shot":"瀝青射擊","Magic Powder":"魔法粉","Dragon Darts":"龍箭","Teatime":"茶會","Octolock":"蛸固","Bolt Beak":"電喙","Fishious Rend":"鰓咬","Court Change":"換場","Max Flare":"極巨火爆","Max Flutterby":"極巨蟲蠱","Max Lightning":"極巨閃電","Max Strike":"極巨攻擊","Max Knuckle":"極巨拳鬥","Max Phantasm":"極巨幽魂","Max Hailstorm":"極巨寒冰","Max Ooze":"極巨酸毒","Max Geyser":"極巨水流","Max Airstream":"極巨飛衝","Max Starfall":"極巨妖精","Max Wyrmwind":"極巨龍騎","Max Mindstorm":"極巨超能","Max Rockfall":"極巨岩石","Max Quake":"極巨大地","Max Darkness":"極巨惡霸","Max Overgrowth":"極巨草原","Max Steelspike":"極巨鋼鐵","Clangorous Soul":"魂舞烈音爆","Body Press":"撲擊","Decorate":"裝飾","Drum Beating":"鼓擊","Snap Trap":"捕獸夾","Pyro Ball":"火焰球","Behemoth Blade":"巨獸斬","Behemoth Bash":"巨獸彈","Aura Wheel":"氣場輪","Breaking Swipe":"廣域破壞","Branch Poke":"木枝突刺","Overdrive":"破音","Apple Acid":"蘋果酸","Grav Apple":"萬有引力","Spirit Break":"靈魂衝擊","Strange Steam":"神奇蒸汽","Life Dew":"生命水滴","Obstruct":"攔堵","False Surrender":"假跪真撞","Meteor Assault":"流星突擊","Eternabeam":"無極光束","Steel Beam":"鐵蹄光線","Expanding Force":"廣域戰力","Steel Roller":"鐵滾輪","Scale Shot":"鱗射","Meteor Beam":"流星光束","Shell Side Arm":"臂貝武器","Misty Explosion":"薄霧炸裂","Grassy Glide":"青草滑梯","Rising Voltage":"電力上升","Terrain Pulse":"大地波動","Skitter Smack":"爬擊","Burning Jealousy":"妒火","Lash Out":"洩憤","Poltergeist":"靈騷","Corrosive Gas":"腐蝕氣體","Coaching":"指導","Flip Turn":"快速折返","Triple Axel":"三旋擊","Dual Wingbeat":"雙翼","Scorching Sands":"熱沙大地","Jungle Healing":"叢林治療","Wicked Blow":"暗冥強擊","Surging Strikes":"水流連打","Thunder Cage":"雷電囚籠","Dragon Energy":"巨龍威能","Freezing Glare":"冰冷視線","Fiery Wrath":"怒火中燒","Thunderous Kick":"雷鳴蹴擊","Glacial Lance":"雪矛","Astral Barrage":"星碎","Eerie Spell":"詭異咒語","Dire Claw":"剋命爪","Psyshield Bash":"屏障猛攻","Power Shift":"力量轉換","Stone Axe":"岩斧","Springtide Storm":"陽春風暴","Mystical Power":"神秘之力","Raging Fury":"大憤慨","Wave Crash":"波動衝","Chloroblast":"葉綠爆震","Mountain Gale":"冰山風","Victory Dance":"勝利之舞","Headlong Rush":"突飛猛撲","Barb Barrage":"毒千針","Esper Wing":"氣場之翼","Bitter Malice":"冤冤相報","Shelter":"閉關","Triple Arrows":"三連箭","Infernal Parade":"群魔亂舞","Ceaseless Edge":"秘劍・千重濤","Bleakwind Storm":"枯葉風暴","Wildbolt Storm":"鳴雷風暴","Sandsear Storm":"熱沙風暴","Lunar Blessing":"新月祈禱","Take Heart":"勇氣填充","Tera Blast":"太晶爆發","Silk Trap":"線阱","Axe Kick":"下壓踢","Last Respects":"掃墓","Lumina Crash":"琉光衝激","Order Up":"上菜","Jet Punch":"噴射拳","Spicy Extract":"辣椒精華","Spin Out":"疾速轉輪","Population Bomb":"鼠數兒","Ice Spinner":"冰旋","Glaive Rush":"巨劍突擊","Revival Blessing":"復生祈禱","Salt Cure":"鹽醃","Triple Dive":"三連鑽","Mortal Spin":"晶光轉轉","Doodle":"描繪","Fillet Away":"甩肉","Kowtow Cleave":"仆斬","Flower Trick":"千變萬花","Torch Song":"閃焰高歌","Aqua Step":"流水旋舞","Raging Bull":"怒牛","Make It Rain":"淘金潮","Psyblade":"精神劍","Hydro Steam":"水蒸氣","Ruination":"大災難","Collision Course":"全開猛撞","Electro Drift":"閃電猛衝","Shed Tail":"斷尾","Chilly Reception":"冷笑話","Tidy Up":"大掃除","Snowscape":"雪景","Pounce":"蟲撲","Trailblaze":"起草","Chilling Water":"潑冷水","Hyper Drill":"強力鑽","Twin Beam":"雙光束","Rage Fist":"憤怒之拳","Armor Cannon":"鎧農炮","Bitter Blade":"悔念劍","Double Shock":"電光雙擊","Gigaton Hammer":"巨力錘","Comeuppance":"復仇","Aqua Cutter":"水波刀","Blazing Torque":"灼熱暴衝","Wicked Torque":"黑暗暴衝","Noxious Torque":"劇毒暴衝","Combat Torque":"格鬥暴衝","Magical Torque":"魔法暴衝","Blood Moon":"血月","Matcha Gotcha":"刷刷茶炮","Syrup Bomb":"糖漿炸彈","Ivy Cudgel":"棘藤棒","Electro Shot":"電光束","Tera Starstorm":"晶光星群","Fickle Beam":"隨機光","Burning Bulwark":"火焰守護","Thunderclap":"迅雷","Mighty Cleave":"強刃攻擊","Tachyon Cutter":"迅子利刃","Hard Press":"硬壓","Dragon Cheer":"龍聲鼓舞","Alluring Voice":"魅誘之聲","Temper Flare":"豁出去","Supercell Slam":"閃電強襲","Psychic Noise":"精神噪音","Upper Hand":"快手還擊","Malignant Chain":"邪毒鎖鏈","Nihil Light":"歸無之光","Shadow Rush":"黑暗猛撞","Shadow Blast":"黑暗氣旋","Shadow Blitz":"黑暗突擊","Shadow Bolt":"黑暗十萬伏特","Shadow Break":"黑暗碎擊","Shadow Chill":"黑暗急凍","Shadow End":"黑暗終結","Shadow Fire":"黑暗烈焰","Shadow Rave":"黑暗狂歡","Shadow Storm":"黑暗暴風","Shadow Wave":"黑暗波動","Shadow Down":"黑暗降防","Shadow Half":"黑暗半減","Shadow Hold":"黑暗束縛","Shadow Mist":"黑暗黑霧","Shadow Panic":"黑暗恐慌","Shadow Shed":"黑暗消除","Shadow Sky":"黑暗天空"};
var SHINY_RANGES="1-488,491-492,495-717,719,722-745,747-763,765-770,775-777,779-788,791-800,805-806,808-823,827-828,831-832,837-839,840-842,848-851,854-867,870,872-873,876-877,884,888-889,894-895,899-901,903-904,906-916,919-930,935-939,944-945,948-949,957-962,965-966,968,971-975,977,979-980,982-983,996-1000";

"use strict";
/* ---------- 資料表 ---------- */
var TYPE_ICONS = {a:"⚪",b:"🥊",c:"🪽",d:"☠️",e:"🌍",f:"🪨",g:"🐛",h:"👻",i:"⚙️",j:"🔥",k:"💧",l:"🌿",m:"⚡️",n:"🔮",o:"❄️",p:"🐉",q:"😈",r:"🧚"};
var SPECIES = SPECIES_DATA.split(";").map(function(s,i){
  var p = s.split("|");
  return {dex:i+1, en:p[0], zh:p[1], types:p[2]||""};
});
var SHINY = {};
SHINY_RANGES.split(",").forEach(function(r){
  var p=r.split("-"), a=+p[0], b=+(p[1]||p[0]);
  for(var i=a;i<=b;i++) SHINY[i]=true;
});
function normName(s){
  /* 先拆掉重音符號再比對：報怪常寫 Flabebe（無 é），資料表是 Flabébé，
     不拆的話 é 會被當分隔符切成 "flab b"，主怪抓不到、進化名被誤當主怪 */
  return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/['’‘]/g,"").replace(/♀/g," female ").replace(/♂/g," male ")
    .replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
}
var SPECIES_BY_NORM = {};
SPECIES.forEach(function(sp){
  SPECIES_BY_NORM[normName(sp.en)] = sp;
});
/* Pokedex100 等頻道用 slug 寫法 Nidoran-f／Nidoran-m（正規化後
   "nidoran f"／"nidoran m"），不是資料表的 Nidoran♀／Nidoran♂
   （"nidoran female"／"nidoran male"）；裸 Nidoran 照舊歸尼多蘭。
   別名要同時進 SPECIES_BY_NORM（行首判斷）與主怪搜尋鍵
   （findSpecies），只加前者主怪還是抓不到、整筆被當閒聊丟掉 */
var SPECIES_ALIASES = [
  ["nidoran female", SPECIES[28]],
  ["nidoran f", SPECIES[28]],
  ["nidoran male", SPECIES[31]],
  ["nidoran m", SPECIES[31]],
  ["nidoran", SPECIES[28]]
];
SPECIES_ALIASES.forEach(function(a){ SPECIES_BY_NORM[a[0]] = a[1]; });
var SPECIES_SEARCH_KEYS = SPECIES.map(function(sp){
  return {sp:sp, key:normName(sp.en)};
}).concat(SPECIES_ALIASES.map(function(a){
  return {sp:a[1], key:a[0]};
}));
var MOVE_BY_NORM = {};
Object.keys(MOVE_DATA).forEach(function(k){ MOVE_BY_NORM[normName(k)] = MOVE_DATA[k]; });
/* GO 專用／別名招式 */
var MOVE_ALIAS = {
  "land s wrath":"大地神力","lands wrath":"大地神力",
  "sand attack":"潑沙","lock on":"鎖定","weather ball":"氣象球",
  "hidden power":"覺醒力量","return":"報恩","frustration":"遷怒","struggle":"掙扎",
  "psystrike":"精神擊破","sacred sword":"聖劍","techno blast":"高科技光炮",
  "aeroblast":"氣旋攻擊","origin pulse":"根源波動","precipice blades":"斷崖之劍",
  "dragon ascent":"畫龍點睛","oblivion wing":"死亡之翼","thousand arrows":"千箭齊發",
  "thousand waves":"千波激盪","core enforcer":"核心懲罰者","fleur cannon":"花朵加農炮",
  "multi attack":"多屬性攻擊","prismatic laser":"稜鏡鐳射","spectral thief":"暗影偷盜",
  "sunsteel strike":"流星閃衝","moongeist beam":"暗影之光","photon geyser":"光子噴湧",
  "plasma fists":"等離子閃電拳","mind blown":"驚爆大頭","double iron bash":"鋼拳雙擊",
  "dynamax cannon":"極巨炮","eternabeam":"無極光束","behemoth blade":"巨獸斬",
  "behemoth bash":"巨獸彈","glacial lance":"雪矛","astral barrage":"星碎",
  "wicked blow":"暗冥強擊","surging strikes":"水流連打","sparkling aria":"泡影的詠歎調",
  "shadow bone":"暗影之骨","aura wheel":"氣場輪","flying press":"飛身重壓",
  "v create":"Ｖ熱焰","freeze shock":"冰凍伏特","ice burn":"極寒冷焰",
  "secret sword":"神秘之劍","relic song":"古老之歌","nature s madness":"自然之怒",
  "natures madness":"自然之怒","trailblaze":"起草","chilling water":"潑冷水",
  "raging bull":"怒牛","order up":"上菜","ivy cudgel":"棘藤棒",
  "matcha gotcha":"刷刷茶炮","syrup bomb":"糖漿炸彈","burning bulwark":"火焰守護",
  "thunderclap":"迅雷","mighty cleave":"強刃攻擊","tachyon cutter":"迅子利刃",
  "hard press":"硬壓","dragon cheer":"龍聲鼓舞","alluring voice":"魅誘之聲",
  "temper flare":"豁出去","supercell slam":"閃電強襲","psychic noise":"精神噪音",
  "upper hand":"快手還擊","malignant chain":"邪毒鎖鏈","fickle beam":"隨機光",
  "burning jealousy":"妒火","lash out":"洩憤","poltergeist":"靈騷",
  "corrosive gas":"腐蝕氣體","coaching":"指導","flip turn":"快速折返",
  "triple axel":"三旋擊","dual wingbeat":"雙翼","scorching sands":"熱沙大地",
  "jungle healing":"叢林治療","surging strikes":"水流連打","thunderous kick":"雷鳴蹴擊",
  "dragon darts":"龍箭","bolt beak":"電喙","fishious rend":"鰓咬",
  "apple acid":"蘋果酸","grav apple":"萬有引力","spirit break":"靈魂衝擊",
  "strange steam":"神奇蒸汽","life dew":"生命水滴","obstruct":"攔堵",
  "false surrender":"假跪真撞","meteor assault":"流星突擊","eternabeam":"無極光束",
  "steel beam":"鐵蹄光線","expanding force":"廣域戰力","steel roller":"鐵滾輪",
  "scale shot":"鱗射","meteor beam":"流星光束","shell side arm":"臂貝武器",
  "misty explosion":"薄霧炸裂","grassy glide":"青草滑梯","rising voltage":"電力上升",
  "terrain pulse":"大地波動","skitter smack":"爬擊","burning jealousy":"妒火",
  "lash out":"洩憤","flip turn":"快速折返","triple axel":"三旋擊"
};
Object.keys(MOVE_ALIAS).forEach(function(k){ if(!MOVE_BY_NORM[k]) MOVE_BY_NORM[k]=MOVE_ALIAS[k]; });
/* GO 專用／本傳表沒有的招式：超極巨招式、極巨回復等（繁中依 GO 官方名） */
MOVE_BY_NORM["gulp missile"]="一口飛彈";
MOVE_BY_NORM["pyroball"]="火焰球";
MOVE_BY_NORM["vice grip"]="夾住";
MOVE_BY_NORM["max spirit"]="極巨回復";
MOVE_BY_NORM["max attack"]="極巨攻擊";
MOVE_BY_NORM["max behemoth blade"]="巨獸斬";
MOVE_BY_NORM["max behemoth bash"]="巨獸彈";
MOVE_BY_NORM["max dynamax cannon"]="極巨炮";
[["g max vine lash","超極巨灰飛鞭滅"],["g max wildfire","超極巨地獄滅焰"],
 ["g max cannonade","超極巨水砲轟滅"],["g max befuddle","超極巨蝶影蠱惑"],
 ["g max volt crash","超極巨萬雷轟頂"],["g max gold rush","超極巨特大金幣"],
 ["g max chi strike","超極巨會心一擊"],["g max terror","超極巨幻影幽魂"],
 ["g max foam burst","超極巨激漩泡渦"],["g max resonance","超極巨極光旋律"],
 ["g max cuddle","超極巨熱情擁抱"],["g max replenish","超極巨資源再生"],
 ["g max malodor","超極巨臭氣沖天"],["g max meltdown","超極巨液金熔擊"],
 ["g max drum solo","超極巨狂擂亂打"],["g max fireball","超極巨破陣火球"],
 ["g max hydrosnipe","超極巨狙擊神射"],["g max wind rage","超極巨旋風襲捲"],
 ["g max gravitas","超極巨天道七星"],["g max stonesurge","超極巨岩陣以待"],
 ["g max volcalith","超極巨炎石噴發"],["g max tartness","超極巨酸不溜丟"],
 ["g max sweetness","超極巨瓊漿玉液"],["g max sandblast","超極巨沙塵漫天"],
 ["g max stun shock","超極巨異毒電場"],["g max centiferno","超極巨百火焚野"],
 ["g max smite","超極巨天譴雷誅"],["g max snooze","超極巨睡魔降臨"],
 ["g max finale","超極巨幸福圓滿"],["g max steelsurge","超極巨鋼鐵陣法"],
 ["g max depletion","超極巨劣化衰變"],["g max one blow","超極巨奪命一擊"],
 ["g max rapid flow","超極巨流水連擊"]
].forEach(function(p){ MOVE_BY_NORM[p[0]]=p[1]; });
/* 屬性變體招式：Weather Ball Ice、Weather Ball (Ice)、Hidden Power Fighting、
   Techno Blast (Fire)、Aura Wheel Dark … 一律翻成「招式名（屬性）」 */
var MOVE_TYPE_ZH={normal:"一般",fire:"火",water:"水",electric:"電",grass:"草",ice:"冰",
  fighting:"格鬥",poison:"毒",ground:"地面",flying:"飛行",psychic:"超能力",bug:"蟲",
  rock:"岩石",ghost:"幽靈",dragon:"龍",dark:"惡",steel:"鋼",fairy:"妖精"};
["weather ball","hidden power","techno blast","aura wheel","multi attack","judgment",
 "terrain pulse","revelation dance","natural gift","ivy cudgel","raging bull"].forEach(function(base){
  if(!MOVE_BY_NORM[base]) return;
  Object.keys(MOVE_TYPE_ZH).forEach(function(t){
    MOVE_BY_NORM[base+" "+t]=MOVE_BY_NORM[base]+"（"+MOVE_TYPE_ZH[t]+"）";
  });
});
/* 驅動卡／形態寫法：Techno Blast Burn、Raging Bull Blaze、Ivy Cudgel Wellspring … */
[["techno blast burn","高科技光炮（火）"],["techno blast chill","高科技光炮（冰）"],
 ["techno blast douse","高科技光炮（水）"],["techno blast shock","高科技光炮（電）"],
 ["raging bull combat","怒牛（格鬥）"],["raging bull blaze","怒牛（火）"],
 ["raging bull aqua","怒牛（水）"],["ivy cudgel hearthflame","棘藤棒（火）"],
 ["ivy cudgel wellspring","棘藤棒（水）"],["ivy cudgel cornerstone","棘藤棒（岩石）"]
].forEach(function(p){ MOVE_BY_NORM[p[0]]=p[1]; });
/* 連寫寫法（Pyroball、Solarbeam）也能比對；有歧義的連寫不收 */
var MOVE_BY_NOSPACE={};
Object.keys(MOVE_BY_NORM).forEach(function(k){
  var ns=k.replace(/ /g,"");
  if(ns in MOVE_BY_NOSPACE){ if(MOVE_BY_NOSPACE[ns]!==MOVE_BY_NORM[k]) MOVE_BY_NOSPACE[ns]=null; }
  else MOVE_BY_NOSPACE[ns]=MOVE_BY_NORM[k];
});
/* 已知中文招式名集合：招式行中英混合（如「細雪 / Weather Ball Ice」）時，
   中文那側直接辨識保留，英文那側照常翻譯 */
var MOVE_ZH_SET={};
Object.keys(MOVE_BY_NORM).forEach(function(k){ MOVE_ZH_SET[MOVE_BY_NORM[k]]=true; });
var MOVE_ZH_ALIAS={"冰焰":"極寒冷焰","一口導彈":"一口飛彈","逆麟":"逆鱗"};
["氣象球","覺醒力量","高科技光炮","氣場輪","多屬性攻擊","制裁光礫","大地波動",
 "覺醒之舞","自然之恩","棘藤棒","怒牛"].forEach(function(base){
  Object.keys(MOVE_TYPE_ZH).forEach(function(t){
    var zh=base+"（"+MOVE_TYPE_ZH[t]+"）";
    MOVE_ZH_ALIAS[base+MOVE_TYPE_ZH[t]]=zh;
    MOVE_ZH_ALIAS[MOVE_TYPE_ZH[t]+"系"+base]=zh;
  });
});
Object.keys(MOVE_ZH_ALIAS).forEach(function(k){ MOVE_ZH_SET[k]=true; });
var MOVE_ZH_LIST=Object.keys(MOVE_ZH_SET).filter(function(z){return z.length>=2;})
  .sort(function(a,b){return b.length-a.length;});
function translateMove(rm){
  var raw=(rm||"").trim().replace(/\s+/g," ");
  var pm=raw.match(/(\+\+?)(?=\s|$|[（(])/)||raw.match(/(\+\+?)\s*$/), plus=pm?pm[1]:"";
  var core=raw.replace(/\+\+?/g,"").replace(/[*＊]+$/,"")
    .replace(/\s*[（(](?:legacy|elite|絕版)[）)]$/i,"").trim();
  var zhCore=core.replace(/\s+/g,"").replace(/\(/g,"（").replace(/\)/g,"）");
  if(MOVE_ZH_ALIAS[zhCore]) return MOVE_ZH_ALIAS[zhCore]+plus;
  if(MOVE_ZH_SET[zhCore]) return zhCore+plus;
  var n=normName(core).replace(/\s+(legacy|elite tm|elite)$/,"").replace(/\s+type$/,"");
  var zh=MOVE_BY_NORM[n]||MOVE_BY_NOSPACE[n.replace(/ /g,"")];
  if(!zh){
    /* 通用屬性後綴：已知招式名＋屬性字（如 Judgment Fire） */
    var parts=n.split(" "), last=parts[parts.length-1];
    if(parts.length>1 && MOVE_TYPE_ZH[last]){
      var b=parts.slice(0,-1).join(" ");
      if(MOVE_BY_NORM[b]) zh=MOVE_BY_NORM[b]+"（"+MOVE_TYPE_ZH[last]+"）";
    }
  }
  return zh?zh+plus:null;
}

/* 招式屬性：與 MOVE_DATA 同順序的屬性代碼（a一般 b格鬥 c飛行 d毒 e地面 f岩石
   g蟲 h幽靈 i鋼 j火 k水 l草 m電 n超能力 o冰 p龍 q惡 r妖精，-未知）；
   輸出時在招式名前加屬性圖示，如 🔥噴射火焰 / 💧水槍 */
var MOVE_TYPES="abaaaajomaaaaaaccacaalababbeaaaaaaaaaaadggaqaaaaaadjjokkkoonkoaccbbbballlalldlllgpjmmmmfeeednnnnnaanhaaaaaaahkannonaaacaahddejkkaaaannabandagacakalanadkaaenfaaaaaaaaabqgahjahaaclbhoabaqradekemahaobeapflarfaaamgiaaaaaaaaajebgpaaqaaiibalrabpkjqnaafhnbkqaaaaajoqqjqabaaamqannaalbnabbaqajnnahqakbagnncajeolaadajkihalqcjafgilankghnbeoklcoiaaplbcedamlknlpfmkincnnbbinkaaccaigbqqqqnanandaaannqalqdnkmjbbfdqqklcggppfbbblceqaqioohmojhenniiacnpmjllfddiifaflcagmlkgggfappnajqlhhqfnnnndignnfbjdginmkjdbdqaaaaaadnbnkanhcibjqcaabajkjlmgeopammepnlbkjlglqnacaijaabomjjooqojjmbbdegghhammllorqqrrrlrmrrrariaafknkjlrmdgrmamraarmagbceeerkecqabcdefghijklmnopqrmegdhqkorellladaiqgingjqjnidaplncppqohqkrhmaanjrnehfknhihamramjmnnihrfpmkcmkmjnqloraiapkqabfnpabmkajgmabhodkcrpnfeqlipbrlljiimplmllrrkqqbpinipfdrlmagjqhdbkocelqkmpnqbohndnafrnjklobednhibhqcmennagbhnpkliaopafkdaaqljkainkqbmaoaoglkanhjjmiqkjqdbralllmapjmfiiprjmnbdp------------------";
var MOVE_TYPE_BY_NORM={};
Object.keys(MOVE_DATA).forEach(function(k,i){
  if(MOVE_TYPES[i] && MOVE_TYPES[i]!=="-") MOVE_TYPE_BY_NORM[normName(k)]=MOVE_TYPES[i];
});
/* GO 專用／超極巨招式屬性（本傳表沒有的） */
[["gulp missile","k"],["pyroball","j"],["vice grip","a"],["max spirit","a"],
 ["max attack","a"],["max behemoth blade","i"],["max behemoth bash","i"],
 ["max dynamax cannon","p"],
 ["g max vine lash","l"],["g max wildfire","j"],["g max cannonade","k"],
 ["g max befuddle","g"],["g max volt crash","m"],["g max gold rush","a"],
 ["g max chi strike","b"],["g max terror","h"],["g max foam burst","k"],
 ["g max resonance","o"],["g max cuddle","r"],["g max replenish","a"],
 ["g max malodor","d"],["g max meltdown","i"],["g max drum solo","l"],
 ["g max fireball","j"],["g max hydrosnipe","k"],["g max wind rage","c"],
 ["g max gravitas","n"],["g max stonesurge","f"],["g max volcalith","f"],
 ["g max tartness","l"],["g max sweetness","l"],["g max sandblast","e"],
 ["g max stun shock","d"],["g max centiferno","j"],["g max smite","r"],
 ["g max snooze","q"],["g max finale","r"],["g max steelsurge","i"],
 ["g max depletion","p"],["g max one blow","q"],["g max rapid flow","k"]
].forEach(function(p){ MOVE_TYPE_BY_NORM[p[0]]=p[1]; });
var MOVE_TYPE_LETTER={normal:"a",fighting:"b",flying:"c",poison:"d",ground:"e",
  rock:"f",bug:"g",ghost:"h",steel:"i",fire:"j",water:"k",grass:"l",
  electric:"m",psychic:"n",ice:"o",dragon:"p",dark:"q",fairy:"r"};
var MOVE_TYPE_ZH_LETTER={};
Object.keys(MOVE_TYPE_ZH).forEach(function(t){
  MOVE_TYPE_ZH_LETTER[MOVE_TYPE_ZH[t]]=MOVE_TYPE_LETTER[t];
});
/* 中文招式名 -> 屬性（中英混合招式行用）；屬性變體中文名另外處理 */
var MOVE_ZH_TYPE={};
Object.keys(MOVE_BY_NORM).forEach(function(k){
  var t=MOVE_TYPE_BY_NORM[k];
  if(t && !MOVE_ZH_TYPE[MOVE_BY_NORM[k]]) MOVE_ZH_TYPE[MOVE_BY_NORM[k]]=t;
});
Object.keys(MOVE_ZH_ALIAS).forEach(function(k){
  var t=MOVE_ZH_TYPE[MOVE_ZH_ALIAS[k]];
  if(t && !MOVE_ZH_TYPE[k]) MOVE_ZH_TYPE[k]=t;
});
function moveTypeLetter(rm,zh){
  var core=(rm||"").trim().replace(/\+\+?/g,"").replace(/[*＊]+$/,"")
    .replace(/\s*[（(](?:legacy|elite|絕版)[）)]$/i,"").trim();
  var n=normName(core).replace(/\s+(legacy|elite tm|elite)$/,"").replace(/\s+type$/,"");
  /* 驅動卡／形態寫法 */
  var formType={"techno blast burn":"j","techno blast chill":"o",
    "techno blast douse":"k","techno blast shock":"m",
    "raging bull combat":"b","raging bull blaze":"j","raging bull aqua":"k",
    "ivy cudgel hearthflame":"j","ivy cudgel wellspring":"k",
    "ivy cudgel cornerstone":"f"}[n];
  if(formType) return formType;
  /* 屬性變體：Weather Ball Ice 等，圖示跟變體屬性走 */
  var parts=n.split(" "), last=parts[parts.length-1];
  if(parts.length>1 && MOVE_TYPE_LETTER[last] && MOVE_BY_NORM[parts.slice(0,-1).join(" ")])
    return MOVE_TYPE_LETTER[last];
  if(MOVE_TYPE_BY_NORM[n]) return MOVE_TYPE_BY_NORM[n];
  var ns=n.replace(/ /g,"");
  var nospace=null;
  Object.keys(MOVE_TYPE_BY_NORM).forEach(function(k){
    if(k.replace(/ /g,"")===ns) nospace=MOVE_TYPE_BY_NORM[k];
  });
  if(nospace) return nospace;
  /* 中文輸入：先看變體括號（氣象球（冰）），再查中文名 */
  var zhCore=(zh||core).replace(/\s+/g,"").replace(/\(/g,"（").replace(/\)/g,"）")
    .replace(/\+\+?$/,"");
  var vm=zhCore.match(/（([^）]+)）$/);
  if(vm && MOVE_TYPE_ZH_LETTER[vm[1]]) return MOVE_TYPE_ZH_LETTER[vm[1]];
  if(MOVE_ZH_TYPE[zhCore]) return MOVE_ZH_TYPE[zhCore];
  return null;
}
function decorateMove(rm,zh){
  var t=moveTypeLetter(rm,zh);
  var icon=t?TYPE_ICONS[t]:"";
  return icon?icon+zh:zh;
}

/* 天城文音譯（常見怪固定寫法，其餘自動音譯） */
var DEV_OVERRIDE = {
  "Mesprit":"एम्स्प्रिट","Azelf":"एज़ेल्फ़","Uxie":"युक्सी","Gible":"गिब्ल",
  "Lucario":"लुकारियो","Cinderace":"सिंडरएस","Crobat":"क्रोबैट","Charizard":"चारिज़ार्ड",
  "Pikachu":"पिकाचू","Mewtwo":"म्यूटू","Mew":"म्यू","Rayquaza":"रेक्वाज़ा",
  "Kyogre":"क्योग्रे","Groudon":"ग्राउडॉन","Dialga":"डियाल्गा","Palkia":"पाल्किया",
  "Giratina":"जिराटीना","Arceus":"आर्सियस","Dragonite":"ड्रैगनाइट","Tyranitar":"टायरैनिटार",
  "Garchomp":"गारचॉम्प","Metagross":"मेटाग्रॉस","Salamence":"सैलामेंस","Hydreigon":"हाइड्राइगॉन",
  "Volcarona":"वोल्कारोना","Zekrom":"ज़ेक्रोम","Reshiram":"रेशिराम","Kyurem":"क्यूरम",
  "Landorus":"लैंडोरस","Thundurus":"थंडरस","Tornadus":"टॉरनेडस","Enamorus":"एनामोरस",
  "Xerneas":"ज़र्नियस","Yveltal":"इवेल्टल","Zygarde":"ज़ाइगार्ड","Solgaleo":"सोल्गैलियो",
  "Lunala":"लुनाला","Necrozma":"नेक्रोज़्मा","Zacian":"ज़ेशियन","Zamazenta":"ज़ामाज़ेंटा",
  "Eternatus":"इटर्नेटस","Urshifu":"उर्शिफू","Calyrex":"कैलिरेक्स","Regigigas":"रेजीगिगास",
  "Heatran":"हीट्रान","Cresselia":"क्रेसेलिया","Darkrai":"डार्कराई","Shaymin":"शेमिन",
  "Manaphy":"मनाफी","Jirachi":"जिराची","Celebi":"सेलेबी","Lugia":"लूगिया","Ho-Oh":"हो-ओह",
  "Suicune":"सुइकून","Raikou":"राइको","Entei":"एंटेई","Articuno":"आर्टिकूनो",
  "Zapdos":"ज़ैप्डोस","Moltres":"मोल्ट्रेस","Snorlax":"स्नोर्लैक्स","Gengar":"गेंगार",
  "Machamp":"मचैम्प","Rhyperior":"राइपेरियर","Togekiss":"टोगेकिस","Mamoswine":"मैमोस्वाइन",
  "Electivire":"इलेक्टिवायर","Magmortar":"मैग्मोर्टार","Roserade":"रोज़रेड",
  "Chandelure":"शैन्डेल्योर","Excadrill":"एक्सकाड्रिल","Conkeldurr":"कंकल्डर",
  "Darmanitan":"डार्मैनिटन","Haxorus":"हैक्सोरस","Terrakion":"टेराकियन","Virizion":"विरिज़ियन",
  "Cobalion":"कोबैलियन","Keldeo":"केल्डियो","Genesect":"जेनेसेक्ट","Greninja":"ग्रेनिंजा",
  "Talonflame":"टैलेनफ्लेम","Aegislash":"एजिस्लैश","Goodra":"गुड्रा","Noivern":"नॉइवर्न",
  "Decidueye":"डिसिड्यूआई","Incineroar":"इन्सिनरोर","Primarina":"प्राइमारिना",
  "Rillaboom":"रिल्लाबूम","Inteleon":"इंटेलियन","Corviknight":"कोर्विनाइट",
  "Toxtricity":"टॉक्सट्रिसिटी","Dragapult":"ड्रैगापुल्ट","Melmetal":"मेलमेटल",
  "Gardevoir":"गार्डेवॉयर","Gallade":"गैलेड","Blaziken":"ब्लेज़िकेन","Swampert":"स्वैम्पर्ट",
  "Sceptile":"सेप्टाइल","Aggron":"एग्रॉन","Flygon":"फ्लाइगॉन","Milotic":"माइलोटिक",
  "Absol":"एब्सॉल","Gyarados":"ग्याराडोस","Lapras":"लैप्रस","Vaporeon":"वेपोरियन",
  "Jolteon":"जोल्टियॉन","Flareon":"फ्लेयरियॉन","Espeon":"एस्पियॉन","Umbreon":"अम्ब्रियॉन",
  "Leafeon":"लीफियॉन","Glaceon":"ग्लेसियॉन","Sylveon":"सिल्वियॉन","Eevee":"ईवी",
  "Bulbasaur":"बल्बासौर","Venusaur":"वीनसौर","Blastoise":"ब्लास्टॉइस","Alakazam":"अलाकाज़ाम",
  "Golem":"गोलेम","Ampharos":"एम्फेरोस","Heracross":"हेराक्रॉस","Blissey":"ब्लिसी",
  "Sneasel":"स्नीज़ल","Weavile":"वीवाइल","Magnezone":"मैग्नेज़ोन","Tangrowth":"टैंग्रोथ",
  "Porygon-Z":"पोरीगॉन-ज़ेड","Rotom":"रोटॉम","Gallade":"गैलेड","Froslass":"फ्रॉसलैस",
  "Serperior":"सर्पीरियर","Emboar":"एम्बोर","Samurott":"सैमुरॉट","Krookodile":"क्रूकॉडाइल",
  "Zoroark":"ज़ोरोआर्क","Reuniclus":"रियूनिक्लस","Gothitelle":"गॉथिटेल","Ferrothorn":"फेरोथॉर्न",
  "Eelektross":"ईलेक्ट्रॉस","Golurk":"गोलर्क","Bisharp":"बिशार्प","Braviary":"ब्रेवीयरी",
  "Mandibuzz":"मैंडिबज़","Mienshao":"मियेनशाओ","Druddigon":"ड्रडिगॉन","Golurk":"गोलर्क",
  "Chesnaught":"चेसनॉट","Delphox":"डेल्फॉक्स","Diggersby":"डिगर्सबी","Florges":"फ्लॉर्जेस",
  "Flabébé":"फ्लाबेबे","Floette":"फ्लोएट",
  "Pangoro":"पैंगोरो","Malamar":"मैलामार","Barbaracle":"बार्बेरेकल","Dragalge":"ड्रैगाल्ज",
  "Clawitzer":"क्लॉविट्ज़र","Heliolisk":"हेलियोलिस्क","Tyrantrum":"टायरैंट्रम","Aurorus":"ऑरोरस",
  "Hawlucha":"हॉवलूचा","Trevenant":"ट्रेवेनैंट","Gourgeist":"गॉर्गाइस्ट","Avalugg":"एवलग",
  "Toucannon":"टूकैनन","Vikavolt":"विकावोल्ट","Ribombee":"रिबॉम्बी","Bewear":"बिवेयर",
  "Tsareena":"ज़ारीना","Comfey":"कॉम्फे","Oranguru":"ओरांगुरु","Passimian":"पसीमियन",
  "Golisopod":"गोलिसोपोड","Palossand":"पैलोसैंड","Pyukumuku":"प्युकुमुकु","Silvally":"सिल्वैली",
  "Kommo-o":"कोम्मो-ओ","Tapu Koko":"तापु कोको","Tapu Lele":"तापु लेले","Tapu Bulu":"तापु बुलु",
  "Tapu Fini":"तापु फीनी","Nihilego":"निहिलिगो","Buzzwole":"बज़वोल","Pheromosa":"फेरोमोसा",
  "Xurkitree":"ज़र्किट्री","Celesteela":"सेलेस्टीला","Kartana":"कर्ताना","Guzzlord":"गज़लॉर्ड",
  "Naganadel":"नागानाडेल","Stakataka":"स्टाकाटाका","Blacephalon":"ब्लेसफेलॉन","Zeraora":"ज़ेराओरा",
  "Greedent":"ग्रीडेंट","Corviknight":"कोर्विनाइट","Drednaw":"ड्रेडनॉ","Coalossal":"कोलॉसल",
  "Appletun":"एपलटन","Flapple":"फ्लैपल","Sandaconda":"सैंडाकोंडा","Cramorant":"क्रैमोरैंट",
  "Barraskewda":"बैरास्क्यूडा","Obstagoon":"ऑब्स्टागून","Perrserker":"पर्सर्कर","Cursola":"कर्सोला",
  "Sirfetch'd":"सरफेच्ड","Mr. Rime":"मिस्टर राइम","Runerigus":"रूनरिगस","Alcremie":"अलक्रीमी",
  "Falinks":"फैलिंक्स","Pincurchin":"पिनकर्चिन","Snom":"स्नॉम","Frosmoth":"फ्रॉसमॉथ",
  "Stonjourner":"स्टोनजर्नर","Eiscue":"आइसक्यू","Indeedee":"इंडिडी","Morpeko":"मॉर्पेको",
  "Copperajah":"कॉपराजा","Dracozolt":"ड्रैकोज़ोल्ट","Arctozolt":"आर्क्टोज़ोल्ट","Dracovish":"ड्रैकोविश",
  "Arctovish":"आर्क्टोविश","Duraludon":"ड्यूरालुडॉन","Dreepy":"ड्रीपी","Regieleki":"रेजीइलेकी",
  "Regidrago":"रेजीड्रैगो","Glastrier":"ग्लैस्ट्रियर","Spectrier":"स्पेक्ट्रियर","Wyrdeer":"वायर्डियर",
  "Kleavor":"क्लीवर","Ursaluna":"उर्सालूना","Basculegion":"बैस्क्यूलीजियन","Sneasler":"स्नीज़लर",
  "Overqwil":"ओवरक्विल","Meowscarada":"म्याउस्कराडा","Skeledirge":"स्केलेडिर्ज","Quaquaval":"क्वाक्वावल",
  "Pawmot":"पॉमॉट","Maushold":"माउशोल्ड","Dachsbun":"डैक्सबन","Arboliva":"आर्बोलिवा",
  "Garganacl":"गार्गानैकल","Armarouge":"आर्मारूज","Ceruledge":"सेरूलेज","Bellibolt":"बेलीबोल्ट",
  "Kilowattrel":"किलोवाट्रेल","Mabosstiff":"माबॉस्टिफ","Grafaiai":"ग्राफायाई","Brambleghast":"ब्रैम्बलघास्ट",
  "Toedscruel":"टोडस्क्रूएल","Klawf":"क्लॉफ","Scovillain":"स्कोविलेन","Rabsca":"रैब्स्का",
  "Flittle":"फ्लिटल","Espathra":"एस्पाथ्रा","Tinkaton":"टिंकाटन","Wugtrio":"वगट्रियो",
  "Bombirdier":"बॉम्बर्डियर","Palafin":"पैलाफिन","Revavroom":"रेवावरूम","Cyclizar":"साइक्लिज़ार",
  "Orthworm":"ऑर्थवर्म","Glimmora":"ग्लिमोरा","Houndstone":"हाउंडस्टोन","Flamigo":"फ्लैमिगो",
  "Cetitan":"सेटिटन","Veluza":"वेलूज़ा","Dondozo":"डोंडोज़ो","Tatsugiri":"तत्सुगिरी",
  "Annihilape":"एनिहिलेप","Clodsire":"क्लॉडसायर","Farigiraf":"फैरिगिराफ","Dudunsparce":"डडनस्पार्स",
  "Kingambit":"किंगैम्बिट","Great Tusk":"ग्रेट टस्क","Scream Tail":"स्क्रीम टेल","Brute Bonnet":"ब्रूट बोनेट",
  "Flutter Mane":"फ्लटर मेन","Slither Wing":"स्लिदर विंग","Sandy Shocks":"सैंडी शॉक्स",
  "Iron Treads":"आयरन ट्रेड्स","Iron Bundle":"आयरन बंडल","Iron Hands":"आयरन हैंड्स",
  "Iron Jugulis":"आयरन जुगुलिस","Iron Moth":"आयरन मॉथ","Iron Thorns":"आयरन थॉर्न्स",
  "Roaring Moon":"रोरिंग मून","Iron Valiant":"आयरन वैलियंट","Koraidon":"कोराइडॉन","Miraidon":"मिराइडॉन",
  "Walking Wake":"वॉकिंग वेक","Iron Leaves":"आयरन लीव्स","Ogerpon":"ओगरपॉन","Terapagos":"टेरापागोस",
  "Pecharunt":"पेचारंट","Gholdengo":"घोल्डेंगो","Baxcalibur":"बैक्सकैलिबर",
  "Ninetales":"नाइनटेल्स","Jigglypuff":"जिग्लीपफ","Squirtle":"स्क्वर्टल","Charmander":"चारमैंडर",
  "Mr. Mime":"मिस्टर माइम","Mime Jr.":"माइम जूनियर","Type: Null":"टाइप नल","Wooper":"वूपेर","Quagsire":"क्वैगसायर","Azumarill":"अज़ुमारिल","Wigglytuff":"विग्लीटफ","Chansey":"चैंसी","Ditto":"डिट्टो","Porygon":"पोरीगॉन"
};
function devanagari(name){
  if(DEV_OVERRIDE[name]) return DEV_OVERRIDE[name];
  var s = name.toLowerCase().replace(/[^a-z]/g,"");
  if(!s) return "";
  var CONS = {b:"ब",d:"ड",f:"फ",g:"ग",h:"ह",j:"ज",k:"क",l:"ल",m:"म",n:"न",p:"प",r:"र",s:"स",t:"ट",v:"व",w:"व",y:"य",z:"ज़"};
  var MATRA = {a:"ा",e:"े",i:"ि",o:"ो",u:"ु"};
  var INDEP = {a:"अ",e:"ए",i:"इ",o:"ओ",u:"उ"};
  var units=[], i=0;
  while(i<s.length){
    var two=s.substr(i,2), ch=s[i];
    if(two==="ch"){units.push({c:"च"});i+=2;}
    else if(two==="sh"){units.push({c:"श"});i+=2;}
    else if(two==="th"){units.push({c:"थ"});i+=2;}
    else if(two==="ph"){units.push({c:"फ"});i+=2;}
    else if(two==="ck"){units.push({c:"क"});i+=2;}
    else if(two==="qu"){units.push({c:"क्व"});i+=2;}
    else if(two==="gh"){units.push({c:"घ"});i+=2;}
    else if(two==="bh"){units.push({c:"भ"});i+=2;}
    else if(two==="dh"){units.push({c:"ध"});i+=2;}
    else if(two==="kh"){units.push({c:"ख"});i+=2;}
    else if(two==="jh"){units.push({c:"झ"});i+=2;}
    else if(two==="ee"||two==="ea"){units.push({v:"ी",iv:"ई"});i+=2;}
    else if(two==="oo"){units.push({v:"ू",iv:"ऊ"});i+=2;}
    else if(two==="ai"||two==="ay"){units.push({v:"ै",iv:"ऐ"});i+=2;}
    else if(two==="au"||two==="aw"){units.push({v:"ॉ",iv:"ऑ"});i+=2;}
    else if(two==="ou"){units.push({v:"ाउ",iv:"आउ"});i+=2;}
    else if(two==="ow"){units.push({v:"ो",iv:"ओ"});i+=2;}
    else if(two==="ey"){units.push({v:"े",iv:"ए"});i+=2;}
    else if(two==="oy"){units.push({v:"ॉय",iv:"ऑय"});i+=2;}
    else if(two==="ie"){units.push({v:"ी",iv:"ई"});i+=2;}
    else if(two==="ei"){units.push({v:"े",iv:"ए"});i+=2;}
    else if(two==="oa"){units.push({v:"ो",iv:"ओ"});i+=2;}
    else if(two==="ue"||two==="ui"){units.push({v:"ू",iv:"ऊ"});i+=2;}
    else if(ch==="x"){units.push({c:"क्स"});i+=1;}
    else if(ch==="c"){units.push({c:(s[i+1]==="e"||s[i+1]==="i"||s[i+1]==="y")?"स":"क"});i+=1;}
    else if("aeiou".indexOf(ch)>=0){units.push({v:MATRA[ch],iv:INDEP[ch],raw:ch});i+=1;}
    else if(ch==="y" && (i===s.length-1 || "aeiou".indexOf(s[i+1])<0)){units.push({v:"ी",iv:"ई"});i+=1;}
    else if(CONS[ch]){units.push({c:CONS[ch],raw:ch});i+=1;}
    else i+=1;
  }
  /* 字尾 silent e */
  if(units.length>1 && units[units.length-1].raw==="e" && units[units.length-2].c) units.pop();
  var out="";
  for(var u=0;u<units.length;u++){
    var un=units[u], nx=units[u+1];
    if(un.c){
      if(nx && nx.v!==undefined){ out+=un.c+nx.v; u++; }
      else if(nx && nx.c){
        if((un.raw==="n"||un.raw==="m")) out+="ं";
        else out+=un.c+"्";
      }
      else out+=un.c;
    }else{
      var prev=units[u-1];
      if(prev && prev.v!==undefined && un.raw==="o") out+="यो";
      else if(prev && prev.v!==undefined && un.raw==="a") out+="या";
      else out+=un.iv;
    }
  }
  return out;
}


/* 希臘文音譯（第二隻 LINE 機器人專用，2027-01-02 使用者定案：
   第一隻天城文不變、第二隻希臘文；舊格式圓陸鯊 Γκιμπλ）。
   英文名語音轉希臘字母，三湖神固定寫法，常見名覆寫表校正。 */
var GREEK_OVERRIDE = {
  "Uxie":"Γιούξι","Mesprit":"Μέσπριτ","Azelf":"Άζελφ",
  "Gible":"Γκιμπλ","Treecko":"Τρίκο","Grovyle":"Γκρόβαϊλ",
  "Sceptile":"Σέπταϊλ","Pikachu":"Πίκατσου","Raichu":"Ράιτσου",
  "Charizard":"Τσάριζαρντ","Charmander":"Τσαρμάντερ",
  "Charmeleon":"Τσαρμίλιον","Squirtle":"Σκουέρτλ",
  "Bulbasaur":"Μπάλμπασοορ","Ivysaur":"Άιβισοορ","Venusaur":"Βίνουσοορ",
  "Jigglypuff":"Τζίγκλιπαφ","Wigglytuff":"Γουίγκλιταφ",
  "Wooper":"Γούπερ","Quagsire":"Κουάγκσαϊρ","Clodsire":"Κλόντσαϊρ",
  "Mudkip":"Μάντκιπ","Marshtomp":"Μάρστομπ","Swampert":"Σουάμπερτ",
  "Ninetales":"Νάιντεϊλς","Vulpix":"Βάλπιξ","Chansey":"Τσάνσι",
  "Blissey":"Μπλίσι","Ditto":"Ντίτο","Porygon":"Πόριγκον",
  "Mr. Mime":"Μίστερ Μάιμ","Mime Jr.":"Μάιμ Τζούνιορ",
  "Mr. Rime":"Μίστερ Ράιμ","Sirfetch'd":"Σερφέτσντ",
  "Type: Null":"Τάιπ Ναλ","Ho-Oh":"Χόου-Όου","Lugia":"Λούγκια",
  "Mewtwo":"Μιούτου","Mew":"Μιού","Eevee":"Ίβι",
  "Snorlax":"Σνόρλαξ","Dragonite":"Ντράγκονάιτ","Gengar":"Γκένγκαρ",
  "Lucario":"Λουκάριο","Greninja":"Γκρενίντζα","Rowlet":"Ράουλετ",
  "Litten":"Λίτεν","Popplio":"Πόπλιο","Torchic":"Τόρτσικ",
  "Combusken":"Κομπάσκεν","Blaziken":"Μπλέιζικεν",
  "Rolycoly":"Ρόλικολι","Carkol":"Κάρκολ","Coalossal":"Κοουλόσαλ",
  "Tangela":"Τάνγκελα","Tangrowth":"Τάνγκροουθ",
  "Delibird":"Ντέλιμπερντ","Azumarill":"Αζουμαρίλ",
  "Tapu Koko":"Τάπου Κόκο","Tapu Lele":"Τάπου Λέλε",
  "Tapu Bulu":"Τάπου Μπούλου","Tapu Fini":"Τάπου Φίνι",
  "Great Tusk":"Γκρέιτ Τασκ","Scream Tail":"Σκρίμ Τέιλ",
  "Brute Bonnet":"Μπρούτ Μπόνετ","Flutter Mane":"Φλάτερ Μέιν",
  "Slither Wing":"Σλίδερ Γουίνγκ","Sandy Shocks":"Σάντι Σοκς",
  "Iron Treads":"Άιρον Τρεντς","Iron Bundle":"Άιρον Μπάντλ",
  "Iron Hands":"Άιρον Χαντς","Iron Jugulis":"Άιρον Τζάγκιουλς",
  "Iron Moth":"Άιρον Μοθ","Iron Thorns":"Άιρον Θορνς",
  "Roaring Moon":"Ρόρινγκ Μουν","Iron Valiant":"Άιρον Βάλιαντ",
  "Walking Wake":"Γουόκινγκ Γουέικ","Iron Leaves":"Άιρον Λιβς",
  "Kommo-o":"Κόμμο-ο","Flabébé":"Φλαμπεμπέ","Farfetch'd":"Φαρφέτσντ",
  "Nidoran♀":"Νίντοραν","Nidoran♂":"Νίντοραν"
};
function greekWord(w){
  var s=w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z]/g,"");
  if(!s) return "";
  /* 字尾 silent e（Treecko 無、Sceptile 有）：子音+e 結尾先去掉 */
  if(s.length>2 && /[^aeiou]e$/.test(s) && !/(ee|ye)$/.test(s))
    s=s.slice(0,-1);
  var out="", i=0;
  function peek(n){ return s.substr(i,n); }
  while(i<s.length){
    var t3=peek(3), t2=peek(2), ch=s[i], nx=s[i+1]||"";
    if(t3==="tch"){ out+="τσ"; i+=3; }
    else if(t3==="dge"){ out+="τζ"; i+=3; }
    else if(t2==="ch"){ out+="τσ"; i+=2; }
    else if(t2==="sh"){ out+="σ"; i+=2; }
    else if(t2==="th"){ out+="θ"; i+=2; }
    else if(t2==="ph"){ out+="φ"; i+=2; }
    else if(t2==="ck"){ out+="κ"; i+=2; }
    else if(t2==="qu"){ out+="κου"; i+=2; }
    else if(t2==="ng"){ out+=(i+2>=s.length?"νγκ":"νγκ"); i+=2; }
    else if(t2==="nk"){ out+="νκ"; i+=2; }
    else if(t2==="gh"){ i+=2; }
    else if(t2==="ee"||t2==="ea"){ out+="ι"; i+=2; }
    else if(t2==="oo"){ out+="ου"; i+=2; }
    else if(t2==="ai"||t2==="ay"){ out+="εϊ"; i+=2; }
    else if(t2==="au"||t2==="aw"){ out+="ο"; i+=2; }
    else if(t2==="ou"){ out+="ου"; i+=2; }
    else if(t2==="ow"){ out+=(i+2>=s.length?"οου":"άου"); i+=2; }
    else if(t2==="ey"){ out+="εϊ"; i+=2; }
    else if(t2==="oy"){ out+="όι"; i+=2; }
    else if(t2==="ie"){ out+="ι"; i+=2; }
    else if(t2==="ei"){ out+="εϊ"; i+=2; }
    else if(t2==="oa"){ out+="ο"; i+=2; }
    else if(t2==="ue"||t2==="ui"){ out+="ου"; i+=2; }
    else if(t2==="ew"){ out+="ιου"; i+=2; }
    else if(t2==="ia"){ out+="ια"; i+=2; }
    else if(t2==="io"){ out+="ιο"; i+=2; }
    else if(ch==="x"){ out+="ξ"; i+=1; }
    else if(ch==="j"){ out+="τζ"; i+=1; }
    else if(ch==="c"){ out+=("eiy".indexOf(nx)>=0?"σ":"κ"); i+=1; }
    else if(ch==="g"){ out+=("eiy".indexOf(nx)>=0?"τζ":"γκ"); i+=1; }
    else if(ch==="b"){ out+="μπ"; i+=1; }
    else if(ch==="d"){ out+="ντ"; i+=1; }
    else if(ch==="v"){ out+="β"; i+=1; }
    else if(ch==="z"){ out+="ζ"; i+=1; }
    else if(ch==="f"){ out+="φ"; i+=1; }
    else if(ch==="h"){ out+="χ"; i+=1; }
    else if(ch==="k"){ out+="κ"; i+=1; }
    else if(ch==="l"){ out+="λ"; i+=1; }
    else if(ch==="m"){ out+="μ"; i+=1; }
    else if(ch==="n"){ out+="ν"; i+=1; }
    else if(ch==="p"){ out+="π"; i+=1; }
    else if(ch==="r"){ out+="ρ"; i+=1; }
    else if(ch==="s"){ out+="σ"; i+=1; }
    else if(ch==="t"){ out+="τ"; i+=1; }
    else if(ch==="w"){ out+=("aeiou".indexOf(nx)>=0?"ου":"γ"); i+=1; }
    else if(ch==="y"){
      out+=(i===0 && "aeiou".indexOf(nx)>=0)?"γ":"ι"; i+=1;
    }
    else if(ch==="a"){ out+="α"; i+=1; }
    else if(ch==="e"){ out+="ε"; i+=1; }
    else if(ch==="i"){ out+="ι"; i+=1; }
    else if(ch==="o"){ out+="ο"; i+=1; }
    else if(ch==="u"){ out+="α"; i+=1; }
    else i+=1;
    /* 雙子音收成一個（Jigglypuff 的 gg/pp） */
    if(i<s.length && s[i]===s[i-1] && "bcdfgklmnprstvz".indexOf(s[i])>=0
       && !(s[i]==="s" && s[i+1]==="h")) i+=1;
  }
  out=out.replace(/σ(?=$|[^αεηιουωάέήίόύώϊϋ])/g,"ς");
  /* 重音：多音節在第一個母音加 tonos（已有重音不重複） */
  var vowelGroups=out.match(/[αεηιουωάέήίόύώ]+/g)||[];
  if(vowelGroups.length>1 && !/[άέήίόύώ]/.test(out)){
    var accent={α:"ά",ε:"έ",η:"ή",ι:"ί",ο:"ό",υ:"ύ",ω:"ώ"};
    out=out.replace(/[αεηιουω]/,function(m){ return accent[m]||m; });
  }
  return out.charAt(0).toUpperCase()+out.slice(1);
}
function greek(name){
  if(GREEK_OVERRIDE[name]) return GREEK_OVERRIDE[name];
  return String(name||"").split(/(\s+|-)/).map(function(part){
    if(/^\s+$/.test(part)) return " ";
    if(part==="-") return "-";
    return greekWord(part);
  }).join("").trim();
}
function scriptName(name,script){
  return script==="el" ? greek(name) : devanagari(name);
}

/* ---------- 國家座標（座標配對用） ---------- */
var COUNTRY_CENTROID = {
  TW:[23.7,121],JP:[36.2,138.25],KR:[36.5,127.9],CN:[35,105],HK:[22.3,114.2],MO:[22.2,113.5],
  SG:[1.35,103.8],MY:[4.2,102],TH:[15.9,101],VN:[14.1,108.3],PH:[12.9,121.8],ID:[-2.2,118],
  IN:[21.1,78.4],PK:[30,69.3],BD:[23.7,90.4],LK:[7.9,80.7],NP:[28.4,84.1],MM:[21.9,96],
  KH:[12.7,105],LA:[19.9,102.5],AU:[-25.3,133.8],NZ:[-41.8,172.8],US:[39.8,-98.6],CA:[56.1,-106.3],
  MX:[23.6,-102.6],BR:[-10.8,-52.9],AR:[-38.4,-63.6],CL:[-31.8,-70.7],PE:[-9.2,-75],CO:[3.4,-73],
  VE:[7.1,-66.2],EC:[-1.8,-78.2],BO:[-17.1,-64.9],PY:[-23.4,-58.4],UY:[-32.5,-55.8],
  GB:[54.2,-2.9],IE:[53.4,-8.2],FR:[46.6,2.5],DE:[51.1,10.4],NL:[52.2,5.3],BE:[50.6,4.6],
  LU:[49.8,6.1],CH:[46.8,8.2],AT:[47.6,14.1],IT:[42.8,12.8],ES:[40.2,-3.6],PT:[39.6,-8],
  PL:[51.9,19.1],CZ:[49.8,15.5],SK:[48.7,19.7],HU:[47.2,19.5],RO:[45.9,25],BG:[42.7,25.5],
  GR:[39.1,21.8],HR:[45.3,16.4],SI:[46.1,14.8],RS:[44,20.8],BA:[43.9,17.7],AL:[41.2,20],
  MK:[41.6,21.7],ME:[42.7,19.4],DK:[56.3,9.5],SE:[62,15],NO:[64.5,11.5],FI:[63.2,25.9],
  IS:[65,-18.7],EE:[58.6,25],LV:[56.9,24.6],LT:[55.9,23.9],UA:[48.4,31.2],BY:[53.7,27.9],
  RU:[60,90],TR:[38.9,35.2],IL:[31,34.9],AE:[24.2,54.3],SA:[24.6,45.1],QA:[25.3,51.2],
  KW:[29.3,47.5],EG:[26.8,30.8],MA:[31.8,-6],DZ:[28.2,1.7],TN:[33.9,9.6],NG:[9.6,7.5],
  KE:[-0.02,37.9],ZA:[-29,24.7],GH:[7.9,-1.2],ET:[9.1,40.5],TZ:[-6.4,34.9],AO:[-12.3,17.6],
  MZ:[-17.3,35.5],MG:[-19,47],MU:[-20.2,57.5],PR:[18.2,-66.5],DO:[18.7,-70.2],CU:[21.5,-78.7],
  JM:[18.1,-77.3],TT:[10.4,-61.3],BS:[24.2,-78],PA:[8.5,-80.8],CR:[9.7,-84],GT:[15.5,-90.3],
  HN:[15.2,-86.4],SV:[13.8,-88.9],NI:[12.9,-85],BZ:[17.2,-88.7],GY:[5,-59],SR:[4,-56],
  MT:[35.9,14.4],CY:[35,33],GE:[42.3,43.7],AM:[40.1,44.9],AZ:[40.1,47.6],KZ:[48.2,66.9],
  UZ:[41.4,64.6],MN:[46.9,103.8],FJ:[-17.8,178],PG:[-6.3,145],GU:[13.4,144.8],
  /* 太平洋島國／領地（Pokedex100 頻道常見，國家核對與無反查時距離配對用） */
  VU:[-16,167],SB:[-9.6,160],WS:[-13.8,-172],AS:[-14.3,-170.7],TO:[-21.2,-175],
  KI:[1.4,173],TV:[-7.5,177.6],NR:[-0.52,166.9],PW:[7.5,134.6],MH:[7.1,171.3],
  FM:[6.9,158.2],NC:[-21.5,165.5],PF:[-15,-140],MP:[15.2,145.7],CK:[-21.2,-159.8],
  NU:[-19,-169.9],TK:[-9.2,-171.8],WF:[-13.8,-177.2],NF:[-29,168],
  CX:[-10.4,105.7],CC:[-12.2,96.9],
  /* 2026-12-27 補齊：原表缺的國家／領地（顯示國旗與國家核對） */
  AD:[42.5,1.6],MC:[43.7,7.4],LI:[47.2,9.5],SM:[43.9,12.5],VA:[41.9,12.45],XK:[42.6,21.0],MD:[47.4,28.4],FO:[62.0,-6.8],GI:[36.14,-5.35],IM:[54.2,-4.5],JE:[49.2,-2.1],GG:[49.45,-2.6],AX:[60.2,20.0],SJ:[78.2,15.6],GL:[72.0,-40.0],AF:[33.9,67.7],BT:[27.5,90.4],BN:[4.7,114.9],KP:[40.3,127.5],TL:[-8.8,125.7],MV:[3.2,73.2],IR:[32.4,53.7],IQ:[33.2,43.7],JO:[31.2,36.6],LB:[33.9,35.9],SY:[35.0,38.0],YE:[15.6,47.6],OM:[21.5,55.9],BH:[26.0,50.6],PS:[31.9,35.2],KG:[41.2,74.8],TJ:[38.9,71.3],TM:[39.1,59.4],AG:[17.1,-61.8],BB:[13.2,-59.6],DM:[15.4,-61.4],GD:[12.1,-61.7],HT:[18.9,-72.3],KN:[17.3,-62.8],LC:[13.9,-61.0],VC:[13.2,-61.2],AW:[12.5,-69.97],CW:[12.2,-69.0],BQ:[12.2,-68.3],SX:[18.05,-63.05],MF:[18.07,-63.05],GP:[16.2,-61.6],MQ:[14.6,-61.0],GF:[4.0,-53.0],BM:[32.3,-64.8],KY:[19.3,-81.3],TC:[21.8,-71.8],VG:[18.4,-64.6],VI:[18.3,-64.9],AI:[18.2,-63.07],MS:[16.7,-62.2],BL:[17.9,-62.85],PM:[46.8,-56.2],FK:[-51.7,-57.8],GS:[-54.4,-36.6],SH:[-15.96,-5.7],IO:[-6.3,71.9],PN:[-25.07,-130.1],UM:[19.3,166.6],HM:[-53.1,73.5],TF:[-49.3,69.2],BV:[-54.4,3.4],RE:[-21.1,55.5],YT:[-12.8,45.15],EH:[24.2,-12.9],BJ:[9.3,2.6],BW:[-22.3,24.7],BF:[12.2,-1.7],BI:[-3.4,29.9],CV:[16.0,-24.0],CM:[6.0,12.5],CF:[6.6,20.9],TD:[15.5,18.7],KM:[-11.9,43.7],CG:[-0.7,14.9],CD:[-2.9,23.6],CI:[7.6,-5.6],DJ:[11.8,42.6],GQ:[1.5,10.3],ER:[15.2,39.8],SZ:[-26.5,31.5],GA:[-0.8,11.6],GM:[13.4,-15.3],GN:[9.9,-11.8],GW:[11.8,-15.2],LS:[-29.6,28.2],LR:[6.4,-9.3],LY:[26.3,17.2],MW:[-13.3,34.3],ML:[17.6,-2.0],MR:[21.0,-12.9],NA:[-22.6,17.1],NE:[16.6,9.7],RW:[-2.0,30.1],ST:[0.2,6.6],SN:[14.4,-14.5],SC:[-4.7,55.5],SL:[8.5,-11.8],SO:[5.2,46.2],SS:[7.9,30.0],SD:[15.6,30.2],TG:[8.6,1.2],UG:[1.4,32.4],ZM:[-14.0,27.0],ZW:[-19.0,29.9]

};
var COUNTRY_NAME_CODE = {
  "taiwan":"TW","japan":"JP","south korea":"KR","korea":"KR","china":"CN","hong kong":"HK",
  "singapore":"SG","malaysia":"MY","thailand":"TH","vietnam":"VN","philippines":"PH",
  "indonesia":"ID","india":"IN","pakistan":"PK","bangladesh":"BD","sri lanka":"LK","nepal":"NP",
  "myanmar":"MM","cambodia":"KH","laos":"LA","australia":"AU","new zealand":"NZ",
  "united states":"US","usa":"US","us":"US","united states of america":"US","canada":"CA","mexico":"MX",
  "brazil":"BR","argentina":"AR","chile":"CL","peru":"PE","colombia":"CO","venezuela":"VE",
  "ecuador":"EC","bolivia":"BO","paraguay":"PY","uruguay":"UY","united kingdom":"GB","uk":"GB",
  "ireland":"IE","france":"FR","germany":"DE","netherlands":"NL","belgium":"BE","luxembourg":"LU",
  "switzerland":"CH","austria":"AT","italy":"IT","spain":"ES","portugal":"PT","poland":"PL",
  "czech republic":"CZ","czechia":"CZ","slovakia":"SK","hungary":"HU","romania":"RO","bulgaria":"BG",
  "greece":"GR","croatia":"HR","slovenia":"SI","serbia":"RS","bosnia and herzegovina":"BA",
  "albania":"AL","north macedonia":"MK","montenegro":"ME","denmark":"DK","sweden":"SE","norway":"NO",
  "finland":"FI","iceland":"IS","estonia":"EE","latvia":"LV","lithuania":"LT","ukraine":"UA",
  "belarus":"BY","russia":"RU","turkey":"TR","türkiye":"TR","israel":"IL",
  "united arab emirates":"AE","saudi arabia":"SA","qatar":"QA","kuwait":"KW","egypt":"EG",
  "morocco":"MA","algeria":"DZ","tunisia":"TN","nigeria":"NG","kenya":"KE","south africa":"ZA",
  "ghana":"GH","ethiopia":"ET","tanzania":"TZ","angola":"AO","mozambique":"MZ","madagascar":"MG",
  "mauritius":"MU","puerto rico":"PR","dominican republic":"DO","cuba":"CU","jamaica":"JM",
  "trinidad and tobago":"TT","bahamas":"BS","panama":"PA","costa rica":"CR","guatemala":"GT",
  "honduras":"HN","el salvador":"SV","nicaragua":"NI","belize":"BZ","guyana":"GY","suriname":"SR",
  "malta":"MT","cyprus":"CY","georgia":"GE","armenia":"AM","azerbaijan":"AZ","kazakhstan":"KZ",
  "uzbekistan":"UZ","mongolia":"MN","fiji":"FJ","papua new guinea":"PG","guam":"GU",
  /* 太平洋島國／領地：國家段只換國旗、不顯示英文，London（Kiritimati）、
     Christmas Island（KI/CX）、Kingston（NF/JM）等同名地靠國家碼把關 */
  "vanuatu":"VU","solomon islands":"SB","samoa":"WS","american samoa":"AS",
  "tonga":"TO","kiribati":"KI","tuvalu":"TV","nauru":"NR","naoero":"NR","republic of naoero":"NR","republic of nauru":"NR","palau":"PW",
  "marshall islands":"MH","micronesia":"FM","federated states of micronesia":"FM",
  "new caledonia":"NC","nouvelle-calédonie":"NC","nouvelle caledonie":"NC",
  "french polynesia":"PF","polynésie française":"PF","polynesie francaise":"PF",
  "northern mariana islands":"MP","cook islands":"CK","niue":"NU","tokelau":"TK",
  "wallis and futuna":"WF","wallis et futuna":"WF","norfolk island":"NF",
  "christmas island":"CX","cocos keeling islands":"CC","cocos islands":"CC",
  /* 2026-12-27 補齊國家名／當地名／舊名：只有國家段換國旗 */
  "macau":"MO","macao":"MO","andorra":"AD","monaco":"MC","liechtenstein":"LI","san marino":"SM","vatican city":"VA","vatican":"VA","holy see":"VA","kosovo":"XK","moldova":"MD","moldavia":"MD","faroe islands":"FO","faroe":"FO","faeroe islands":"FO","gibraltar":"GI","isle of man":"IM","jersey":"JE","guernsey":"GG","aland":"AX","åland":"AX","aland islands":"AX","svalbard":"SJ","greenland":"GL","kalaallit nunaat":"GL","afghanistan":"AF","bhutan":"BT","brunei":"BN","brunei darussalam":"BN","north korea":"KP","korea north":"KP","dprk":"KP","timor leste":"TL","east timor":"TL","timor-leste":"TL","maldives":"MV","iran":"IR","persia":"IR","iraq":"IQ","jordan":"JO","lebanon":"LB","syria":"SY","syrian arab republic":"SY","yemen":"YE","oman":"OM","bahrain":"BH","palestine":"PS","palestinian territory":"PS","kyrgyzstan":"KG","kirghizia":"KG","tajikistan":"TJ","turkmenistan":"TM","antigua and barbuda":"AG","barbados":"BB","dominica":"DM","grenada":"GD","haiti":"HT","haïti":"HT","saint kitts and nevis":"KN","st kitts and nevis":"KN","saint lucia":"LC","st lucia":"LC","saint vincent and the grenadines":"VC","st vincent and the grenadines":"VC","aruba":"AW","curacao":"CW","curaçao":"CW","bonaire":"BQ","bonaire sint eustatius and saba":"BQ","caribbean netherlands":"BQ","sint maarten":"SX","saint martin":"MF","st martin":"MF","guadeloupe":"GP","martinique":"MQ","french guiana":"GF","guyane":"GF","bermuda":"BM","cayman islands":"KY","turks and caicos":"TC","turks and caicos islands":"TC","british virgin islands":"VG","virgin islands british":"VG","us virgin islands":"VI","u.s. virgin islands":"VI","virgin islands us":"VI","united states virgin islands":"VI","anguilla":"AI","montserrat":"MS","saint barthelemy":"BL","saint barthélemy":"BL","st barts":"BL","saint pierre and miquelon":"PM","st pierre and miquelon":"PM","falkland islands":"FK","falklands":"FK","islas malvinas":"FK","south georgia":"GS","south georgia and the south sandwich islands":"GS","saint helena":"SH","st helena":"SH","british indian ocean territory":"IO","diego garcia":"IO","pitcairn":"PN","pitcairn islands":"PN","us minor outlying islands":"UM","united states minor outlying islands":"UM","heard island and mcdonald islands":"HM","french southern and antarctic lands":"TF","kerguelen":"TF","bouvet island":"BV","reunion":"RE","réunion":"RE","mayotte":"YT","western sahara":"EH","benin":"BJ","bénin":"BJ","botswana":"BW","burkina faso":"BF","burundi":"BI","cabo verde":"CV","cape verde":"CV","cameroon":"CM","cameroun":"CM","central african republic":"CF","centrafrique":"CF","chad":"TD","tchad":"TD","comoros":"KM","comores":"KM","republic of the congo":"CG","congo republic":"CG","congo brazzaville":"CG","democratic republic of the congo":"CD","dr congo":"CD","drc":"CD","congo kinshasa":"CD","zaire":"CD","cote divoire":"CI","côte d'ivoire":"CI","ivory coast":"CI","djibouti":"DJ","equatorial guinea":"GQ","guinea ecuatorial":"GQ","eritrea":"ER","eswatini":"SZ","swaziland":"SZ","gabon":"GA","gambia":"GM","the gambia":"GM","guinea":"GN","guinée":"GN","guinea bissau":"GW","guiné bissau":"GW","lesotho":"LS","liberia":"LR","libya":"LY","malawi":"MW","mali":"ML","mauritania":"MR","mauritanie":"MR","namibia":"NA","niger":"NE","rwanda":"RW","sao tome and principe":"ST","são tomé and príncipe":"ST","senegal":"SN","sénégal":"SN","seychelles":"SC","sierra leone":"SL","somalia":"SO","south sudan":"SS","sudan":"SD","togo":"TG","uganda":"UG","zambia":"ZM","zimbabwe":"ZW","deutschland":"DE","österreich":"AT","osterreich":"AT","schweiz":"CH","suisse":"CH","svizzera":"CH","helvetia":"CH","españa":"ES","espana":"ES","italia":"IT","polska":"PL","česko":"CZ","cesko":"CZ","česká republika":"CZ","slovensko":"SK","magyarország":"HU","magyarorszag":"HU","hrvatska":"HR","slovenija":"SI","srbija":"RS","crna gora":"ME","shqipëria":"AL","shqiperia":"AL","eesti":"EE","latvija":"LV","lietuva":"LT","suomi":"FI","sverige":"SE","norge":"NO","danmark":"DK","nederland":"NL","belgië":"BE","belgie":"BE","belgique":"BE","belgien":"BE","luxemburg":"LU","lëtzebuerg":"LU","éire":"IE","eire":"IE","république française":"FR","ellada":"GR","hellas":"GR","românia":"RO","balgariya":"BG","ukraina":"UA","rossiya":"RU","turkiye":"TR","brasil":"BR","méxico":"MX","estados unidos mexicanos":"MX","perú":"PE","panamá":"PA","república dominicana":"DO","nihon":"JP","nippon":"JP","zhongguo":"CN","peoples republic of china":"CN","republic of china":"TW","hanguk":"KR","republic of korea":"KR","viet nam":"VN","republik indonesia":"ID","pilipinas":"PH","burma":"MM","kampuchea":"KH","lao pdr":"LA","ceylon":"LK","aotearoa":"NZ","misr":"EG","maroc":"MA","algerie":"DZ","algérie":"DZ","tunisie":"TN","great britain":"GB","britain":"GB","ísland":"IS","kypros":"CY","kibris":"CY","sakartvelo":"GE","hayastan":"AM","ozbekiston":"UZ","mongol uls":"MN","viti":"FJ"

};
function flagEmoji(code){
  if(!code || code.length!==2) return "";
  return String.fromCodePoint(0x1F1E6+code.charCodeAt(0)-65, 0x1F1E6+code.charCodeAt(1)-65);
}
function codeFromFlag(flag){
  var cp=[...flag].map(function(c){return c.codePointAt(0);});
  if(cp.length>=2 && cp[0]>=0x1F1E6 && cp[0]<=0x1F1FF)
    return String.fromCharCode(cp[0]-0x1F1E6+65)+String.fromCharCode(cp[1]-0x1F1E6+65);
  return null;
}
/* 地點規則：只有國家名改成國旗 emoji、不顯示國家英文名；
   其他地名先保留英文原文供配對核對、不翻中文，顯示時由
   shortenPlaceName 縮成小地名＋城市最多兩段。
   placeClean 把「Ubud, Bali, Indonesia」整理成 {city:"Ubud, Bali", code:"ID"}、
   「Asker, Akershus, Norway」→ {city:"Asker, Akershus", code:"NO"}、
   「Spennymoor, England, United Kingdom」→ {city:"Spennymoor, England", code:"GB"}；
   國家在前／破折號／括號／無逗號寫法也一樣，只拿掉國家名那一段。
   只有國家名時 city 留空，之後依座標查英文城市。 */
var ZH_COUNTRY_CODE = {
  "台灣":"TW","臺灣":"TW","日本":"JP","韓國":"KR","南韓":"KR","中國":"CN","香港":"HK",
  "新加坡":"SG","馬來西亞":"MY","泰國":"TH","越南":"VN","菲律賓":"PH","印度尼西亞":"ID",
  "印尼":"ID","印度":"IN","澳洲":"AU","澳大利亞":"AU","紐西蘭":"NZ","美國":"US","加拿大":"CA",
  "墨西哥":"MX","巴西":"BR","阿根廷":"AR","智利":"CL","英國":"GB","愛爾蘭":"IE","法國":"FR",
  "德國":"DE","荷蘭":"NL","比利時":"BE","瑞士":"CH","奧地利":"AT","義大利":"IT","西班牙":"ES",
  "葡萄牙":"PT","波蘭":"PL","希臘":"GR","瑞典":"SE","挪威":"NO","芬蘭":"FI","丹麥":"DK",
  "俄羅斯":"RU","土耳其":"TR","以色列":"IL","埃及":"EG","南非":"ZA","肯亞":"KE",
  "澳門":"MO","文萊":"BN","不丹":"BT","阿富汗":"AF","伊朗":"IR","伊拉克":"IQ","約旦":"JO","黎巴嫩":"LB","敘利亞":"SY","葉門":"YE","阿曼":"OM","巴林":"BH","巴勒斯坦":"PS","北韓":"KP","朝鮮":"KP","東帝汶":"TL","馬爾地夫":"MV","蒙古":"MN","哈薩克":"KZ","烏茲別克":"UZ","吉爾吉斯":"KG","塔吉克":"TJ","土庫曼":"TM","喬治亞":"GE","亞美尼亞":"AM","亞塞拜然":"AZ","烏克蘭":"UA","白俄羅斯":"BY","立陶宛":"LT","拉脫維亞":"LV","愛沙尼亞":"EE","冰島":"IS","捷克":"CZ","斯洛伐克":"SK","匈牙利":"HU","羅馬尼亞":"RO","保加利亞":"BG","克羅埃西亞":"HR","斯洛維尼亞":"SI","塞爾維亞":"RS","波士尼亞":"BA","阿爾巴尼亞":"AL","北馬其頓":"MK","蒙特內哥羅":"ME","摩爾多瓦":"MD","安道爾":"AD","摩納哥":"MC","列支敦斯登":"LI","聖馬利諾":"SM","梵蒂岡":"VA","馬爾他":"MT","賽普勒斯":"CY","盧森堡":"LU","柬埔寨":"KH","寮國":"LA","緬甸":"MM","尼泊爾":"NP","斯里蘭卡":"LK","孟加拉":"BD","巴基斯坦":"PK","尼日利亞":"NG","迦納":"GH","衣索比亞":"ET","坦尚尼亞":"TZ","安哥拉":"AO","莫三比克":"MZ","馬達加斯加":"MG","模里西斯":"MU","摩洛哥":"MA","阿爾及利亞":"DZ","突尼西亞":"TN","巴拿馬":"PA","哥斯大黎加":"CR","瓜地馬拉":"GT","宏都拉斯":"HN","薩爾瓦多":"SV","尼加拉瓜":"NI","貝里斯":"BZ","古巴":"CU","牙買加":"JM","多明尼加":"DO","波多黎各":"PR","秘魯":"PE","哥倫比亞":"CO","委內瑞拉":"VE","厄瓜多":"EC","玻利維亞":"BO","巴拉圭":"PY","烏拉圭":"UY","蓋亞那":"GY","蘇利南":"SR","斐濟":"FJ","巴布亞紐幾內亞":"PG","關島":"GU","薩摩亞":"WS","東加":"TO","萬那杜":"VU","索羅門群島":"SB","吉里巴斯":"KI","吐瓦魯":"TV","諾魯":"NR","帛琉":"PW","馬紹爾群島":"MH","密克羅尼西亞":"FM","新喀里多尼亞":"NC","法屬玻里尼西亞":"PF","庫克群島":"CK","紐埃":"NU","托克勞":"TK","諾福克島":"NF","格陵蘭":"GL","法羅群島":"FO","直布羅陀":"GI","海地":"HT","巴貝多":"BB","巴哈馬":"BS","千里達及托巴哥":"TT","留尼旺":"RE","史瓦帝尼":"SZ","象牙海岸":"CI","喀麥隆":"CM","塞內加爾":"SN","烏干達":"UG","尚比亞":"ZM","辛巴威":"ZW","波札那":"BW","納米比亞":"NA","盧安達":"RW","蘇丹":"SD","南蘇丹":"SS","索馬利亞":"SO","吉布地":"DJ","厄利垂亞":"ER","利比亞":"LY","馬利":"ML","尼日":"NE","查德":"TD","加彭":"GA","剛果":"CG","剛果民主共和國":"CD","維德角":"CV","塞席爾":"SC","葛摩":"KM","賴索托":"LS","賴比瑞亞":"LR","獅子山":"SL","多哥":"TG","貝南":"BJ","布吉納法索":"BF","蒲隆地":"BI","馬拉威":"MW","茅利塔尼亞":"MR","幾內亞":"GN","幾內亞比索":"GW","甘比亞":"GM","赤道幾內亞":"GQ","中非":"CF","聖多美普林西比":"ST","西撒哈拉":"EH","科索沃":"XK","開曼群島":"KY","百慕達":"BM","阿魯巴":"AW","古拉索":"CW","法屬蓋亞那":"GF","瓜地洛普":"GP","馬丁尼克":"MQ","福克蘭群島":"FK","美屬維京群島":"VI","英屬維京群島":"VG","英格蘭":"GB","蘇格蘭":"GB","威爾斯":"GB","北愛爾蘭":"GB","安地卡及巴布達":"AG","多米尼克":"DM","格瑞那達":"GD","聖克里斯多福及尼維斯":"KN","聖露西亞":"LC","聖文森及格瑞那丁":"VC","美屬薩摩亞":"AS","北馬利安納群島":"MP","瓦利斯及富圖納":"WF","聖誕島":"CX","科科斯群島":"CC"

};
/* 本身就是城市名的國家名，保留當城市（如 🇸🇬 Singapore） */
var CITY_STATE_NAMES = {"singapore":1,"monaco":1,"luxembourg":1,"san marino":1,"vatican city":1,"新加坡":1};
/* 城市名裡含國家字但不可拆的 */
var PLACE_KEEP = {"mexico city":1,"panama city":1,"kuwait city":1,"guatemala city":1,
  "belize city":1,"djibouti city":1,"little india":1,"chinatown":1,
  /* 城市名本身含國家名，不可剝（Andorra la Vella, Andorra） */
  "andorra la vella":1,"luxembourg city":1,"vatican city":1,"san marino city":1};
var REGION_FLAG_CODE = {"england":"GB","scotland":"GB","wales":"GB","northern ireland":"GB",
  "cymru":"GB","alba":"GB","kernow":"GB"};
/* 美國各州不是國家：Texas／California／Florida／New York 等州名與 TX／CA／NY 等縮寫
   全部保留英文原文，只有 United States／USA／U.S. 換成 🇺🇸。
   其他國家的省／州／邦／縣市／都道府縣（Bali、Akershus、Tokyo、Taipei 等）同理保留，
   只有國家名那一段換國旗。 */
var US_STATE_ABBR = {
  "alabama":"AL","alaska":"AK","arizona":"AZ","arkansas":"AR","california":"CA",
  "colorado":"CO","connecticut":"CT","delaware":"DE","district of columbia":"DC",
  "florida":"FL","georgia":"GA","hawaii":"HI","idaho":"ID","illinois":"IL",
  "indiana":"IN","iowa":"IA","kansas":"KS","kentucky":"KY","louisiana":"LA",
  "maine":"ME","maryland":"MD","massachusetts":"MA","michigan":"MI","minnesota":"MN",
  "mississippi":"MS","missouri":"MO","montana":"MT","nebraska":"NE","nevada":"NV",
  "new hampshire":"NH","new jersey":"NJ","new mexico":"NM","new york":"NY",
  "north carolina":"NC","north dakota":"ND","ohio":"OH","oklahoma":"OK","oregon":"OR",
  "pennsylvania":"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD",
  "tennessee":"TN","texas":"TX","utah":"UT","vermont":"VT","virginia":"VA",
  "washington":"WA","west virginia":"WV","wisconsin":"WI","wyoming":"WY"
};
var US_STATE_BY_ABBR = {};
Object.keys(US_STATE_ABBR).forEach(function(k){ US_STATE_BY_ABBR[US_STATE_ABBR[k]]=k; });
function segKey(seg){
  return String(seg||"").trim().toLowerCase().replace(/\s+/g," ").replace(/\.+$/,"");
}
function stripZip(seg){
  /* ZIP 不是地名：Texas 76021／TX 76021-1234 只拿掉郵遞區號，州名保留；
     整段只有郵遞區號就整段拿掉。沒有這步，含 ZIP 的地點會被當壞城市整段丟掉，
     之後座標反查只補城市、Texas 就不見了。 */
  return String(seg||"").trim()
    .replace(/^\d{5}(?:-\d{4})?$/,"")
    .replace(/\s+\d{5}(?:-\d{4})?$/,"").trim();
}
function usStateOf(seg){
  var clean=stripZip(seg), key=segKey(clean);
  if(US_STATE_ABBR[key]) return {name:key,abbr:US_STATE_ABBR[key],text:clean};
  if(/^[A-Za-z]{2}$/.test(clean) && US_STATE_BY_ABBR[clean.toUpperCase()])
    return {name:US_STATE_BY_ABBR[clean.toUpperCase()],abbr:clean.toUpperCase(),text:clean};
  return null;
}
/* 地名段去重鍵：全世界都適用。不同層級同名只留一次，如城市 Zaragoza
   與省 Zaragoza、New York 市與州、Taipei 市與 Taipei；
   同名加 Village／District／City／Town／Township／County／Province／
   State 等行政後綴也算同名，如 Baitang 與 Baitang Village、
   Zaragoza Province／San Diego County，NY 這種州縮寫與
   New York 全名也算同一個。 */
function placeSegDedupeKey(seg){
  var clean=stripZip(seg);
  var st=usStateOf(clean);
  if(st && /^[A-Za-z]{2}$/.test(clean)) return st.name;
  var key=placeSegNorm(clean);
  if(!key) return segKey(clean);
  key=key.replace(/^street /,"saint ");
  key=key.replace(/^(?:city|town|village|township|province|county|district|municipality|prefecture|state|region|department|borough) of /,"");
  var prev;
  do{
    prev=key;
    key=key.replace(/ (?:village|township|city|town|county|province|prefecture|district|municipality|borough|parish|canton|department|state|region|comarca)$/,"");
  }while(key!==prev && key.indexOf(" ")>0);
  return key;
}
/* 同名段哪個較完整：帶行政後綴（Baitang Village、Taipei City、
   San Diego County、Zaragoza Province）比光禿禿的同名段完整，
   全名比州縮寫（New York 比 NY）完整；同級就保留先出現的。 */
function placeSegCompleteness(seg){
  var clean=stripZip(seg), key=segKey(clean);
  if(/^[a-z]{2}$/.test(key) && usStateOf(clean)) return 0;
  if(/ (?:village|township|city|town|county|province|prefecture|district|municipality|borough|parish|canton|department|state|region|comarca)$/.test(key)) return 2;
  if(/^(?:city|town|village|township|province|county|district|municipality|prefecture|state|region|department|borough) of /.test(key)) return 2;
  return 1;
}
function dedupePlaceName(place){
  /* 連續、相鄰或不同層級的重複地名段只留一個、不冗長，位置照第一次
     出現處，但內容留較完整的那個：
     Monzalbarba, Distrito Rural, Zaragoza, Zaragoza, Aragon
     → Monzalbarba, Distrito Rural, Zaragoza, Aragon；
     Baitang, Baitang Village, Dacun Township, Changhua County
     → Baitang Village, Dacun Township, Changhua County。
     但城市名不可被同名郡／省版蓋掉：Midland, Midland County, Texas
     → Midland, Texas（小地名＋城市，不是郡名） */
  var seen={}, out=[];
  String(place||"").split(",").forEach(function(part){
    var seg=part.trim();
    if(!seg) return;
    var key=placeSegDedupeKey(seg);
    if(key && key in seen){
      var idx=seen[key];
      var upperSuffix=/ (?:county|province|prefecture|state|region|department|comarca)$/i.test(seg)
        && !/ (?:county|province|prefecture|state|region|department|comarca)$/i.test(out[idx]);
      if(!upperSuffix
         && placeSegCompleteness(seg)>placeSegCompleteness(out[idx])) out[idx]=seg;
      return;
    }
    if(key) seen[key]=out.length;
    out.push(seg);
  });
  return out.join(", ");
}
function isGenericPlaceSeg(seg){
  /* Distrito Rural 這種泛稱不是城市，不佔小地名＋城市的兩段名額 */
  return /^(distrito rural|rural district|district rural|distrito|rural area|unincorporated area)$/i.test(String(seg||"").trim());
}
function isCountyLikeSeg(seg){
  return /\b(county|regency|parish|kabupaten)$/i.test(String(seg||"").trim());
}
/* 地名顯示縮短為「小地名＋城市」，最多兩段，第三段以後不顯示：
   Baitang Village, Dacun Township（不加 Changhua County）、
   Monzalbarba, Zaragoza（跳過 Distrito Rural、Aragon）、
   Sautron, Nantes、Bedford, Texas、Ubud, Bali。
   原文只有一段（只有城市）就只顯示那一段，不依座標補郡／省／州；
   原文兩段以上時，用座標層級認出哪段是小地名、哪段是城市，
   街道只供配對核對、不進顯示（Forest Ridge Drive, Bedford, Texas
   → Bedford, Texas）。沒有座標時用文字規則：跳過泛稱段與
   美式郡段（San Marcos, San Diego County, California
   → San Marcos, California），其餘取前兩段。 */
function shortenPlaceName(place,geo,originalPlace){
  var segs=dedupePlaceName(place||"").split(",")
    .map(function(x){return x.trim();}).filter(Boolean);
  if(!segs.length) return "";
  /* 日本無原文地名（相片/暴力攻補座標）：顯示城市＋都道府縣
     （Tatsuno, Hyogo、Sasaguri, Fukuoka），不取小地名＋城市、
     不帶 Prefecture 後綴、長音符號去掉（Hyōgo→Hyogo）；
     東京特別區取小地名＋Tokyo（Ariake, Tokyo） */
  if(geo && geo.countryCode==="JP" && !originalPlace && (segs.length>2 || /Prefecture/i.test(place))){
    var jpClean=function(x){return String(x||"")
      .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
      .replace(/\s+Prefecture$/i,"").replace(/\s+City$/i,"").trim();};
    var hierJp=geoHierarchy(geo), jpLocal="", jpCity="", jpState="";
    hierJp.forEach(function(h){
      if(h.rank<=2 && !jpLocal) jpLocal=jpClean(h.name);
      if(h.rank===3 && !jpCity) jpCity=jpClean(h.name);
      if(h.rank===6 && !jpState) jpState=jpClean(h.name);
    });
    if(jpState && jpCity && placeSegDedupeKey(jpCity)!==placeSegDedupeKey(jpState)){
      if(jpState==="Tokyo" && jpLocal) return jpLocal+", Tokyo";
      return jpCity+", "+jpState;
    }
    if(jpState && jpLocal) return jpLocal+", "+jpState;
    if(segs.length===2) return jpClean(segs[0])+", "+jpClean(segs[1]);
  }
  var origSegs=originalPlace?dedupePlaceName(originalPlace).split(",")
    .map(function(x){return x.trim();}).filter(Boolean):null;
  if(origSegs && origSegs.length===1){
    var only=null;
    segs.forEach(function(seg){
      if(!only && placeSegDedupeKey(seg)===placeSegDedupeKey(origSegs[0])) only=seg;
    });
    if(only && !isStreetSeg(only)) return only;
  }
  /* 印尼雅加達無原文地名（相片補座標）：反查 state 常寫
     Special Capital Region of Jakarta／DKI Jakarta，顯示小地名＋Jakarta
     （Kramat Pela, Jakarta），不顯示 Special Capital Region；
     原文若就寫該長名也同樣縮短，原文其他地名不換 */
  if(geo && geo.countryCode==="ID"){
    var hierId=geoHierarchy(geo), idLocal="", idJakarta=false;
    hierId.forEach(function(h){
      if(h.rank===1 && !idLocal) idLocal=h.name;
      if(/^(special capital region of jakarta|dki jakarta|jakarta special capital region)$/i.test(h.name))
        idJakarta=true;
    });
    var origHasJakartaLong=segs.some(function(seg){
      return /^(special capital region of jakarta|dki jakarta|jakarta special capital region)$/i.test(seg);
    });
    if(idLocal && idJakarta && (!originalPlace || origHasJakartaLong))
      return idLocal+", Jakarta";
  }
  if(segs.length<=2){
    /* 原文城市＋美國郡／印尼縣（Richardson, Dallas County）：
       顯示改取座標層級的州／島省（Richardson, Texas），
       其他國家城市＋郡照留（Dacun Township, Changhua County） */
    if(segs.length===2 && geo && isCountyLikeSeg(segs[1])
       && (geo.countryCode==="US" || geo.countryCode==="ID")){
      var stateSeg=null;
      geoHierarchy(geo).forEach(function(h){
        if(h.rank===6 && !stateSeg) stateSeg=h.name;
      });
      if(stateSeg) return segs[0]+", "+stateSeg;
    }
    return segs.join(", ");
  }
  var hier=geo?geoHierarchy(geo):[];
  function rankOf(seg,idx){
    if(isStreetSeg(seg)) return 0;
    if(isGenericPlaceSeg(seg)) return 2;
    var best=null;
    hier.forEach(function(h){
      if(placeSegDedupeKey(seg)===placeSegDedupeKey(h.name)
         || placeSegMatch(seg,h.name)){
        if(best===null || h.rank<best) best=h.rank;
      }
    });
    if(best!==null) return best;
    if(isCountyLikeSeg(seg)) return 4;
    if(idx>0 && usStateOf(seg)) return 6;
    return null;
  }
  var items=segs.map(function(seg,idx){
    return {name:seg,rank:rankOf(seg,idx),idx:idx,
      orig:!!(origSegs && origSegs.some(function(o){
        return placeSegDedupeKey(o)===placeSegDedupeKey(seg);
      }))};
  });
  var nonStreet=items.filter(function(it){return it.rank!==0;});
  if(nonStreet.length>=2) items=nonStreet;
  var nonGeneric=items.filter(function(it){return !isGenericPlaceSeg(it.name);});
  if(nonGeneric.length>=2) items=nonGeneric;
  if(items.length<=2) return items.map(function(it){return it.name;}).join(", ");
  var small=items[0];
  var cityItem=null;
  items.forEach(function(it){
    if(!cityItem && it!==small && it.rank===3) cityItem=it;
  });
  /* 小地名／區＋城市：Monzalbarba, Zaragoza、Baitang Village,
     Dacun Township、Notre-Dame, Versailles、Xinyi District, Taipei */
  if(cityItem && small.rank!==3) return small.name+", "+cityItem.name;
  /* 第一段本身就是城市（或認不出層級）：第二段取原文的錨點
     （Sautron, Nantes、Ubud, Bali、San Marcos, California），
     座標補進來的郡／省不搶原文錨點；美國郡、印尼縣（regency）
     跳過改取州／島省（Bedford, Texas、Ubud, Bali），
     其他國家城市＋郡／省照留（Versailles, Yvelines、
     Dacun Township, Changhua County）。 */
  function skipCounty(it,pool){
    if(pool.length<=1) return false;
    if(isCountyLikeSeg(it.name)) return true;
    return it.rank===4 && geo
      && (geo.countryCode==="US" || geo.countryCode==="ID");
  }
  var rest=items.slice(1);
  var anchor=null;
  if(origSegs && origSegs.length>=2){
    var origRest=rest.filter(function(it){return it.orig;});
    origRest.forEach(function(it){
      if(!anchor && !skipCounty(it,origRest)) anchor=it;
    });
    if(!anchor && origRest.length) anchor=origRest[0];
  }
  if(!anchor){
    rest.forEach(function(it){
      if(!anchor && !skipCounty(it,rest)) anchor=it;
    });
  }
  if(!anchor) anchor=rest[0];
  return anchor?small.name+", "+anchor.name:small.name;
}
function countryCodeOfName(name){
  var low=segKey(name).replace(/\./g,"");   /* U.S.A.→usa、U.S.→us */
  if(CITY_STATE_NAMES[low]) return null;
  return COUNTRY_NAME_CODE[low] || ZH_COUNTRY_CODE[String(name||"").trim()] || null;
}
function placeClean(place,hintCode){
  var code=null;
  var s=String(place||"").trim()
    .replace(/^📍\s*/,"")
    .replace(/^(?:location|place|city|地點|城市)\s*[:：]\s*/i,"")
    .replace(/:flag_[a-z]{2}:/ig," ")
    .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu," ")
    .trim();
  if(!s) return {city:"",code:null};
  var parenSegs=[];
  s=s.replace(/\(([^()]*)\)/g,function(m,inner){
    if(inner.trim()) parenSegs.push(inner.trim());
    return " ";
  });
  var segs=s.split(/\s*[,，]\s*|\s+[-–—]\s+|\s*\|\s*/)
    .map(function(x){return stripZip(x);}).filter(Boolean)
    .concat(parenSegs.map(function(x){return stripZip(x);}).filter(Boolean));
  /* 先看整串地點的國家脈絡：明寫的國家段、國旗提示、其他州段。
     Georgia 同時是美國州與國家：有 United States／🇺🇸／其他州段時是州、保留；
     沒有美國脈絡時（Tbilisi, Georgia）才是國家、換 🇬🇪。 */
  /* Christmas Island 同名歧義：🇨🇽/澳洲外領地時是國家段換國旗；
     🇰🇮/明寫 Kiribati 時是 Kiritimati 的地區段、保留原文供配對 */
  function segCountry(seg){
    var c=countryCodeOfName(seg);
    if(c==="CX" && segKey(seg)==="christmas island"
       && (hintCode==="KI" || segs.some(function(x){
         return countryCodeOfName(x)==="KI"; }))) return null;
    return c;
  }
  var explicitCodes=[], hasOtherState=false;
  segs.forEach(function(seg){
    var c=segCountry(seg);
    if(c) explicitCodes.push(c);
    var st=usStateOf(seg);
    if(st && st.name!=="georgia") hasOtherState=true;
  });
  var usContext = hintCode==="US" || explicitCodes.indexOf("US")>=0 || hasOtherState;
  var otherCountry = explicitCodes.some(function(c){return c!=="US";})
    || (hintCode && hintCode!=="US");
  var citySegs=[], seenCountrySeg={};
  segs.forEach(function(seg,idx){
    var st=usStateOf(seg);
    var c=segCountry(seg);
    /* 同名段重複出現時，前一個是行政區、後一個才是國家：
       Toluca, Mexico, Mexico → Toluca, Mexico；Panama, Panama → Panama */
    var dupCountryLater = c && segs.slice(idx+1).some(function(x){
      return segCountry(x)===c && segKey(x)===segKey(seg);
    });
    if(st && (st.name!=="georgia" || usContext) && !dupCountryLater){
      /* 州名／州縮寫保留原文；沒有其他國家脈絡時順便確認是美國 */
      citySegs.push(seg);
      if(!otherCountry && !code) code="US";
      return;
    }
    if(c && !dupCountryLater){
      if(!code) code=c;
      seenCountrySeg[segKey(seg)]=c;
      return;
    }
    /* England／Scotland／Wales／Northern Ireland 是地區名，保留原文，
       只借它判斷國旗（原文沒寫 United Kingdom 時也給 🇬🇧） */
    var regionCode=REGION_FLAG_CODE[segKey(seg)];
    if(regionCode && !code) code=regionCode;
    citySegs.push(seg);
  });
  /* 非國家地名全部保留、照原順序接回來：街道／小地名／區／城市／縣市／
     州／省／邦／都道府縣／島名，如 Forest Ridge Drive, Bedford, Texas／
     Shinjuku, Tokyo／Xinyi District, Taipei／Ubud, Bali／Asker, Akershus */
  var city=citySegs.join(", ");
  if(citySegs.length===1 && city && !PLACE_KEEP[city.toLowerCase()]){
    /* 單一段、沒有逗號分隔時才剝黏在城市前／後的國家名
       （Ubud Indonesia、Indonesia Ubud、印度尼西亞 烏布）。
       有逗號時國家段上面已拿掉，不可再剝，否則 New Mexico 會被剝成 New、
       Western Australia 被剝成 Western、South Australia 被剝成 South。 */
    var protectedTail=/\b(new mexico|western australia|south australia|northern ireland|state of mexico)$/i.test(city);
    if(!protectedTail){
      var names=Object.keys(COUNTRY_NAME_CODE).concat(Object.keys(ZH_COUNTRY_CODE))
        .sort(function(a,b){return b.length-a.length;});
      for(var i=0;i<names.length;i++){
        var name=names[i], c2=countryCodeOfName(name);
        if(!c2) continue;
        /* Georgia 在美國脈絡是州，不可當國家剝掉 */
        if(name==="georgia" && usContext) continue;
        var esc=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/ /g,"\\s+");
        var trail=city.match(new RegExp("^(.+?)\\s+"+esc+"$","i"));
        if(trail && !/^(little|city of)$/i.test(trail[1].trim())){
          city=trail[1].trim(); if(!code) code=c2; break;
        }
        var lead=city.match(new RegExp("^"+esc+"\\s+(.+)$","i"));
        if(lead && !/^(city|town)$/i.test(lead[1].trim())){
          city=lead[1].trim(); if(!code) code=c2; break;
        }
      }
    }
    /* 無逗號的「Austin Texas」「Bedford TX」：州名保留、補逗號並確認美國 */
    var stateNames=Object.keys(US_STATE_ABBR).sort(function(a,b){return b.length-a.length;});
    for(var si=0;si<stateNames.length;si++){
      var sname=stateNames[si];
      if(sname==="georgia" && !usContext) continue;
      var sm=city.match(new RegExp("^(.+?)\\s+("+sname.replace(/ /g,"\\s+")+")$","i"));
      if(sm && !otherCountry){ city=sm[1].trim()+", "+sm[2].trim(); if(!code) code="US"; break; }
    }
    if(!/,\s*[A-Za-z]{2}$/.test(city)){
      var am=city.match(/^(.+?)\s+([A-Z]{2})$/);
      if(am && US_STATE_BY_ABBR[am[2]] && !otherCountry){
        city=am[1].trim()+", "+am[2]; if(!code) code="US";
      }
    }
    var regionTail=city.match(/^(.+?)\s+(England|Scotland|Wales|Northern Ireland)$/i);
    if(regionTail && !code) code="GB";
  }
  city=city.replace(/[·|:\-]+$/,"").trim();
  /* 原文地名重複段先去重：Zaragoza, Zaragoza 只留一次 */
  return {city:dedupePlaceName(city),code:code};
}
/* ---------- 形態 ---------- */
var FORM_PREFIX = [
  {re:/\b(alolan|alola)\b/i, zh:"阿羅拉", slug:"alola"},
  {re:/\b(galarian|galar)\b/i, zh:"伽勒爾", slug:"galar"},
  {re:/\b(hisuian|hisui)\b/i, zh:"洗翠", slug:"hisui"},
  {re:/\b(paldean|paldea)\b/i, zh:"帕底亞", slug:"paldea"},
  {re:/\bmega\b/i, zh:"超級", slug:"mega"},
  {re:/\bprimal\b/i, zh:"原始", slug:"primal"},
  {re:/\barmored\b/i, zh:"裝甲", slug:"armored"},
  {re:/\bgigantamax\b/i, zh:"超極巨化", slug:"gmax"},
  {re:/\bdynamax\b/i, zh:"極巨化", slug:"dynamax"},
  {re:/\bshadow\b/i, zh:"暗影", slug:"shadow"},
  {re:/\bpurified\b/i, zh:"淨化", slug:"purified"}
];
var FORM_SUFFIX = [
  ["origin forme","起源","origin",[483,484,487]],["origin","起源","origin",[483,484,487]],["altered","別種","altered",[487]],
  ["therian","靈獸","therian",[641,642,645,905]],["incarnate","化身","incarnate",[641,642,645,905]],
  ["attack","攻擊","attack",[386]],["defense","防禦","defense",[386]],["speed","速度","speed",[386]],
  ["sky","天空","sky",[492]],["land","陸地","land",[492]],["zen","達摩","zen",[555]],
  ["black","闇黑","black",[646]],["white","焰白","white",[646]],
  ["dusk mane","黃昏之鬃","dusk",[800]],["dawn wings","拂曉之翼","dawn",[800]],["ultra","究極","ultra",[800]],
  ["crowned sword","劍之王","crowned",[888]],["crowned shield","盾之王","crowned",[889]],
  ["hero of many battles","百戰勇者","hero",[888,889]],["single strike","一擊流","single-strike",[892]],
  ["rapid strike","連擊流","rapid-strike",[892]],["ice rider","雪暴馬","ice",[898]],["shadow rider","靈幽馬","shadow",[898]],
  ["heat","加熱","heat",[479]],["wash","清洗","wash",[479]],["frost","結冰","frost",[479]],["fan","旋轉","fan",[479]],["mow","切割","mow",[479]],
  ["sunny","太陽","sunny"],["rainy","雨水","rainy"],["snowy","雪雲","snowy"],
  ["pirouette","舞步","pirouette",[648]],["aria","歌聲","aria",[648]],["resolute","覺悟","resolute",[647]],
  ["blade","刀劍","blade",[681]],["shield","盾","shield",[681]],["unbound","解放","unbound",[720]],["confined","懲戒","confined",[720]],
  ["midday","白天","midday",[745]],["midnight","黑夜","midnight",[745]],["dusk","黃昏","dusk",[745,800]],
  ["school","魚群","school",[746]],["amped","高調","amped",[849]],["low key","低調","low-key",[849]],
  ["hangry","空腹","hangry",[877]],["bloodmoon","赫月","bloodmoon",[901]],["dada","爸爸","dada",[893]],
  ["wellspring mask","水井面具","wellspring-mask",[1017]],["hearthflame mask","火灶面具","hearthflame-mask",[1017]],
  ["cornerstone mask","礦石面具","cornerstone-mask",[1017]],["teal mask","碧草面具","teal-mask",[1017]],
  ["terastal","太晶","terastal",[1024]],["stellar","星晶","stellar",[1024]],
  ["baile","熱辣熱辣","baile",[741]],["pom pom","啪滋啪滋","pom-pom",[741]],["pa u","呼啦呼啦","pau",[741]],["sensu","輕盈輕盈","sensu",[741]],
  ["combat breed","格鬥種","combat-breed",[128]],["blaze breed","火焰種","blaze-breed",[128]],["aqua breed","水瀾種","aqua-breed",[128]],
  ["small","小尺寸","small",[710,711]],["large","大尺寸","large",[710,711]],["super","特大尺寸","super",[710,711]],["average","普通尺寸","average",[710,711]],
  ["complete","完全體","complete",[718]],
  /* 以下特殊樣貌不可省略中文；第 4 欄限定圖鑑編號，避免同字誤認到別隻 */
  ["plant cloak","草木蓑衣","plant",[412,413]],["sandy cloak","砂土蓑衣","sandy",[412,413]],
  ["trash cloak","垃圾蓑衣","trash",[412,413]],["sandy","砂土蓑衣","sandy",[412,413]],
  ["trash","垃圾蓑衣","trash",[412,413]],["plant","草木蓑衣","plant",[412,413]],
  ["red striped","紅條紋","red-striped",[550]],["blue striped","藍條紋","blue-striped",[550]],
  ["white striped","白條紋","white-striped",[550]],
  ["west sea","西海","west",[422,423]],["east sea","東海","east",[422,423]],
  ["overcast","陰天","overcast",[421]],["sunshine","晴天","sunshine",[421]],
  ["spring","春天的樣子","spring",[585,586]],["summer","夏天的樣子","summer",[585,586]],
  ["autumn","秋天的樣子","autumn",[585,586]],["fall","秋天的樣子","autumn",[585,586]],
  ["winter","冬天的樣子","winter",[585,586]],
  ["archipelago","群島花紋","archipelago",[666]],["continental","大陸花紋","continental",[666]],
  ["elegant","高雅花紋","elegant",[666]],["garden","庭園花紋","garden",[666]],
  ["high plains","荒野花紋","high-plains",[666]],["icy snow","冰雪花紋","icy-snow",[666]],
  ["jungle","熱帶雨林花紋","jungle",[666]],["marine","海洋花紋","marine",[666]],
  ["meadow","花園花紋","meadow",[666]],["modern","摩登花紋","modern",[666]],
  ["monsoon","季風花紋","monsoon",[666]],["ocean","大洋花紋","ocean",[666]],
  ["polar","雪國花紋","polar",[666]],["river","大河花紋","river",[666]],
  ["sandstorm","沙塵花紋","sandstorm",[666]],["savanna","熱帶草原花紋","savanna",[666]],
  ["sun","太陽花紋","sun",[666]],["tundra","雪原花紋","tundra",[666]],
  ["fancy","幻彩花紋","fancy",[666]],["pokeball","精靈球花紋","pokeball",[666]],
  ["poke ball","精靈球花紋","poke-ball",[666]],
  ["heart trim","心形修剪","heart-trim",[676]],["star trim","星形修剪","star-trim",[676]],
  ["diamond trim","菱形修剪","diamond-trim",[676]],["debutante trim","淑女修剪","debutante-trim",[676]],
  ["matron trim","貴婦修剪","matron-trim",[676]],["dandy trim","紳士修剪","dandy-trim",[676]],
  ["la reine trim","女王修剪","la-reine-trim",[676]],["kabuki trim","歌舞伎修剪","kabuki-trim",[676]],
  ["pharaoh trim","國王修剪","pharaoh-trim",[676]],
  ["burn drive","火焰卡帶","burn-drive",[649]],["chill drive","冰凍卡帶","chill-drive",[649]],
  ["douse drive","水流卡帶","douse-drive",[649]],["shock drive","閃電卡帶","shock-drive",[649]],
  ["disguised","化裝","disguised",[778]],["busted","現形","busted",[778]],
  ["ice face","冰凍頭","ice",[875]],["noice face","解凍頭","noice",[875]],["noice","解凍頭","noice",[875]],
  ["gulping","一口吞的樣子","gulping",[845]],["gorging","滿腹的樣子","gorging",[845]],
  ["phony","贗品","phony",[854,855]],["antique","真品","antique",[854,855]],
  ["counterfeit","贗品","counterfeit",[1012,1013]],["artisan","真品","artisan",[1012,1013]],
  ["unremarkable","凡作","unremarkable",[1013]],["masterpiece","傑作","masterpiece",[1013]],
  ["curly","捲曲的樣子","curly",[978]],["droopy","低垂的樣子","droopy",[978]],
  ["stretchy","平挺的樣子","stretchy",[978]],
  ["green plumage","綠羽毛","green-plumage",[931]],["blue plumage","藍羽毛","blue-plumage",[931]],
  ["yellow plumage","黃羽毛","yellow-plumage",[931]],["white plumage","白羽毛","white-plumage",[931]],
  ["zero","平凡的樣子","zero",[964]],["hero","英雄的樣子","hero",[964]],
  ["chest","寶箱的樣子","chest",[999]],["roaming","徒步的樣子","roaming",[999]],
  ["family of three","三隻家庭","family-of-three",[925]],["family of four","四隻家庭","family-of-four",[925]],
  ["two segment","二節形態","two-segment",[982]],["three segment","三節形態","three-segment",[982]],
  ["full belly","滿腹花紋","full-belly",[877]],["standard","標準","standard",[555]],
  ["eternal flower","永恆之花","eternal",[670]],["eternal","永恆之花","eternal",[670]],
  ["battle bond","牽絆變身","battle-bond",[658]],["ash","小智版","ash",[658]],
  ["own tempo","我行我素","own-tempo",[744]],["original color","500年前的顏色","original",[801]],
  ["dawn","拂曉之翼","dawn",[800]],["ice","雪暴馬","ice",[898]],
  ["crowned","王","crowned",[888,889]],["totem","霸主","totem"],
  ["starter","搭檔","starter",[25,133]]
];
/* 花蓓蓓／花葉蒂／花潔夫人的花色形態：Red 是紅花形態，不是城市 */
var FLOWER_COLOR_ZH = {red:"紅花",yellow:"黃花",orange:"橙花",blue:"藍花",white:"白花"};
function isFlowerSpecies(sp){ return !!sp && sp.dex>=669 && sp.dex<=671; }
function flowerSuffixZh(block){
  var names="(?:flab[eé]b[eé]|floette|florges)";
  var colors="(red|yellow|orange|blue|white)";
  var m=block.match(new RegExp(names+"\\s*[-–—(:]?\\s*"+colors+"(?:\\s+flower)?\\b","i"))
     || block.match(new RegExp("\\b"+colors+"(?:\\s+flower)?[\\s\\-]+"+names+"\\b","i"))
     || block.match(new RegExp("\\(\\s*"+colors+"(?:\\s+flower)?\\s*\\)","i"))
     || block.match(new RegExp("\\b(?:form|flower|color|colour)\\s*[:：]\\s*"+colors+"\\b","i"))
     || block.match(new RegExp("^\\s*"+colors+"(?:\\s+flower)?\\s*$","im"));
  if(m) return FLOWER_COLOR_ZH[m[1].toLowerCase()];
  var zh=block.match(/(紅花|黃花|橙花|藍花|白花)/);
  return zh?zh[1]:"";
}
/* 小隕星核心顏色、基格爾德百分比形態 */
var CORE_COLOR_ZH = {red:"紅色",orange:"橙色",yellow:"黃色",green:"綠色",blue:"藍色",indigo:"靛色",violet:"紫色"};
function specialFormSuffixZh(sp,block){
  if(!sp) return "";
  if(sp.dex===774){
    var cm=block.match(/\b(red|orange|yellow|green|blue|indigo|violet)\s+(core|meteor)\b/i);
    if(cm) return CORE_COLOR_ZH[cm[1].toLowerCase()]+(cm[2].toLowerCase()==="core"?"核心":"流星");
    if(/\bcore\b/i.test(block)) return "核心";
    if(/\bmeteor\b/i.test(block)) return "流星";
  }
  if(sp.dex===718){
    var zm=block.match(/zygarde\s*\(?\s*(10|50)\s*%/i)
        || block.match(/\b(10|50)\s*%\s*(?:forme|form)\b/i);
    if(zm) return zm[1]+"%形態";
  }
  return "";
}
/* 裝扮／特殊樣貌：戴帽子、慶典、萬聖節、聖誕、偵探帽、飛行、衝浪、摔角手、
   搖滾明星、流行巨星、博士、五週年氣球、櫻花、假日、緞帶等，中文不可省略；
   查不到的形態字保留英文括號，也不要吃掉 */
var COSTUME_FORMS = [
  ["pikachu visor","皮卡丘遮陽帽"],["shedinja costume","脫殼忍者裝扮"],["cubone costume","卡拉卡拉裝扮"],
  ["friede goggles","弗里德護目鏡"],["friede's goggles","弗里德護目鏡"],["clone","複製"],
  ["fashionable","時尚裝扮"],["fashion","時尚裝扮"],["holiday attire","假日裝扮"],
  ["spooky festival","萬聖節裝扮"],["cempasuchil crown","萬壽菊花冠"],["cempasúchil crown","萬壽菊花冠"],
  ["day scarf","白天圍巾"],["night scarf","夜晚圍巾"],["backwards cap","反戴帽子"],
  ["wilderness cape","荒野披風"],["train","列車裝扮"],["anniversary coin","週年硬幣"],
  ["studded jacket","鉚釘夾克"],["night cap","睡帽"],["modern jacket","現代夾克"],
  ["candela motif","燭台裝飾"],["blanche motif","布蘭雪裝飾"],["spark motif","史帕克裝飾"],
  ["poke ball hat","精靈球帽子"],["poké ball hat","精靈球帽子"],["pink sunglasses","粉紅墨鏡"],
  ["sun crown","太陽皇冠"],["moon crown","月亮皇冠"],["amethyst crown","紫水晶皇冠"],
  ["aquamarine crown","海藍寶皇冠"],["malachite crown","孔雀石皇冠"],["pyrite crown","黃鐵礦皇冠"],
  ["quartz crown","石英皇冠"],["berry shirt","莓果襯衫"],["cherry blossoms","櫻花"],
  ["cake costume","蛋糕裝扮"],["tcg hat","TCG帽子"],["gracidea","葛拉西蒂亞花"],
  ["shaymin scarf","謝米圍巾"],["halloween mischief","萬聖節惡作劇"],["winter carnival","冬日嘉年華"],
  ["batik shirt","蠟染襯衫"],["varsity jacket","棒球外套"],["baseball shirt","棒球衫"],
  ["marathon visor","馬拉松遮陽帽"],["team valor hat","勇氣隊帽子"],["team instinct hat","直覺隊帽子"],
  ["team mystic hat","神秘隊帽子"],["astronaut","太空人裝扮"],["spacesuit","太空裝"],
  ["formal","正式裝扮"],["dapper","紳士裝扮"],["kurta","庫爾塔"],["saree","紗麗"],
  ["hat and capelet","帽子與小披肩"],["capelet","小披肩"],["kerchief","頭巾"],
  ["fall","秋季裝扮"],["holidays","假日裝扮"],["new years","新年裝扮"],
  ["holiday wreath","聖誕花圈"],["christmas wreath","聖誕花圈"],
  ["festive wreath","聖誕花圈"],["holiday garland","聖誕花圈"],
  ["christmas garland","聖誕花圈"],["wreath","花圈"],["garland","花圈"],
  ["flower wreath","花圈"],["leaf crown","葉冠"],["ice crown","冰冠"],["tiara","頭冠"],
  ["hair bow","蝴蝶結髮飾"],["ribbon bow","緞帶蝴蝶結"],["red bow","紅色蝴蝶結"],
  ["pink bow","粉紅色蝴蝶結"],["blue bow","藍色蝴蝶結"],["holiday bow","假日蝴蝶結"],
  ["knit scarf","針織圍巾"],["holiday scarf","假日圍巾"],["red scarf","紅色圍巾"],
  ["round glasses","圓框眼鏡"],["star glasses","星星眼鏡"],["heart glasses","愛心眼鏡"],
  ["shades","墨鏡"],["goggles","護目鏡"],["diving mask","潛水面鏡"],["snorkel","呼吸管"],
  ["masquerade mask","假面面具"],["pumpkin mask","南瓜面具"],["ghost mask","幽靈面具"],
  ["knit hat","毛帽"],["baseball cap","棒球帽"],["wizard hat","魔法師帽"],
  ["bowler hat","圓頂禮帽"],["fedora","紳士帽"],["beret","貝雷帽"],["bonnet","女帽"],
  ["hood","兜帽"],["helmet","頭盔"],["hard hat","安全帽"],["earmuffs","耳罩"],
  ["headphones","耳機"],["flower lei","夏威夷花環"],["lei","夏威夷花環"],
  ["necklace","項鍊"],["jingle bell","鈴鐺"],["bell","鈴鐺"],["candy cane","拐杖糖"],
  ["ornament","裝飾球"],["cloak","斗篷"],["overalls","吊帶褲"],["pajamas","睡衣"],
  ["onesie","連身裝"],["yukata","浴衣"],["sari","紗麗"],["satchel","斜背包"],
  ["handbag","手提包"],["fan","扇子"],["float ring","游泳圈"],["life ring","救生圈"],
  ["skateboard","滑板"],["snowboard","滑雪板"],["vest","背心"],["skirt","裙子"],
  ["pants","褲子"],["shorts","短褲"],["shoes","鞋子"],["boots","靴子"],
  ["gloves","手套"],["mittens","連指手套"],["jack o lantern","南瓜燈"],
  ["pumpkin","南瓜"],["ghost costume","幽靈裝扮"],["skeleton costume","骷髏裝扮"],
  ["vampire costume","吸血鬼裝扮"],["santa costume","聖誕裝"],["elf costume","精靈裝"],
  ["reindeer antlers","馴鹿角"],["antlers","鹿角"],["bunny ears","兔耳"],
  ["cat ears","貓耳"],["fox ears","狐耳"],["flower bouquet","花束"],["bouquet","花束"],
  ["jersey","球衣"],["medal","獎牌"],["trophy","獎盃"],["headlamp","頭燈"],
  ["lantern","燈籠"],["flashlight","手電筒"],["flower accessory","花飾"],
  ["hair accessory","髮飾"],["hairpin","髮夾"],["earring","耳環"],["bracelet","手環"],
  ["anklet","腳環"],["tail ribbon","尾巴緞帶"],["neck ribbon","頸部緞帶"],
  ["detective hat","偵探帽"],["santa hat","聖誕帽"],["christmas hat","聖誕帽"],
  ["witch hat","巫師帽"],["party hat","派對帽"],["birthday hat","生日帽"],
  ["celebration hat","慶典帽"],["flower crown","花冠"],["straw hat","草帽"],
  ["sun hat","遮陽帽"],["beach hat","海灘帽"],["top hat","高禮帽"],
  ["cowboy hat","牛仔帽"],["pirate hat","海盜帽"],["explorer hat","探險帽"],
  ["safari hat","探險帽"],["summer hat","夏日帽"],["winter hat","冬日帽"],
  ["new year hat","新年帽"],["cake hat","蛋糕帽"],["sailor hat","水手帽"],
  ["captain hat","船長帽"],["chef hat","廚師帽"],["police hat","警察帽"],
  ["firefighter hat","消防帽"],["flower hat","花帽"],["ribbon hat","緞帶帽"],
  ["rayquaza hat","烈空坐帽子"],["umbreon hat","月亮伊布帽子"],["charizard hat","噴火龍帽子"],
  ["mimikyu hat","謎擬Q帽子"],["slowpoke hat","呆呆獸帽子"],["magikarp hat","鯉魚王帽子"],
  ["ditto hat","百變怪帽子"],["eevee hat","伊布帽子"],["pikachu hat","皮卡丘帽子"],
  ["original cap","初始帽子"],["hoenn cap","豐緣帽子"],["sinnoh cap","神奧帽子"],
  ["unova cap","合眾帽子"],["kalos cap","卡洛斯帽子"],["alola cap","阿羅拉帽子"],
  ["galar cap","伽勒爾帽子"],["paldea cap","帕底亞帽子"],["world cap","世界帽子"],
  ["partner cap","搭檔帽子"],["ash cap","小智帽子"],["ash hat","小智帽子"],
  ["halloween costume","萬聖節裝扮"],["mimikyu costume","謎擬Q裝扮"],
  ["party costume","派對裝扮"],["go fest costume","GO Fest裝扮"],["go fest hat","GO Fest帽子"],
  ["holiday hat","假日帽"],["holiday costume","假日裝扮"],
  ["rock star","搖滾明星"],["pop star","流行巨星"],
  ["5th anniversary balloons","五週年氣球"],["5th anniversary balloon","五週年氣球"],
  ["anniversary balloons","週年氣球"],["anniversary balloon","週年氣球"],
  ["fifth anniversary","五週年"],["cherry blossom","櫻花"],
  ["bow tie","領結"],["swim ring","游泳圈"],["surf board","衝浪板"],["surfboard","衝浪板"],
  ["lunar new year","農曆新年"],["new year","新年"],["go fest","GO Fest"],["t shirt","T恤"],["tshirt","T恤"],
  ["detective","偵探"],["flying","飛行"],["surfing","衝浪"],["libre","摔角手"],
  ["luchador","摔角手"],["wrestler","摔角手"],["belle","貴婦"],["phd","博士"],
  ["cosplay","角色扮演"],["holiday","假日"],["christmas","聖誕"],["santa","聖誕"],
  ["halloween","萬聖節"],["sakura","櫻花"],["ribbon","緞帶"],["bowtie","領結"],
  ["bow","蝴蝶結"],["sunglasses","墨鏡"],["glasses","眼鏡"],["scarf","圍巾"],
  ["floatie","游泳圈"],["balloons","氣球"],["balloon","氣球"],["cap","帽子"],
  ["hat","帽子"],["costume","裝扮"],["outfit","裝扮"],["crown","皇冠"],["mask","面具"],
  ["cape","披風"],["dress","洋裝"],["suit","西裝"],["jacket","夾克"],["hoodie","連帽衫"],
  ["visor","遮陽帽"],["beanie","毛帽"],["bandana","頭巾"],["headband","頭帶"],
  ["celebration","慶典"],["party","派對"],["birthday","生日"],["anniversary","週年"],
  ["explorer","探險家"],["kimono","和服"],["hanbok","韓服"],["summer","夏日"],
  ["winter","冬日"],["partner","搭檔"],["sweater","毛衣"],["coat","外套"],
  ["uniform","制服"],["apron","圍裙"],["backpack","背包"],["umbrella","雨傘"],
  ["parasol","陽傘"],["shirt","襯衫"]
];
var COSTUME_BY_PHRASE = {};
COSTUME_FORMS.forEach(function(f){ COSTUME_BY_PHRASE[f[0]]=f[1]; });
var COSTUME_PHRASES = Object.keys(COSTUME_BY_PHRASE).sort(function(a,b){return b.length-a.length;});
var DESCRIPTOR_NOISE = {form:1,forme:1,variant:1,shiny:1,male:1,female:1,gender:1,weather:1,boosted:1,
  sunny:1,rainy:1,cloudy:1,windy:1,snowy:1,foggy:1,partly:1,clear:1,normal:1,standard:1,default:1,
  regular:1,the:1,a:1,an:1,of:1,with:1,wearing:1,in:1,on:1,at:1,and:1,iv:1,cp:1,dsp:1,
  gl:1,ul:1,ml:1,lc:1,rider:1};
function titleWords(s){
  return s.split(" ").map(function(w){
    return /^\d+$/.test(w)?w:(w.charAt(0).toUpperCase()+w.slice(1));
  }).join(" ");
}
/* 形態描述翻中文；含已知裝扮詞就翻該詞、其餘保留英文，完全查不到保留英文原文 */
function translateDescriptor(desc){
  if(!desc) return "";
  var clean=String(desc).replace(/[()（）\[\]]/g," ").replace(/\s+/g," ").trim()
    .replace(/^(a|an|the)\s+/i,"").replace(/\s+(form|forme|variant)$/i,"").trim();
  if(!clean) return "";
  /* Tshirt 03 / T-shirt 03 / Tshirt03 都先統一成 t shirt 03，輸出「T恤03」 */
  var norm=normName(clean).replace(/\btshirt(\d+)?\b/g,function(m,n){
    return "t shirt"+(n?" "+n:"");
  });
  if(!norm) return "";
  if(/\band\b/.test(norm)){
    return norm.split(/\s+and\s+/).map(function(part){
      return translateDescriptor(part);
    }).filter(Boolean).join("・");
  }
  if(/^\d+$/.test(norm)) return "";
  if(norm.split(" ").every(function(w){return DESCRIPTOR_NOISE[w];})) return "";
  if(COSTUME_BY_PHRASE[norm]) return COSTUME_BY_PHRASE[norm];
  for(var i=0;i<COSTUME_PHRASES.length;i++){
    var p=COSTUME_PHRASES[i];
    var idx=(" "+norm+" ").indexOf(" "+p+" ");
    if(idx>=0){
      var COLORS={red:"紅色",pink:"粉紅色",blue:"藍色",green:"綠色",yellow:"黃色",
        purple:"紫色",orange:"橘色",black:"黑色",white:"白色",gold:"金色",
        silver:"銀色",brown:"棕色",gray:"灰色",grey:"灰色"};
      function keep(s){
        return s.split(" ").filter(function(w){
          return w && !DESCRIPTOR_NOISE[w] && w!=="costume" && w!=="outfit";
        }).map(function(w){ return COLORS[w]||titleWords(w); }).join(" ");
      }
      var before=keep(norm.slice(0,idx).trim());
      var after=keep(norm.slice(idx+p.length).trim());
      var parts=[];
      if(before) parts.push(titleWords(before));
      parts.push(COSTUME_BY_PHRASE[p]);
      if(after) parts.push(titleWords(after));
      /* 編號直接黏在形態後面：T恤03，不要 T恤 03 */
      return parts.reduce(function(acc,part){
        if(!acc) return part;
        return acc+(/^\d+$/.test(part)||/[\u4e00-\u9fff]$/.test(acc)?"":" ")+part;
      },"");
    }
  }
  return clean;
}
function combineSuffixZh(existing,extra){
  if(!extra) return existing||"";
  if(!existing) return extra;
  if(existing===extra || existing.indexOf(extra)>=0 || extra.indexOf(existing)>=0) return existing;
  return existing+"・"+extra;
}
function speciesNameRegex(sp){
  var pat=sp.en.split(/[\s\-]+/).map(function(w){
    return escapeRegExp(w).replace(/’/g,"['’]?").replace(/é/g,"[eé]")
      .replace(/\\\./g,"\\.?").replace(/:/g,":?");
  }).join("[\\s\\-]+");
  return new RegExp("(^|[^A-Za-zÀ-ÖØ-öø-ÿ])("+pat+")(?![A-Za-zÀ-ÖØ-öø-ÿ])","i");
}
/* 形態很多／常有裝扮的物種：名稱專行剩下的字一律當形態描述保留 */
var FORM_HEAVY_DEX = {};
[1,4,7,25,37,52,54,58,77,79,94,133,172,194,196,197,201,281,302,327,351,363,386,403,412,413,
 421,422,423,453,471,479,483,484,487,492,493,522,550,555,574,585,586,592,593,613,649,658,
 666,668,669,670,671,674,676,678,681,710,711,718,720,741,744,745,746,774,778,800,801,845,
 849,854,855,869,875,876,877,888,889,892,898,902,905,916,925,931,964,978,982,999,1007,1008,
 1012,1013,1017,1024].forEach(function(d){ FORM_HEAVY_DEX[d]=1; });
function costumeSuffixFromText(sp,line,block){
  var hay=line||"";
  /* 已由形態表處理的字（Origin、Red 花色、地區前綴等）不要再當裝扮重複加 */
  function descZh(desc){
    var n=normName(desc);
    if(!n) return "";
    if(typeof FORM_WORD_ZH!=="undefined" && FORM_WORD_ZH[n]) return "";
    if(isFlowerSpecies(sp) && /^(red|yellow|orange|blue|white)( flower)?$/.test(n)) return "";
    if(sp.dex===774 && /^(red|orange|yellow|green|blue|indigo|violet)( core| meteor)?$/.test(n)) return "";
    if(/^(alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|purified|gigantamax|dynamax)$/.test(n)) return "";
    /* (XXL)／(XXS) 是體型標記（PokeHub 寫在名稱行），不是形態／裝扮，
       由 extras 另出一行 XXL，不可變成小火馬（XXL） */
    if(/^(xxl|xxs|xl|xs)$/.test(n)) return "";
    return translateDescriptor(desc);
  }
  /* 明確欄位 Form: / Costume: / Variant: / 形態：/ 裝扮： */
  var fm=(block||"").match(/(?:^|\n)\s*(?:form|forme|costume|variant|形態|裝扮)\s*[:：]\s*([^\n|·]+)/i);
  if(fm){ var fz=descZh(fm[1]); if(fz) return fz; }
  /* 形態單獨一行（如 Party Hat） */
  var blockLines=(block||"").split("\n");
  for(var bi=0;bi<blockLines.length;bi++){
    var bn=normName(blockLines[bi]);
    if(bn && bn!==normName(hay) && COSTUME_BY_PHRASE[bn]
       && (bn.indexOf(" ")>=0 || /^(detective|flying|surfing|libre|holiday|christmas|halloween|sakura|ribbon|bowtie|sunglasses|scarf|floatie|balloons|celebration|cosplay|belle|phd)$/.test(bn)))
      return COSTUME_BY_PHRASE[bn];
  }
  /* wearing a ... / with a ... */
  var wm=hay.match(/\b(?:wearing|with)\s+(?:a|an|the)\s+([A-Za-z][A-Za-z\s\-']*?)(?=$|[♂♀✨·|]|\bIV\b|\bCP\b|\bDSP\b|:flag_|\(|\d)/i);
  if(wm){ var wz=descZh(wm[1]); if(wz) return wz; }
  var sre=speciesNameRegex(sp), sm=hay.match(sre);
  if(sm){
    var after=hay.slice(sm.index+sm[0].length);
    var pm=after.match(/^\s*\(\s*([A-Za-z][A-Za-z0-9\s\-']*?)(?:\s+(?:Forme|Form))?\s*\)/);
    if(pm){
      if(sp.dex===201 && /^[A-Za-z]$/.test(pm[1].trim())) return pm[1].trim().toUpperCase();
      var pz=descZh(pm[1]); if(pz) return pz;
    }
    var slug=after.match(/^-([a-z0-9]+(?:-[a-z0-9]+)*)/i);
    if(slug){
      if(sp.dex===201 && slug[1].length===1) return slug[1].toUpperCase();
      var sz=descZh(slug[1].replace(/-/g," ")); if(sz) return sz;
    }
  }
  /* 已知裝扮詞：多字詞出現在名稱行任何位置；單字詞只認緊貼物種名前後，
     避免把城市／天氣字誤認成裝扮 */
  var normHay=" "+normName(hay)+" ";
  var spNorm=normName(sp.en);
  for(var i=0;i<COSTUME_PHRASES.length;i++){
    var p=COSTUME_PHRASES[i];
    var hit=false;
    if(p.indexOf(" ")>=0){
      hit=normHay.indexOf(" "+p+" ")>=0;
    }else{
      hit=normHay.indexOf(" "+p+" "+spNorm+" ")>=0
        || normHay.indexOf(" "+spNorm+" "+p+" ")>=0;
    }
    if(hit){
      /* T Shirt 03 Pikachu 這種寫法編號不可吃掉：輸出 T恤03 */
      var numM=normHay.match(new RegExp(" "+p.replace(/ /g,"\\s+")+" (\\d+) "));
      return COSTUME_BY_PHRASE[p]+(numM?numM[1]:"");
    }
  }
  /* 名稱專行（無 IV/CP/旗幟）剩下的字就是形態描述，查不到保留英文 */
  if(sm && hay.length<=70
     && !/\b(IV|CP|DSP)\b|:flag_|\d{1,3}\.\d{3,}/i.test(hay)
     && !/[\u{1F1E6}-\u{1F1FF}]{2}/u.test(hay)){
    if(sp.dex===327){
      var spm=hay.match(/#(\d{1,2})\b/);
      if(spm) return "花紋#"+spm[1];
    }
    var left=hay.replace(sre," ")
      .replace(/<a?:[A-Za-z0-9_~]+:\d+>/g," ").replace(/:[A-Za-z0-9_~]+:/g," ")
      .replace(/#\d+/g," ").replace(/[♂♀✨☀🌧☔🌦⛈⛅☁🌬🪁💨❄⛄☃🌨🌫]/g," ").replace(/️/g," ")
      .replace(/\b(alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|purified|gigantamax|dynamax|shiny|male|female|sunny|rainy|cloudy|windy|snowy|foggy|partly|clear|weather|boosted|form|forme|rider)\b/gi," ")
      .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s\-']/g," ").replace(/\s+/g," ").trim();
    if(left && /[A-Za-z]/.test(left)){
      if(sp.dex===201 && /^[A-Za-z]$/.test(left)) return left.toUpperCase();
      var leftNorm=" "+normName(left)+" ";
      var formHeavy=FORM_HEAVY_DEX[sp.dex]
        || /^#{2,3}\s/.test((block||"").split("\n")[0]||"")
        || COSTUME_PHRASES.some(function(p){ return leftNorm.indexOf(" "+p+" ")>=0; });
      if(formHeavy){ var lz=descZh(left); if(lz) return lz; }
    }
  }
  return "";
}
function speciesSlug(sp){
  return normName(sp.en).replace(/\s+/g,"-").replace("nidoran-female","nidoran-f").replace("nidoran-male","nidoran-m");
}

/* ---------- 解析 ---------- */
/* 座標小數位數不固定：來源會截掉尾零，如 36.12000 寫成 36.12、
   33.59700 寫成 33.597，甚至 36.1／36。兩邊都至少 2 位小數，
   或一邊至少 3 位、另一邊可為 1 位小數／整數，都算座標；
   兩邊都只有 1 位小數（如身高體重 1.2, 6.9）不算，避免誤抓。
   三組 capture 分別對應三種寫法，extractCoords 再挑有值的那組。 */
var COORD_RE = /(-?\d{1,3}\.\d{2,})\s*,\s*(-?\d{1,3}\.\d{2,})|(-?\d{1,3}\.\d{3,})\s*,\s*(-?\d{1,3}(?:\.\d)?(?!\d|\.\d))|(-?\d{1,3}(?:\.\d)?(?!\d|\.\d))\s*,\s*(-?\d{1,3}\.\d{3,})/g;
/* 座標直接黏在地名／標記後面、沒有空格或換行時先拆開：
   「United Kingdom53.18544,-2.30792」（2026-12-27 Dratini 例）、
   「*Holmes Chapel*53.18544,-2.30792」、「Australia-33.86880,151.20930」。
   只在座標緊接字母／CJK／星號／右括號時補一個空格，座標本身與
   一般寫法不動；拆開只是讓地名與座標各歸其位，配不配仍由
   assignCoords 依地理段嚴格判斷，不因黏在一起就硬配。 */
var GLUED_COORD_RE = /([A-Za-zÀ-ÖØ-öø-ÿ\u4e00-\u9fff\*\)\]])(-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}|-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}(?:\.\d)?(?!\d|\.\d)|-?\d{1,3}(?:\.\d)?(?!\d|\.\d)\s*,\s*-?\d{1,3}\.\d{3,})/g;
function normalizeGluedCoords(raw){
  return String(raw||"").replace(GLUED_COORD_RE,"$1 $2");
}
function isResidue(line){
  var l=line.trim();
  if(!l) return true;
  if(/pogocoordinates/i.test(l)) return true;
  if(/Non-?VIP Trainer/i.test(l)) return true;
  if(/use\s*<\/setup/i.test(l)) return true;
  if(/^-#\s*use/i.test(l)) return true;
  if(l==="圖片"||l==="應用"||l==="身分圖示") return true;
  if(/^Encounter Ping!?$/i.test(l)) return true;
  /* PokeHub 頻道尾巴殘留：Get VIP／Patreon 連結、🅟🅞🅚🅔🅗🅤🅑 裝飾行、
     Click on Reveal for Coordinates。__Reveal__ 曾被底線地名規則
     搶在 🇺🇸 New Territory, United States 前面當城市（2026-12-25 例） */
  if(/\bget\s+vip\b|patreon\.com\/pokehub/i.test(l)) return true;
  if(/[🅟🅞🅚🅔🅗🅤🅑]/u.test(l)) return true;
  if(/\breveal\b.*\bcoordinates?\b/i.test(l)) return true;
  if(/^\W*click\s+on\b/i.test(l)) return true;
  if(/^Local time:/i.test(l)) return true;
  return false;
}
function stripMarkup(s){
  /* Discord 時間戳 (<t:epoch:R>) 不是形態字，要剝掉，免得變成（t R）；
     剩餘時間在 parseBlock 用原文 epoch 計算，不受影響 */
  return s.replace(/<t:\d+(?::[A-Za-z])?>/g," ")
          .replace(/<@[!&]?\d+>|<#\d+>|<\/[A-Za-z0-9_ -]+:\d+>/g," ")
          .replace(/<a?:[A-Za-z0-9_~]+:\d+>/g," ")
          .replace(/:[A-Za-z0-9_~]+:/g," ")
          .replace(/\*\*/g,"").replace(/__/g,"").replace(/^#+\s*/,"")
          .replace(/—\s*\d{1,2}:\d{2}\s*$/,"").trim();
}
function blockHasIV(text){
  return /\bIV\s*\d|💯|<a?:(?:iv|cp|lv|lvl|power|level|dsp):\d+>|\(A?\d{1,2}\s*\/\s*D?\d{1,2}\s*\/\s*S?\d{1,2}\)|\d{1,3}\s*%\s*\(/i.test(text);
}
function lineStartsSpecies(line){
  var clean = stripMarkup(line).replace(/^[\u{1F1E6}-\u{1F1FF}]{2}\s*/u,"")
    .replace(/^(alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|gigantamax|dynamax)[\s\-]+/i,"")
    .replace(/^(red|yellow|orange|blue|white)(\s+flower)?\s+/i,"");
  var n = normName(clean);
  if(!n) return false;
  /* 裝扮前綴（Party Hat Pikachu、Detective Pikachu）也是新一筆的開頭 */
  for(var ci=0;ci<COSTUME_PHRASES.length;ci++){
    if(n.indexOf(COSTUME_PHRASES[ci]+" ")===0){ n=n.slice(COSTUME_PHRASES[ci].length+1); break; }
  }
  var words=n.split(" ");
  for(var len=Math.min(3,words.length);len>=1;len--){
    if(SPECIES_BY_NORM[words.slice(0,len).join(" ")]) return true;
  }
  return false;
}
function splitSpawns(raw){
  var lines = raw.replace(/\r\n?/g,"\n").split("\n");
  var blocks=[], cur=[];
  function flush(){ if(cur.join("").trim()) blocks.push(cur.join("\n")); cur=[]; }
  lines.forEach(function(line){
    var t=line.trim();
    /* Discord Encounter Ping 標頭：上一行是使用者名稱、這行是標題，
       都不是怪。拿掉名稱行並在此切開，免得標頭自成一筆假怪、
       把後面每隻的座標編號全推走（2026-12-23 tam102378 例）。 */
    if(/^Encounter Ping!?$/i.test(t)){
      for(var hi=cur.length-1;hi>=0;hi--){
        if(!cur[hi].trim()) continue;
        if(/^[A-Za-z0-9_.\-]{2,32}$/.test(cur[hi].trim())) cur.splice(hi,1);
        break;
      }
      flush();
      return;
    }
    var startsNew=false;
    if(/^#{2,3}\s+/.test(t)) startsNew=true;
    else if(/^Pokemon\s*:/i.test(t)) startsNew=true;
    else if(cur.length && blockHasIV(cur.join("\n"))){
      /* 短標籤頻道每筆先一行天氣：<a:sunny_boosted:id> (Boosted)，
         這行屬於下一隻，要在這裡切，不要黏到上一筆 */
      if(/<a?:[A-Za-z0-9_~\-]*(?:sunny|rainy|cloudy|windy|snowy|foggy|partly)[A-Za-z0-9_~\-]*:\d+>/i.test(t)
         && /^\(?boosted\)?$/i.test(stripMarkup(t))) startsNew=true;
      else if(/:flag_[a-z]{2}:/i.test(t) && blockHasIV(t)) startsNew=true;
      else if(lineStartsSpecies(t) && !/despawn|moveset|evol|^\s*⚔|\b(GL|UL|ML|LC|LL)\s*(?:#|No\.?|Rank)/i.test(t)) startsNew=true;
    }
    if(startsNew) flush();
    cur.push(line);
  });
  flush();
  return blocks.filter(function(b){ return b.trim().length>0; });
}
function findSpecies(block){
  var lines=block.split("\n").filter(function(l){return !isResidue(l);});
  /* 暴力攻格式名稱可能在句點／空格／連字號處被截斷，如
     Pokemon: Mr. (122:1080:0:2)（魔牆人偶）、Pokemon: Type (772:…:3)；
     括號第一個數字就是圖鑑編號，名稱是該物種名的前綴（或含完整物種名）
     就用編號補齊。名稱完整但與編號完全不相干時不硬套，照舊以名稱為準。
     Porygon (474:…) 這種名稱本身是另一隻、但同時是多邊獸Ｚ前綴的，也用編號 */
  for(var hi=0;hi<lines.length;hi++){
    var hm=lines[hi].trim().match(/^Pokemon\s*:\s*(.+?)\s*\(\s*(\d{1,4})\s*:[^()]*\)\s*$/i);
    if(!hm) continue;
    var dexSp=SPECIES[+hm[2]-1];
    if(!dexSp) break;
    var nameNorm=normName(hm[1])
      .replace(/^(?:alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|purified|gigantamax|dynamax)(?:\s+|$)/,"")
      .replace(/^(?:alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|purified|gigantamax|dynamax)(?:\s+|$)/,"")
      .trim();
    var dexNorm=normName(dexSp.en);
    if(!nameNorm || dexNorm.indexOf(nameNorm)===0
       || (" "+nameNorm+" ").indexOf(" "+dexNorm+" ")>=0)
      return {sp:dexSp,line:stripMarkup(lines[hi]),score:-1};
    break;
  }
  var best=null;
  lines.forEach(function(l,idx){
    var clean=stripMarkup(l);
    /* PvP／進化行的名字是進化後形態，只能出現在那一行，絕不能頂替第一行的原怪
       （單行格式整筆擠在一行、含 IV 時不算額外行，靠出現位置先後分辨） */
    var isExtraLine=!blockHasIV(clean) &&
      (/⚔/.test(l) || /\b(GL|UL|ML|LC|LL)\s*(?:#|No\.?|Rank)/i.test(clean)
       || /\b(Great|Ultra|Master) League\s*(?:#|No\.?|Rank)/i.test(clean)
       || /\b(evolves?|evolution|evolved form)\b/i.test(clean)
       || /^\s*(➡️|→|->)/.test(clean) || /進化/.test(clean));
    var pri=isExtraLine?2:(idx<2?0:1);
    var n=" "+normName(clean)+" ";
    SPECIES_SEARCH_KEYS.forEach(function(entry){
      var sp=entry.sp;
      var key=entry.key;
      var pos=n.indexOf(" "+key+" ");
      if(pos<0 && n.indexOf(" "+key+"s ")>=0) pos=n.indexOf(" "+key+"s ");
      if(pos>=0){
        /* 先比行別、再比行序與出現位置，名稱長度只作同位置的決勝：
           原怪名一定比進化名先出現，不能讓較長的進化名搶走第一行 */
        var score=pri*1000000 + idx*10000 + pos*10 - key.length;
        if(!best || score<best.score) best={sp:sp,line:clean,score:score};
      }
    });
  });
  return best;
}
function parseForm(sp,line,block){
  var hay=(line+" "+block.split("\n")[0]);
  var prefixZh="", suffixZh="", slugParts=[];
  /* Alola Cap 是帽子不是阿羅拉形態，先把地區帽子拿掉再判地區前綴 */
  var hayPrefix=hay.replace(/\b(alola|galar|hoenn|sinnoh|unova|kalos|paldea|original|partner|world)\s+cap\b/gi,"cap");
  FORM_PREFIX.forEach(function(f){
    if(f.slug==="shadow" && sp.dex===898) return; /* 蕾冠王 shadow 是靈幽馬，不是暗影 */
    if(f.re.test(hayPrefix) && !prefixZh){ prefixZh=f.zh; slugParts.push(f.slug); }
  });
  var low=" "+normName(hay)+" ";
  for(var i=0;i<FORM_SUFFIX.length;i++){
    var f=FORM_SUFFIX[i];
    if(low.indexOf(" "+f[0]+" ")>=0 || low.indexOf(" "+f[0]+" forme ")>=0){
      if(f[3] && f[3].indexOf(sp.dex)<0) continue;
      /* 避免把天氣 sunny/rainy 誤認形態（Castform 除外） */
      if((f[0]==="sunny"||f[0]==="rainy"||f[0]==="snowy") && sp.dex!==351) continue;
      if(f[0]==="zen" && sp.dex!==555) continue; /* Zen Headbutt 是招式意念頭錘，不是達摩形態 */
      if(f[0]==="shadow" && sp.dex===898) continue;
      suffixZh=f[1]; slugParts.push(f[2]); break;
    }
  }
  if(sp.dex===800 && suffixZh==="黃昏") suffixZh="黃昏之鬃";
  if(sp.dex===898 && !suffixZh && /\bshadow\b/i.test(hay)) suffixZh="靈幽馬";
  if((sp.dex===888||sp.dex===889) && suffixZh==="王") suffixZh=sp.dex===888?"劍之王":"盾之王";
  if((sp.dex===888||sp.dex===889) && !suffixZh && /\bhero\b/i.test(hay)) suffixZh="百戰勇者";
  if(isFlowerSpecies(sp) && !suffixZh) suffixZh=flowerSuffixZh(block);
  if(!suffixZh) suffixZh=specialFormSuffixZh(sp,block);
  /* 裝扮／特殊樣貌中文不可省略，查不到保留英文括號 */
  var costumeZh=costumeSuffixFromText(sp,line,block);
  if(costumeZh && !((sp.dex===585||sp.dex===586) && /^(春日|夏日|秋日|冬日)$/.test(costumeZh)))
    suffixZh=combineSuffixZh(suffixZh,costumeZh);
  var xy="";
  if(prefixZh==="超級"){
    var m=hay.match(/\bmega\b[^A-Za-z]*[A-Za-z'’.\- ]*?\b([XY])\b/i) || hay.match(/\b([XY])\s*$/);
    if(m) xy=m[1].toUpperCase();
  }
  var types=sp.types;
  var slug=speciesSlug(sp);
  var tries=[];
  if(slugParts.length){
    tries.push(slug+"-"+slugParts.join("-")+(xy?"-"+xy.toLowerCase():""));
    tries.push(slug+"-"+slugParts[slugParts.length-1]+(xy?"-"+xy.toLowerCase():""));
    tries.push(slug+"-"+slugParts[0]+(xy?"-"+xy.toLowerCase():""));
  }
  for(var t=0;t<tries.length;t++){
    if(FORM_DATA[tries[t]]){ types=FORM_DATA[tries[t]][1]; break; }
  }
  var zhName=sp.zh;
  if(sp.dex===646 && suffixZh==="闇黑") zhName="闇黑酋雷姆";
  else if(sp.dex===646 && suffixZh==="焰白") zhName="焰白酋雷姆";
  else{
    if(prefixZh) zhName=prefixZh+zhName;
    if(xy) zhName=zhName+xy;
    if(suffixZh && !(sp.dex===646)) zhName=zhName+"（"+suffixZh+"）";
  }
  return {zhName:zhName,types:types,prefixZh:prefixZh,suffixZh:suffixZh};
}

/* ---------- 暴力攻X 形態／裝扮代碼 ----------
   格式 Pokemon: Name (dex:form:costume:gender)，如 (122:1080:0:2)。
   form／costume 是 Pokémon GO 內部 enum（@na-ji/pogo-protos 2.271.0，
   Form 到 3387、Costume 0-87，76 無此值）；整表嵌入，代碼先查 enum 名，
   去掉物種前綴後餵回既有 parseForm（地區前綴／形態後綴／裝扮中文／屬性），
   查不到中文的描述保留英文不吃掉。form 與 dex 物種對不上（如舊測試的
   假代碼 1）就忽略代碼、照名稱解析，絕不硬套別隻的形態。 */
var POGO_FORM_ENUM="0:FORM_UNSET;1:UNOWN_A;2:UNOWN_B;3:UNOWN_C;4:UNOWN_D;5:UNOWN_E;6:UNOWN_F;7:UNOWN_G;8:UNOWN_H;9:UNOWN_I;10:UNOWN_J;11:UNOWN_K;12:UNOWN_L;13:UNOWN_M;14:UNOWN_N;15:UNOWN_O;16:UNOWN_P;17:UNOWN_Q;18:UNOWN_R;19:UNOWN_S;20:UNOWN_T;21:UNOWN_U;22:UNOWN_V;23:UNOWN_W;24:UNOWN_X;25:UNOWN_Y;26:UNOWN_Z;27:UNOWN_EXCLAMATION_POINT;28:UNOWN_QUESTION_MARK;29:CASTFORM_NORMAL;30:CASTFORM_SUNNY;31:CASTFORM_RAINY;32:CASTFORM_SNOWY;33:DEOXYS_NORMAL;34:DEOXYS_ATTACK;35:DEOXYS_DEFENSE;36:DEOXYS_SPEED;37:SPINDA_00;38:SPINDA_01;39:SPINDA_02;40:SPINDA_03;41:SPINDA_04;42:SPINDA_05;43:SPINDA_06;44:SPINDA_07;45:RATTATA_NORMAL;46:RATTATA_ALOLA;47:RATICATE_NORMAL;48:RATICATE_ALOLA;49:RAICHU_NORMAL;50:RAICHU_ALOLA;51:SANDSHREW_NORMAL;52:SANDSHREW_ALOLA;53:SANDSLASH_NORMAL;54:SANDSLASH_ALOLA;55:VULPIX_NORMAL;56:VULPIX_ALOLA;57:NINETALES_NORMAL;58:NINETALES_ALOLA;59:DIGLETT_NORMAL;60:DIGLETT_ALOLA;61:DUGTRIO_NORMAL;62:DUGTRIO_ALOLA;63:MEOWTH_NORMAL;64:MEOWTH_ALOLA;65:PERSIAN_NORMAL;66:PERSIAN_ALOLA;67:GEODUDE_NORMAL;68:GEODUDE_ALOLA;69:GRAVELER_NORMAL;70:GRAVELER_ALOLA;71:GOLEM_NORMAL;72:GOLEM_ALOLA;73:GRIMER_NORMAL;74:GRIMER_ALOLA;75:MUK_NORMAL;76:MUK_ALOLA;77:EXEGGUTOR_NORMAL;78:EXEGGUTOR_ALOLA;79:MAROWAK_NORMAL;80:MAROWAK_ALOLA;81:ROTOM_NORMAL;82:ROTOM_FROST;83:ROTOM_FAN;84:ROTOM_MOW;85:ROTOM_WASH;86:ROTOM_HEAT;87:WORMADAM_PLANT;88:WORMADAM_SANDY;89:WORMADAM_TRASH;90:GIRATINA_ALTERED;91:GIRATINA_ORIGIN;92:SHAYMIN_SKY;93:SHAYMIN_LAND;94:CHERRIM_OVERCAST;95:CHERRIM_SUNNY;96:SHELLOS_WEST_SEA;97:SHELLOS_EAST_SEA;98:GASTRODON_WEST_SEA;99:GASTRODON_EAST_SEA;100:ARCEUS_NORMAL;101:ARCEUS_FIGHTING;102:ARCEUS_FLYING;103:ARCEUS_POISON;104:ARCEUS_GROUND;105:ARCEUS_ROCK;106:ARCEUS_BUG;107:ARCEUS_GHOST;108:ARCEUS_STEEL;109:ARCEUS_FIRE;110:ARCEUS_WATER;111:ARCEUS_GRASS;112:ARCEUS_ELECTRIC;113:ARCEUS_PSYCHIC;114:ARCEUS_ICE;115:ARCEUS_DRAGON;116:ARCEUS_DARK;117:ARCEUS_FAIRY;118:BURMY_PLANT;119:BURMY_SANDY;120:BURMY_TRASH;121:SPINDA_08;122:SPINDA_09;123:SPINDA_10;124:SPINDA_11;125:SPINDA_12;126:SPINDA_13;127:SPINDA_14;128:SPINDA_15;129:SPINDA_16;130:SPINDA_17;131:SPINDA_18;132:SPINDA_19;133:MEWTWO_A;135:MEWTWO_NORMAL;136:BASCULIN_RED_STRIPED;137:BASCULIN_BLUE_STRIPED;138:DARMANITAN_STANDARD;139:DARMANITAN_ZEN;140:TORNADUS_INCARNATE;141:TORNADUS_THERIAN;142:THUNDURUS_INCARNATE;143:THUNDURUS_THERIAN;144:LANDORUS_INCARNATE;145:LANDORUS_THERIAN;146:KYUREM_NORMAL;147:KYUREM_BLACK;148:KYUREM_WHITE;149:KELDEO_ORDINARY;150:KELDEO_RESOLUTE;151:MELOETTA_ARIA;152:MELOETTA_PIROUETTE;157:ZUBAT_NORMAL;160:GOLBAT_NORMAL;163:BULBASAUR_NORMAL;166:IVYSAUR_NORMAL;169:VENUSAUR_NORMAL;172:CHARMANDER_NORMAL;175:CHARMELEON_NORMAL;178:CHARIZARD_NORMAL;181:SQUIRTLE_NORMAL;184:WARTORTLE_NORMAL;187:BLASTOISE_NORMAL;190:DRATINI_NORMAL;193:DRAGONAIR_NORMAL;196:DRAGONITE_NORMAL;199:SNORLAX_NORMAL;202:CROBAT_NORMAL;205:MUDKIP_NORMAL;208:MARSHTOMP_NORMAL;211:SWAMPERT_NORMAL;214:DROWZEE_NORMAL;217:HYPNO_NORMAL;224:CUBONE_NORMAL;229:HOUNDOUR_NORMAL;232:HOUNDOOM_NORMAL;235:POLIWAG_NORMAL;238:POLIWHIRL_NORMAL;241:POLIWRATH_NORMAL;244:POLITOED_NORMAL;247:SCYTHER_NORMAL;250:SCIZOR_NORMAL;253:MAGIKARP_NORMAL;256:GYARADOS_NORMAL;259:VENONAT_NORMAL;262:VENOMOTH_NORMAL;265:ODDISH_NORMAL;268:GLOOM_NORMAL;271:VILEPLUME_NORMAL;274:BELLOSSOM_NORMAL;277:HITMONCHAN_NORMAL;280:GROWLITHE_NORMAL;283:ARCANINE_NORMAL;286:PSYDUCK_NORMAL;289:GOLDUCK_NORMAL;292:RALTS_NORMAL;295:KIRLIA_NORMAL;298:GARDEVOIR_NORMAL;301:GALLADE_NORMAL;304:ABRA_NORMAL;307:KADABRA_NORMAL;310:ALAKAZAM_NORMAL;313:LARVITAR_NORMAL;316:PUPITAR_NORMAL;319:TYRANITAR_NORMAL;322:LAPRAS_NORMAL;585:DEERLING_SPRING;586:DEERLING_SUMMER;587:DEERLING_AUTUMN;588:DEERLING_WINTER;589:SAWSBUCK_SPRING;590:SAWSBUCK_SUMMER;591:SAWSBUCK_AUTUMN;592:SAWSBUCK_WINTER;593:GENESECT_NORMAL;594:GENESECT_SHOCK;595:GENESECT_BURN;596:GENESECT_CHILL;597:GENESECT_DOUSE;598:PIKACHU_NORMAL;600:WURMPLE_NORMAL;602:WOBBUFFET_NORMAL;610:CACNEA_NORMAL;613:CACTURNE_NORMAL;616:WEEDLE_NORMAL;619:KAKUNA_NORMAL;622:BEEDRILL_NORMAL;625:SEEDOT_NORMAL;628:NUZLEAF_NORMAL;631:SHIFTRY_NORMAL;634:MAGMAR_NORMAL;637:MAGMORTAR_NORMAL;640:ELECTABUZZ_NORMAL;643:ELECTIVIRE_NORMAL;646:MAREEP_NORMAL;649:FLAAFFY_NORMAL;652:AMPHAROS_NORMAL;655:MAGNEMITE_NORMAL;658:MAGNETON_NORMAL;661:MAGNEZONE_NORMAL;664:BELLSPROUT_NORMAL;667:WEEPINBELL_NORMAL;670:VICTREEBEL_NORMAL;677:PORYGON_NORMAL;680:PORYGON2_NORMAL;683:PORYGON_Z_NORMAL;688:TURTWIG_NORMAL;691:GROTLE_NORMAL;694:TORTERRA_NORMAL;697:EKANS_NORMAL;700:ARBOK_NORMAL;703:KOFFING_NORMAL;706:WEEZING_NORMAL;713:HITMONLEE_NORMAL;716:ARTICUNO_NORMAL;719:MISDREAVUS_NORMAL;722:MISMAGIUS_NORMAL;729:EXEGGCUTE_NORMAL;734:CARVANHA_NORMAL;737:SHARPEDO_NORMAL;740:OMANYTE_NORMAL;743:OMASTAR_NORMAL;746:TRAPINCH_NORMAL;749:VIBRAVA_NORMAL;752:FLYGON_NORMAL;755:BAGON_NORMAL;758:SHELGON_NORMAL;761:SALAMENCE_NORMAL;764:BELDUM_NORMAL;767:METANG_NORMAL;770:METAGROSS_NORMAL;773:ZAPDOS_NORMAL;776:NIDORAN_NORMAL;779:NIDORINA_NORMAL;782:NIDOQUEEN_NORMAL;785:NIDORINO_NORMAL;788:NIDOKING_NORMAL;791:STUNKY_NORMAL;794:SKUNTANK_NORMAL;797:SNEASEL_NORMAL;800:WEAVILE_NORMAL;803:GLIGAR_NORMAL;806:GLISCOR_NORMAL;809:MACHOP_NORMAL;812:MACHOKE_NORMAL;815:MACHAMP_NORMAL;818:CHIMCHAR_NORMAL;821:MONFERNO_NORMAL;824:INFERNAPE_NORMAL;827:SHUCKLE_NORMAL;830:ABSOL_NORMAL;833:MAWILE_NORMAL;836:MOLTRES_NORMAL;839:KANGASKHAN_NORMAL;846:RHYHORN_NORMAL;849:RHYDON_NORMAL;852:RHYPERIOR_NORMAL;855:MURKROW_NORMAL;858:HONCHKROW_NORMAL;861:GIBLE_NORMAL;864:GABITE_NORMAL;867:GARCHOMP_NORMAL;870:KRABBY_NORMAL;873:KINGLER_NORMAL;876:SHELLDER_NORMAL;879:CLOYSTER_NORMAL;888:HIPPOPOTAS_NORMAL;891:HIPPOWDON_NORMAL;894:PIKACHU_FALL_2019;895:SQUIRTLE_FALL_2019;896:CHARMANDER_FALL_2019;897:BULBASAUR_FALL_2019;898:PINSIR_NORMAL;901:PIKACHU_VS_2019;902:ONIX_NORMAL;905:STEELIX_NORMAL;908:SHUPPET_NORMAL;911:BANETTE_NORMAL;914:DUSKULL_NORMAL;917:DUSCLOPS_NORMAL;920:DUSKNOIR_NORMAL;923:SABLEYE_NORMAL;926:SNORUNT_NORMAL;929:GLALIE_NORMAL;932:SNOVER_NORMAL;935:ABOMASNOW_NORMAL;938:DELIBIRD_NORMAL;941:STANTLER_NORMAL;944:WEEZING_GALARIAN;945:ZIGZAGOON_NORMAL;946:ZIGZAGOON_GALARIAN;947:LINOONE_NORMAL;948:LINOONE_GALARIAN;949:PIKACHU_COPY_2019;950:VENUSAUR_COPY_2019;951:CHARIZARD_COPY_2019;952:BLASTOISE_COPY_2019;953:CATERPIE_NORMAL;956:METAPOD_NORMAL;959:BUTTERFREE_NORMAL;962:PIDGEY_NORMAL;965:PIDGEOTTO_NORMAL;968:PIDGEOT_NORMAL;971:SPEAROW_NORMAL;974:FEAROW_NORMAL;981:CLEFAIRY_NORMAL;984:CLEFABLE_NORMAL;987:JIGGLYPUFF_NORMAL;990:WIGGLYTUFF_NORMAL;993:PARAS_NORMAL;996:PARASECT_NORMAL;999:MANKEY_NORMAL;1002:PRIMEAPE_NORMAL;1005:TENTACOOL_NORMAL;1008:TENTACRUEL_NORMAL;1011:PONYTA_NORMAL;1014:RAPIDASH_NORMAL;1017:SLOWPOKE_NORMAL;1020:SLOWBRO_NORMAL;1023:FARFETCHD_NORMAL;1026:DODUO_NORMAL;1029:DODRIO_NORMAL;1032:SEEL_NORMAL;1035:DEWGONG_NORMAL;1038:GASTLY_NORMAL;1041:HAUNTER_NORMAL;1044:GENGAR_NORMAL;1047:VOLTORB_NORMAL;1050:ELECTRODE_NORMAL;1053:LICKITUNG_NORMAL;1056:CHANSEY_NORMAL;1059:TANGELA_NORMAL;1062:HORSEA_NORMAL;1065:SEADRA_NORMAL;1068:GOLDEEN_NORMAL;1071:SEAKING_NORMAL;1074:STARYU_NORMAL;1077:STARMIE_NORMAL;1080:MR_MIME_NORMAL;1083:JYNX_NORMAL;1086:TAUROS_NORMAL;1089:DITTO_NORMAL;1092:EEVEE_NORMAL;1095:VAPOREON_NORMAL;1098:JOLTEON_NORMAL;1101:FLAREON_NORMAL;1104:KABUTO_NORMAL;1107:KABUTOPS_NORMAL;1110:AERODACTYL_NORMAL;1115:MEW_NORMAL;1118:CHIKORITA_NORMAL;1121:BAYLEEF_NORMAL;1124:MEGANIUM_NORMAL;1127:CYNDAQUIL_NORMAL;1130:QUILAVA_NORMAL;1133:TYPHLOSION_NORMAL;1136:TOTODILE_NORMAL;1139:CROCONAW_NORMAL;1142:FERALIGATR_NORMAL;1145:SENTRET_NORMAL;1148:FURRET_NORMAL;1151:HOOTHOOT_NORMAL;1154:NOCTOWL_NORMAL;1157:LEDYBA_NORMAL;1160:LEDIAN_NORMAL;1163:SPINARAK_NORMAL;1166:ARIADOS_NORMAL;1169:CHINCHOU_NORMAL;1172:LANTURN_NORMAL;1175:PICHU_NORMAL;1178:CLEFFA_NORMAL;1181:IGGLYBUFF_NORMAL;1184:TOGEPI_NORMAL;1187:TOGETIC_NORMAL;1190:NATU_NORMAL;1193:XATU_NORMAL;1196:MARILL_NORMAL;1199:AZUMARILL_NORMAL;1202:SUDOWOODO_NORMAL;1205:HOPPIP_NORMAL;1208:SKIPLOOM_NORMAL;1211:JUMPLUFF_NORMAL;1214:AIPOM_NORMAL;1217:SUNKERN_NORMAL;1220:SUNFLORA_NORMAL;1223:YANMA_NORMAL;1226:WOOPER_NORMAL;1229:QUAGSIRE_NORMAL;1232:ESPEON_NORMAL;1235:UMBREON_NORMAL;1238:SLOWKING_NORMAL;1241:GIRAFARIG_NORMAL;1244:PINECO_NORMAL;1247:FORRETRESS_NORMAL;1250:DUNSPARCE_NORMAL;1253:SNUBBULL_NORMAL;1256:GRANBULL_NORMAL;1259:QWILFISH_NORMAL;1262:HERACROSS_NORMAL;1265:TEDDIURSA_NORMAL;1268:URSARING_NORMAL;1271:SLUGMA_NORMAL;1274:MAGCARGO_NORMAL;1277:SWINUB_NORMAL;1280:PILOSWINE_NORMAL;1283:CORSOLA_NORMAL;1286:REMORAID_NORMAL;1289:OCTILLERY_NORMAL;1292:MANTINE_NORMAL;1295:SKARMORY_NORMAL;1298:KINGDRA_NORMAL;1301:PHANPY_NORMAL;1304:DONPHAN_NORMAL;1307:SMEARGLE_NORMAL;1310:TYROGUE_NORMAL;1313:HITMONTOP_NORMAL;1316:SMOOCHUM_NORMAL;1319:ELEKID_NORMAL;1322:MAGBY_NORMAL;1325:MILTANK_NORMAL;1328:BLISSEY_NORMAL;1331:RAIKOU_NORMAL;1334:ENTEI_NORMAL;1337:SUICUNE_NORMAL;1340:LUGIA_NORMAL;1343:HO_OH_NORMAL;1346:CELEBI_NORMAL;1349:TREECKO_NORMAL;1352:GROVYLE_NORMAL;1355:SCEPTILE_NORMAL;1358:TORCHIC_NORMAL;1361:COMBUSKEN_NORMAL;1364:BLAZIKEN_NORMAL;1367:POOCHYENA_NORMAL;1370:MIGHTYENA_NORMAL;1379:SILCOON_NORMAL;1382:BEAUTIFLY_NORMAL;1385:CASCOON_NORMAL;1388:DUSTOX_NORMAL;1391:LOTAD_NORMAL;1394:LOMBRE_NORMAL;1397:LUDICOLO_NORMAL;1400:TAILLOW_NORMAL;1403:SWELLOW_NORMAL;1406:WINGULL_NORMAL;1409:PELIPPER_NORMAL;1412:SURSKIT_NORMAL;1415:MASQUERAIN_NORMAL;1418:SHROOMISH_NORMAL;1421:BRELOOM_NORMAL;1424:SLAKOTH_NORMAL;1427:VIGOROTH_NORMAL;1430:SLAKING_NORMAL;1433:NINCADA_NORMAL;1436:NINJASK_NORMAL;1439:SHEDINJA_NORMAL;1442:WHISMUR_NORMAL;1445:LOUDRED_NORMAL;1448:EXPLOUD_NORMAL;1451:MAKUHITA_NORMAL;1454:HARIYAMA_NORMAL;1457:AZURILL_NORMAL;1460:NOSEPASS_NORMAL;1463:SKITTY_NORMAL;1466:DELCATTY_NORMAL;1469:ARON_NORMAL;1472:LAIRON_NORMAL;1475:AGGRON_NORMAL;1478:MEDITITE_NORMAL;1481:MEDICHAM_NORMAL;1484:ELECTRIKE_NORMAL;1487:MANECTRIC_NORMAL;1490:PLUSLE_NORMAL;1493:MINUN_NORMAL;1496:VOLBEAT_NORMAL;1499:ILLUMISE_NORMAL;1502:ROSELIA_NORMAL;1505:GULPIN_NORMAL;1508:SWALOT_NORMAL;1511:WAILMER_NORMAL;1514:WAILORD_NORMAL;1517:NUMEL_NORMAL;1520:CAMERUPT_NORMAL;1523:TORKOAL_NORMAL;1526:SPOINK_NORMAL;1529:GRUMPIG_NORMAL;1532:SWABLU_NORMAL;1535:ALTARIA_NORMAL;1538:ZANGOOSE_NORMAL;1541:SEVIPER_NORMAL;1544:LUNATONE_NORMAL;1547:SOLROCK_NORMAL;1550:BARBOACH_NORMAL;1553:WHISCASH_NORMAL;1556:CORPHISH_NORMAL;1559:CRAWDAUNT_NORMAL;1562:BALTOY_NORMAL;1565:CLAYDOL_NORMAL;1568:LILEEP_NORMAL;1571:CRADILY_NORMAL;1574:ANORITH_NORMAL;1577:ARMALDO_NORMAL;1580:FEEBAS_NORMAL;1583:MILOTIC_NORMAL;1586:KECLEON_NORMAL;1589:TROPIUS_NORMAL;1592:CHIMECHO_NORMAL;1595:WYNAUT_NORMAL;1598:SPHEAL_NORMAL;1601:SEALEO_NORMAL;1604:WALREIN_NORMAL;1607:CLAMPERL_NORMAL;1610:HUNTAIL_NORMAL;1613:GOREBYSS_NORMAL;1616:RELICANTH_NORMAL;1619:LUVDISC_NORMAL;1622:REGIROCK_NORMAL;1625:REGICE_NORMAL;1628:REGISTEEL_NORMAL;1631:LATIAS_NORMAL;1634:LATIOS_NORMAL;1637:KYOGRE_NORMAL;1640:GROUDON_NORMAL;1643:RAYQUAZA_NORMAL;1646:JIRACHI_NORMAL;1649:PIPLUP_NORMAL;1652:PRINPLUP_NORMAL;1655:EMPOLEON_NORMAL;1658:STARLY_NORMAL;1661:STARAVIA_NORMAL;1664:STARAPTOR_NORMAL;1667:BIDOOF_NORMAL;1670:BIBAREL_NORMAL;1673:KRICKETOT_NORMAL;1676:KRICKETUNE_NORMAL;1679:SHINX_NORMAL;1682:LUXIO_NORMAL;1685:LUXRAY_NORMAL;1688:BUDEW_NORMAL;1691:ROSERADE_NORMAL;1694:CRANIDOS_NORMAL;1697:RAMPARDOS_NORMAL;1700:SHIELDON_NORMAL;1703:BASTIODON_NORMAL;1706:BURMY_NORMAL;1709:WORMADAM_NORMAL;1712:MOTHIM_NORMAL;1715:COMBEE_NORMAL;1718:VESPIQUEN_NORMAL;1721:PACHIRISU_NORMAL;1724:BUIZEL_NORMAL;1727:FLOATZEL_NORMAL;1730:CHERUBI_NORMAL;1733:CHERRIM_NORMAL;1736:SHELLOS_NORMAL;1739:GASTRODON_NORMAL;1742:AMBIPOM_NORMAL;1745:DRIFLOON_NORMAL;1748:DRIFBLIM_NORMAL;1751:BUNEARY_NORMAL;1754:LOPUNNY_NORMAL;1757:GLAMEOW_NORMAL;1760:PURUGLY_NORMAL;1763:CHINGLING_NORMAL;1766:BRONZOR_NORMAL;1769:BRONZONG_NORMAL;1772:BONSLY_NORMAL;1775:MIME_JR_NORMAL;1778:HAPPINY_NORMAL;1781:CHATOT_NORMAL;1784:SPIRITOMB_NORMAL;1787:MUNCHLAX_NORMAL;1790:RIOLU_NORMAL;1793:LUCARIO_NORMAL;1796:SKORUPI_NORMAL;1799:DRAPION_NORMAL;1802:CROAGUNK_NORMAL;1805:TOXICROAK_NORMAL;1808:CARNIVINE_NORMAL;1811:FINNEON_NORMAL;1814:LUMINEON_NORMAL;1817:MANTYKE_NORMAL;1820:LICKILICKY_NORMAL;1823:TANGROWTH_NORMAL;1826:TOGEKISS_NORMAL;1829:YANMEGA_NORMAL;1832:LEAFEON_NORMAL;1835:GLACEON_NORMAL;1838:MAMOSWINE_NORMAL;1841:PROBOPASS_NORMAL;1844:FROSLASS_NORMAL;1847:UXIE_NORMAL;1850:MESPRIT_NORMAL;1853:AZELF_NORMAL;1856:DIALGA_NORMAL;1859:PALKIA_NORMAL;1862:HEATRAN_NORMAL;1865:REGIGIGAS_NORMAL;1868:GIRATINA_NORMAL;1871:CRESSELIA_NORMAL;1874:PHIONE_NORMAL;1877:MANAPHY_NORMAL;1880:DARKRAI_NORMAL;1883:SHAYMIN_NORMAL;1886:VICTINI_NORMAL;1889:SNIVY_NORMAL;1892:SERVINE_NORMAL;1895:SERPERIOR_NORMAL;1898:TEPIG_NORMAL;1901:PIGNITE_NORMAL;1904:EMBOAR_NORMAL;1907:OSHAWOTT_NORMAL;1910:DEWOTT_NORMAL;1913:SAMUROTT_NORMAL;1916:PATRAT_NORMAL;1919:WATCHOG_NORMAL;1922:LILLIPUP_NORMAL;1925:HERDIER_NORMAL;1928:STOUTLAND_NORMAL;1931:PURRLOIN_NORMAL;1934:LIEPARD_NORMAL;1937:PANSAGE_NORMAL;1940:SIMISAGE_NORMAL;1943:PANSEAR_NORMAL;1946:SIMISEAR_NORMAL;1949:PANPOUR_NORMAL;1952:SIMIPOUR_NORMAL;1955:MUNNA_NORMAL;1958:MUSHARNA_NORMAL;1961:PIDOVE_NORMAL;1964:TRANQUILL_NORMAL;1967:UNFEZANT_NORMAL;1970:BLITZLE_NORMAL;1973:ZEBSTRIKA_NORMAL;1976:ROGGENROLA_NORMAL;1979:BOLDORE_NORMAL;1982:GIGALITH_NORMAL;1985:WOOBAT_NORMAL;1988:SWOOBAT_NORMAL;1991:DRILBUR_NORMAL;1994:EXCADRILL_NORMAL;1997:AUDINO_NORMAL;2000:TIMBURR_NORMAL;2003:GURDURR_NORMAL;2006:CONKELDURR_NORMAL;2009:TYMPOLE_NORMAL;2012:PALPITOAD_NORMAL;2015:SEISMITOAD_NORMAL;2018:THROH_NORMAL;2021:SAWK_NORMAL;2024:SEWADDLE_NORMAL;2027:SWADLOON_NORMAL;2030:LEAVANNY_NORMAL;2033:VENIPEDE_NORMAL;2036:WHIRLIPEDE_NORMAL;2039:SCOLIPEDE_NORMAL;2042:COTTONEE_NORMAL;2045:WHIMSICOTT_NORMAL;2048:PETILIL_NORMAL;2051:LILLIGANT_NORMAL;2054:SANDILE_NORMAL;2057:KROKOROK_NORMAL;2060:KROOKODILE_NORMAL;2063:DARUMAKA_NORMAL;2066:MARACTUS_NORMAL;2069:DWEBBLE_NORMAL;2072:CRUSTLE_NORMAL;2075:SCRAGGY_NORMAL;2078:SCRAFTY_NORMAL;2081:SIGILYPH_NORMAL;2084:YAMASK_NORMAL;2087:COFAGRIGUS_NORMAL;2090:TIRTOUGA_NORMAL;2093:CARRACOSTA_NORMAL;2096:ARCHEN_NORMAL;2099:ARCHEOPS_NORMAL;2102:TRUBBISH_NORMAL;2105:GARBODOR_NORMAL;2108:ZORUA_NORMAL;2111:ZOROARK_NORMAL;2114:MINCCINO_NORMAL;2117:CINCCINO_NORMAL;2120:GOTHITA_NORMAL;2123:GOTHORITA_NORMAL;2126:GOTHITELLE_NORMAL;2129:SOLOSIS_NORMAL;2132:DUOSION_NORMAL;2135:REUNICLUS_NORMAL;2138:DUCKLETT_NORMAL;2141:SWANNA_NORMAL;2144:VANILLITE_NORMAL;2147:VANILLISH_NORMAL;2150:VANILLUXE_NORMAL;2153:EMOLGA_NORMAL;2156:KARRABLAST_NORMAL;2159:ESCAVALIER_NORMAL;2162:FOONGUS_NORMAL;2165:AMOONGUSS_NORMAL;2168:FRILLISH_NORMAL;2171:JELLICENT_NORMAL;2174:ALOMOMOLA_NORMAL;2177:JOLTIK_NORMAL;2180:GALVANTULA_NORMAL;2183:FERROSEED_NORMAL;2186:FERROTHORN_NORMAL;2189:KLINK_NORMAL;2192:KLANG_NORMAL;2195:KLINKLANG_NORMAL;2198:TYNAMO_NORMAL;2201:EELEKTRIK_NORMAL;2204:EELEKTROSS_NORMAL;2207:ELGYEM_NORMAL;2210:BEHEEYEM_NORMAL;2213:LITWICK_NORMAL;2216:LAMPENT_NORMAL;2219:CHANDELURE_NORMAL;2222:AXEW_NORMAL;2225:FRAXURE_NORMAL;2228:HAXORUS_NORMAL;2231:CUBCHOO_NORMAL;2234:BEARTIC_NORMAL;2237:CRYOGONAL_NORMAL;2240:SHELMET_NORMAL;2243:ACCELGOR_NORMAL;2246:STUNFISK_NORMAL;2249:MIENFOO_NORMAL;2252:MIENSHAO_NORMAL;2255:DRUDDIGON_NORMAL;2258:GOLETT_NORMAL;2261:GOLURK_NORMAL;2264:PAWNIARD_NORMAL;2267:BISHARP_NORMAL;2270:BOUFFALANT_NORMAL;2273:RUFFLET_NORMAL;2276:BRAVIARY_NORMAL;2279:VULLABY_NORMAL;2282:MANDIBUZZ_NORMAL;2285:HEATMOR_NORMAL;2288:DURANT_NORMAL;2291:DEINO_NORMAL;2294:ZWEILOUS_NORMAL;2297:HYDREIGON_NORMAL;2300:LARVESTA_NORMAL;2303:VOLCARONA_NORMAL;2306:COBALION_NORMAL;2309:TERRAKION_NORMAL;2312:VIRIZION_NORMAL;2315:RESHIRAM_NORMAL;2318:ZEKROM_NORMAL;2321:MELTAN_NORMAL;2324:MELMETAL_NORMAL;2325:FALINKS_NORMAL;2326:RILLABOOM_NORMAL;2327:WURMPLE_SPRING_2020;2328:WOBBUFFET_SPRING_2020;2329:RATICATE_SPRING_2020;2330:FRILLISH_FEMALE;2331:JELLICENT_FEMALE;2332:PIKACHU_COSTUME_2020;2333:DRAGONITE_COSTUME_2020;2334:ONIX_COSTUME_2020;2335:MEOWTH_GALARIAN;2336:PONYTA_GALARIAN;2337:RAPIDASH_GALARIAN;2338:FARFETCHD_GALARIAN;2339:MR_MIME_GALARIAN;2340:CORSOLA_GALARIAN;2341:DARUMAKA_GALARIAN;2342:DARMANITAN_GALARIAN_STANDARD;2343:DARMANITAN_GALARIAN_ZEN;2344:YAMASK_GALARIAN;2345:STUNFISK_GALARIAN;2463:TOXTRICITY_LOW_KEY;2464:TOXTRICITY_AMPED;2477:SINISTEA_PHONY;2478:SINISTEA_ANTIQUE;2480:POLTEAGEIST_PHONY;2481:POLTEAGEIST_ANTIQUE;2501:OBSTAGOON_NORMAL;2504:PERRSERKER_NORMAL;2507:CURSOLA_NORMAL;2510:SIRFETCHD_NORMAL;2513:MR_RIME_NORMAL;2516:RUNERIGUS_NORMAL;2540:EISCUE_ICE;2541:EISCUE_NOICE;2542:INDEEDEE_MALE;2543:INDEEDEE_FEMALE;2544:MORPEKO_FULL_BELLY;2545:MORPEKO_HANGRY;2576:ZACIAN_CROWNED_SWORD;2577:ZACIAN_HERO;2578:ZAMAZENTA_CROWNED_SHIELD;2579:ZAMAZENTA_HERO;2580:ETERNATUS_ETERNAMAX;2581:ETERNATUS_NORMAL;2582:SLOWPOKE_GALARIAN;2583:SLOWBRO_GALARIAN;2584:SLOWKING_GALARIAN;2585:LAPRAS_COSTUME_2020;2586:GENGAR_COSTUME_2020;2587:PYROAR_NORMAL;2588:PYROAR_FEMALE;2589:MEOWSTIC_NORMAL;2590:MEOWSTIC_FEMALE;2591:ZYGARDE_TEN_PERCENT;2592:ZYGARDE_FIFTY_PERCENT;2593:ZYGARDE_COMPLETE;2594:VIVILLON_ARCHIPELAGO;2595:VIVILLON_CONTINENTAL;2596:VIVILLON_ELEGANT;2597:VIVILLON_FANCY;2598:VIVILLON_GARDEN;2599:VIVILLON_HIGH_PLAINS;2600:VIVILLON_ICY_SNOW;2601:VIVILLON_JUNGLE;2602:VIVILLON_MARINE;2603:VIVILLON_MEADOW;2604:VIVILLON_MODERN;2605:VIVILLON_MONSOON;2606:VIVILLON_OCEAN;2607:VIVILLON_POKEBALL;2608:VIVILLON_POLAR;2609:VIVILLON_RIVER;2610:VIVILLON_SANDSTORM;2611:VIVILLON_SAVANNA;2612:VIVILLON_SUN;2613:VIVILLON_TUNDRA;2614:FLABEBE_RED;2615:FLABEBE_YELLOW;2616:FLABEBE_ORANGE;2617:FLABEBE_BLUE;2618:FLABEBE_WHITE;2619:FLOETTE_RED;2620:FLOETTE_YELLOW;2621:FLOETTE_ORANGE;2622:FLOETTE_BLUE;2623:FLOETTE_WHITE;2624:FLORGES_RED;2625:FLORGES_YELLOW;2626:FLORGES_ORANGE;2627:FLORGES_BLUE;2628:FLORGES_WHITE;2629:FURFROU_NATURAL;2630:FURFROU_HEART;2631:FURFROU_STAR;2632:FURFROU_DIAMOND;2633:FURFROU_DEBUTANTE;2634:FURFROU_MATRON;2635:FURFROU_DANDY;2636:FURFROU_LA_REINE;2637:FURFROU_KABUKI;2638:FURFROU_PHARAOH;2639:AEGISLASH_SHIELD;2640:AEGISLASH_BLADE;2641:PUMPKABOO_SMALL;2642:PUMPKABOO_AVERAGE;2643:PUMPKABOO_LARGE;2644:PUMPKABOO_SUPER;2645:GOURGEIST_SMALL;2646:GOURGEIST_AVERAGE;2647:GOURGEIST_LARGE;2648:GOURGEIST_SUPER;2649:XERNEAS_NEUTRAL;2650:XERNEAS_ACTIVE;2651:HOOPA_CONFINED;2652:HOOPA_UNBOUND;2666:SABLEYE_COSTUME_2020_DEPRECATED;2668:SABLEYE_COSTUME_2020;2669:PIKACHU_ADVENTURE_HAT_2020;2670:PIKACHU_WINTER_2020;2671:DELIBIRD_WINTER_2020;2672:CUBCHOO_WINTER_2020;2673:SLOWPOKE_2020;2674:SLOWBRO_2021;2675:PIKACHU_KARIYUSHI;2676:PIKACHU_POP_STAR;2677:PIKACHU_ROCK_STAR;2678:PIKACHU_FLYING_5TH_ANNIV;2679:ORICORIO_BAILE;2680:ORICORIO_POMPOM;2681:ORICORIO_PAU;2683:ORICORIO_SENSU;2684:LYCANROC_MIDDAY;2685:LYCANROC_MIDNIGHT;2686:LYCANROC_DUSK;2687:WISHIWASHI_SOLO;2688:WISHIWASHI_SCHOOL;2689:SILVALLY_NORMAL;2690:SILVALLY_BUG;2691:SILVALLY_DARK;2692:SILVALLY_DRAGON;2693:SILVALLY_ELECTRIC;2694:SILVALLY_FAIRY;2695:SILVALLY_FIGHTING;2696:SILVALLY_FIRE;2697:SILVALLY_FLYING;2698:SILVALLY_GHOST;2699:SILVALLY_GRASS;2700:SILVALLY_GROUND;2701:SILVALLY_ICE;2702:SILVALLY_POISON;2703:SILVALLY_PSYCHIC;2704:SILVALLY_ROCK;2705:SILVALLY_STEEL;2706:SILVALLY_WATER;2707:MINIOR_METEOR_BLUE;2708:MINIOR_BLUE;2709:MINIOR_GREEN;2710:MINIOR_INDIGO;2711:MINIOR_ORANGE;2712:MINIOR_RED;2713:MINIOR_VIOLET;2714:MINIOR_YELLOW;2715:MIMIKYU_BUSTED;2716:MIMIKYU_DISGUISED;2717:NECROZMA_NORMAL;2718:NECROZMA_DUSK_MANE;2719:NECROZMA_DAWN_WINGS;2720:NECROZMA_ULTRA;2721:MAGEARNA_NORMAL;2722:MAGEARNA_ORIGINAL_COLOR;2723:URSHIFU_SINGLE_STRIKE;2724:URSHIFU_RAPID_STRIKE;2725:CALYREX_NORMAL;2726:CALYREX_ICE_RIDER;2727:CALYREX_SHADOW_RIDER;2728:VOLTORB_HISUIAN;2729:LUGIA_S;2730:HO_OH_S;2731:RAIKOU_S;2732:ENTEI_S;2733:SUICUNE_S;2734:SLOWKING_2022;2735:ELECTRODE_HISUIAN;2736:PIKACHU_FLYING_OKINAWA;2737:ROCKRUFF_DUSK;2739:MINIOR_METEOR_GREEN;2740:MINIOR_METEOR_INDIGO;2741:MINIOR_METEOR_ORANGE;2742:MINIOR_METEOR_RED;2743:MINIOR_METEOR_VIOLET;2744:MINIOR_METEOR_YELLOW;2745:SCATTERBUG_ARCHIPELAGO;2746:SCATTERBUG_CONTINENTAL;2747:SCATTERBUG_ELEGANT;2748:SCATTERBUG_FANCY;2749:SCATTERBUG_GARDEN;2750:SCATTERBUG_HIGH_PLAINS;2751:SCATTERBUG_ICY_SNOW;2752:SCATTERBUG_JUNGLE;2753:SCATTERBUG_MARINE;2754:SCATTERBUG_MEADOW;2755:SCATTERBUG_MODERN;2756:SCATTERBUG_MONSOON;2757:SCATTERBUG_OCEAN;2758:SCATTERBUG_POKEBALL;2759:SCATTERBUG_POLAR;2760:SCATTERBUG_RIVER;2761:SCATTERBUG_SANDSTORM;2762:SCATTERBUG_SAVANNA;2763:SCATTERBUG_SUN;2764:SCATTERBUG_TUNDRA;2765:SPEWPA_ARCHIPELAGO;2766:SPEWPA_CONTINENTAL;2767:SPEWPA_ELEGANT;2768:SPEWPA_FANCY;2769:SPEWPA_GARDEN;2770:SPEWPA_HIGH_PLAINS;2771:SPEWPA_ICY_SNOW;2772:SPEWPA_JUNGLE;2773:SPEWPA_MARINE;2774:SPEWPA_MEADOW;2775:SPEWPA_MODERN;2776:SPEWPA_MONSOON;2777:SPEWPA_OCEAN;2778:SPEWPA_POKEBALL;2779:SPEWPA_POLAR;2780:SPEWPA_RIVER;2781:SPEWPA_SANDSTORM;2782:SPEWPA_SAVANNA;2783:SPEWPA_SUN;2784:SPEWPA_TUNDRA;2785:DECIDUEYE_HISUIAN;2786:TYPHLOSION_HISUIAN;2787:SAMUROTT_HISUIAN;2788:QWILFISH_HISUIAN;2789:LILLIGANT_HISUIAN;2790:SLIGGOO_HISUIAN;2791:GOODRA_HISUIAN;2792:GROWLITHE_HISUIAN;2793:ARCANINE_HISUIAN;2794:SNEASEL_HISUIAN;2795:AVALUGG_HISUIAN;2796:ZORUA_HISUIAN;2797:ZOROARK_HISUIAN;2798:BRAVIARY_HISUIAN;2799:MOLTRES_GALARIAN;2800:ZAPDOS_GALARIAN;2801:ARTICUNO_GALARIAN;2802:ENAMORUS_INCARNATE;2803:ENAMORUS_THERIAN;2804:BASCULIN_WHITE_STRIPED;2805:PIKACHU_GOFEST_2022;2806:PIKACHU_WCS_2022;2807:BASCULEGION_NORMAL;2808:BASCULEGION_FEMALE;2809:DECIDUEYE_NORMAL;2810:SLIGGOO_NORMAL;2811:GOODRA_NORMAL;2812:AVALUGG_NORMAL;2813:PIKACHU_TSHIRT_01;2814:PIKACHU_TSHIRT_02;2815:PIKACHU_FLYING_01;2816:PIKACHU_FLYING_02;2817:URSALUNA_NORMAL;2820:BEARTIC_WINTER_2020;2821:LATIAS_S;2822:LATIOS_S;2823:ZYGARDE_COMPLETE_TEN_PERCENT;2824:ZYGARDE_COMPLETE_FIFTY_PERCENT;2825:PIKACHU_GOTOUR_2024_A;2826:PIKACHU_GOTOUR_2024_B;2827:PIKACHU_GOTOUR_2024_A_02;2828:PIKACHU_GOTOUR_2024_B_02;2829:DIALGA_ORIGIN;2830:PALKIA_ORIGIN;2831:ROCKRUFF_NORMAL;2832:PIKACHU_TSHIRT_03;2833:PIKACHU_FLYING_04;2834:PIKACHU_TSHIRT_04;2835:PIKACHU_TSHIRT_05;2836:PIKACHU_TSHIRT_06;2837:PIKACHU_TSHIRT_07;2838:PIKACHU_FLYING_05;2839:PIKACHU_FLYING_06;2840:PIKACHU_FLYING_07;2841:PIKACHU_FLYING_08;2842:PIKACHU_HORIZONS;2843:PIKACHU_GOFEST_2024_STIARA;2844:PIKACHU_GOFEST_2024_MTIARA;2845:EEVEE_GOFEST_2024_STIARA;2846:EEVEE_GOFEST_2024_MTIARA;2847:ESPEON_GOFEST_2024_SSCARF;2848:UMBREON_GOFEST_2024_MSCARF;2849:SNORLAX_WILDAREA_2024;2850:PIKACHU_DIWALI_2024;2856:PIKACHU_GOTOUR_2025_A;2857:PIKACHU_GOTOUR_2025_B;2858:PIKACHU_GOTOUR_2025_A_02;2859:PIKACHU_GOTOUR_2025_B_02;2860:DEDENNE_NORMAL;2861:WOOLOO_NORMAL;2862:DUBWOOL_NORMAL;2863:PIKACHU_KURTA;2864:PIKACHU_GOFEST_2025_GOGGLES_RED;2865:PIKACHU_GOFEST_2025_GOGGLES_BLUE;2866:PIKACHU_GOFEST_2025_GOGGLES_YELLOW;2867:PIKACHU_GOFEST_2025_MONOCLE_RED;2868:PIKACHU_GOFEST_2025_MONOCLE_BLUE;2869:PIKACHU_GOFEST_2025_MONOCLE_YELLOW;2870:FALINKS_GOFEST_2025_TRAIN_CONDUCTOR;2871:POLTCHAGEIST_COUNTERFEIT;2872:POLTCHAGEIST_ARTISAN;2873:SINISTCHA_UNREMARKABLE;2874:SINISTCHA_MASTERPIECE;2875:OGERPON_TEAL;2876:OGERPON_WELLSPRING;2877:OGERPON_HEARTHFLAME;2879:OGERPON_CORNERSTONE;2880:TERAPAGOS_NORMAL;2881:TERAPAGOS_TERASTAL;2882:TERAPAGOS_STELLAR;2981:OINKOLOGNE_NORMAL;2982:OINKOLOGNE_FEMALE;2983:MAUSHOLD_FAMILY_OF_THREE;2984:MAUSHOLD_FAMILY_OF_FOUR;2985:SQUAWKABILLY_GREEN;2986:SQUAWKABILLY_BLUE;2987:SQUAWKABILLY_YELLOW;2988:SQUAWKABILLY_WHITE;2989:PALAFIN_ZERO;2990:PALAFIN_HERO;2991:TATSUGIRI_CURLY;2992:TATSUGIRI_DROOPY;2993:TATSUGIRI_STRETCHY;2994:DUDUNSPARCE_TWO;2995:DUDUNSPARCE_THREE;2996:KORAIDON_APEX;2997:MIRAIDON_ULTIMATE;2998:GIMMIGHOUL_NORMAL;3000:GHOLDENGO_NORMAL;3001:AERODACTYL_SUMMER_2023;3002:PIKACHU_SUMMER_2023_A;3003:PIKACHU_SUMMER_2023_B;3004:PIKACHU_SUMMER_2023_C;3005:PIKACHU_SUMMER_2023_D;3006:TAUROS_PALDEA_COMBAT;3007:TAUROS_PALDEA_BLAZE;3008:TAUROS_PALDEA_AQUA;3009:WOOPER_PALDEA;3010:PIKACHU_SUMMER_2023_E;3011:PIKACHU_FLYING_03;3012:PIKACHU_JEJU;3013:PIKACHU_DOCTOR;3014:PIKACHU_WCS_2023;3015:PIKACHU_WCS_2024;3016:CINDERACE_NORMAL;3017:PIKACHU_WCS_2025;3018:GIMMIGHOUL_COIN_A1;3019:PSYDUCK_SWIM_2025;3020:BEWEAR_NORMAL;3021:BEWEAR_WILDAREA_2025;3022:CHESPIN_NORMAL;3023:QUILLADIN_NORMAL;3024:CHESNAUGHT_NORMAL;3025:FENNEKIN_NORMAL;3026:BRAIXEN_NORMAL;3027:DELPHOX_NORMAL;3028:FROAKIE_NORMAL;3029:FROGADIER_NORMAL;3030:GRENINJA_NORMAL;3031:BUNNELBY_NORMAL;3032:DIGGERSBY_NORMAL;3033:FLETCHLING_NORMAL;3034:FLETCHINDER_NORMAL;3035:TALONFLAME_NORMAL;3036:LITLEO_NORMAL;3037:SKIDDO_NORMAL;3038:GOGOAT_NORMAL;3039:PANCHAM_NORMAL;3040:PANGORO_NORMAL;3041:ESPURR_NORMAL;3042:HONEDGE_NORMAL;3043:DOUBLADE_NORMAL;3044:SPRITZEE_NORMAL;3045:AROMATISSE_NORMAL;3046:SWIRLIX_NORMAL;3047:SLURPUFF_NORMAL;3048:INKAY_NORMAL;3049:MALAMAR_NORMAL;3050:BINACLE_NORMAL;3051:BARBARACLE_NORMAL;3052:SKRELP_NORMAL;3053:DRAGALGE_NORMAL;3054:CLAUNCHER_NORMAL;3055:CLAWITZER_NORMAL;3056:HELIOPTILE_NORMAL;3057:HELIOLISK_NORMAL;3058:TYRUNT_NORMAL;3059:TYRANTRUM_NORMAL;3060:AMAURA_NORMAL;3061:AURORUS_NORMAL;3062:SYLVEON_NORMAL;3063:HAWLUCHA_NORMAL;3064:CARBINK_NORMAL;3065:GOOMY_NORMAL;3066:KLEFKI_NORMAL;3067:PHANTUMP_NORMAL;3068:TREVENANT_NORMAL;3069:BERGMITE_NORMAL;3070:NOIBAT_NORMAL;3071:NOIVERN_NORMAL;3072:XERNEAS_NORMAL;3073:YVELTAL_NORMAL;3074:DIANCIE_NORMAL;3075:VOLCANION_NORMAL;3076:ROWLET_NORMAL;3077:DARTRIX_NORMAL;3078:LITTEN_NORMAL;3079:TORRACAT_NORMAL;3080:INCINEROAR_NORMAL;3081:POPPLIO_NORMAL;3082:BRIONNE_NORMAL;3083:PRIMARINA_NORMAL;3084:PIKIPEK_NORMAL;3085:TRUMBEAK_NORMAL;3086:TOUCANNON_NORMAL;3087:YUNGOOS_NORMAL;3088:GUMSHOOS_NORMAL;3089:GRUBBIN_NORMAL;3090:CHARJABUG_NORMAL;3091:VIKAVOLT_NORMAL;3092:CRABRAWLER_NORMAL;3093:CRABOMINABLE_NORMAL;3094:CUTIEFLY_NORMAL;3095:RIBOMBEE_NORMAL;3096:MAREANIE_NORMAL;3097:TOXAPEX_NORMAL;3098:MUDBRAY_NORMAL;3099:MUDSDALE_NORMAL;3100:DEWPIDER_NORMAL;3101:ARAQUANID_NORMAL;3102:FOMANTIS_NORMAL;3103:LURANTIS_NORMAL;3104:MORELULL_NORMAL;3105:SHIINOTIC_NORMAL;3106:SALANDIT_NORMAL;3107:SALAZZLE_NORMAL;3108:STUFFUL_NORMAL;3109:BOUNSWEET_NORMAL;3110:STEENEE_NORMAL;3111:TSAREENA_NORMAL;3112:COMFEY_NORMAL;3113:ORANGURU_NORMAL;3114:PASSIMIAN_NORMAL;3115:WIMPOD_NORMAL;3116:GOLISOPOD_NORMAL;3117:SANDYGAST_NORMAL;3118:PALOSSAND_NORMAL;3119:PYUKUMUKU_NORMAL;3120:TYPE_NULL_NORMAL;3121:KOMALA_NORMAL;3122:TURTONATOR_NORMAL;3123:TOGEDEMARU_NORMAL;3124:BRUXISH_NORMAL;3125:DRAMPA_NORMAL;3126:DHELMISE_NORMAL;3127:JANGMO_O_NORMAL;3128:HAKAMO_O_NORMAL;3129:KOMMO_O_NORMAL;3130:TAPU_KOKO_NORMAL;3131:TAPU_LELE_NORMAL;3132:TAPU_BULU_NORMAL;3133:TAPU_FINI_NORMAL;3134:COSMOG_NORMAL;3135:COSMOEM_NORMAL;3136:SOLGALEO_NORMAL;3137:LUNALA_NORMAL;3138:NIHILEGO_NORMAL;3139:BUZZWOLE_NORMAL;3140:PHEROMOSA_NORMAL;3141:XURKITREE_NORMAL;3142:CELESTEELA_NORMAL;3143:KARTANA_NORMAL;3144:GUZZLORD_NORMAL;3145:MARSHADOW_NORMAL;3146:POIPOLE_NORMAL;3147:NAGANADEL_NORMAL;3148:STAKATAKA_NORMAL;3149:BLACEPHALON_NORMAL;3150:ZERAORA_NORMAL;3151:GROOKEY_NORMAL;3152:THWACKEY_NORMAL;3153:SCORBUNNY_NORMAL;3154:RABOOT_NORMAL;3155:SOBBLE_NORMAL;3156:DRIZZILE_NORMAL;3157:INTELEON_NORMAL;3158:SKWOVET_NORMAL;3159:GREEDENT_NORMAL;3160:ROOKIDEE_NORMAL;3161:CORVISQUIRE_NORMAL;3162:CORVIKNIGHT_NORMAL;3163:BLIPBUG_NORMAL;3164:DOTTLER_NORMAL;3165:ORBEETLE_NORMAL;3166:NICKIT_NORMAL;3167:THIEVUL_NORMAL;3168:GOSSIFLEUR_NORMAL;3169:ELDEGOSS_NORMAL;3170:CHEWTLE_NORMAL;3171:DREDNAW_NORMAL;3172:YAMPER_NORMAL;3173:BOLTUND_NORMAL;3174:ROLYCOLY_NORMAL;3175:CARKOL_NORMAL;3176:COALOSSAL_NORMAL;3177:APPLIN_NORMAL;3178:FLAPPLE_NORMAL;3179:APPLETUN_NORMAL;3180:SILICOBRA_NORMAL;3181:SANDACONDA_NORMAL;3182:CRAMORANT_NORMAL;3183:ARROKUDA_NORMAL;3184:BARRASKEWDA_NORMAL;3185:TOXEL_NORMAL;3186:SIZZLIPEDE_NORMAL;3187:CENTISKORCH_NORMAL;3188:CLOBBOPUS_NORMAL;3189:GRAPPLOCT_NORMAL;3190:HATENNA_NORMAL;3191:HATTREM_NORMAL;3192:HATTERENE_NORMAL;3193:IMPIDIMP_NORMAL;3194:MORGREM_NORMAL;3195:GRIMMSNARL_NORMAL;3196:MILCERY_NORMAL;3197:ALCREMIE_NORMAL;3198:PINCURCHIN_NORMAL;3199:SNOM_NORMAL;3200:FROSMOTH_NORMAL;3201:STONJOURNER_NORMAL;3202:CUFANT_NORMAL;3203:COPPERAJAH_NORMAL;3204:DRACOZOLT_NORMAL;3205:ARCTOZOLT_NORMAL;3206:DRACOVISH_NORMAL;3207:ARCTOVISH_NORMAL;3208:DURALUDON_NORMAL;3209:DREEPY_NORMAL;3210:DRAKLOAK_NORMAL;3211:DRAGAPULT_NORMAL;3212:KUBFU_NORMAL;3213:ZARUDE_NORMAL;3214:REGIELEKI_NORMAL;3215:REGIDRAGO_NORMAL;3216:GLASTRIER_NORMAL;3217:SPECTRIER_NORMAL;3218:WYRDEER_NORMAL;3219:KLEAVOR_NORMAL;3220:SNEASLER_NORMAL;3221:OVERQWIL_NORMAL;3222:SPRIGATITO_NORMAL;3223:FLORAGATO_NORMAL;3224:MEOWSCARADA_NORMAL;3225:FUECOCO_NORMAL;3226:CROCALOR_NORMAL;3227:SKELEDIRGE_NORMAL;3228:QUAXLY_NORMAL;3229:QUAXWELL_NORMAL;3230:QUAQUAVAL_NORMAL;3231:LECHONK_NORMAL;3232:TAROUNTULA_NORMAL;3233:SPIDOPS_NORMAL;3234:NYMBLE_NORMAL;3235:LOKIX_NORMAL;3236:PAWMI_NORMAL;3237:PAWMO_NORMAL;3238:PAWMOT_NORMAL;3239:TANDEMAUS_NORMAL;3240:FIDOUGH_NORMAL;3241:DACHSBUN_NORMAL;3242:SMOLIV_NORMAL;3243:DOLLIV_NORMAL;3244:ARBOLIVA_NORMAL;3245:NACLI_NORMAL;3246:NACLSTACK_NORMAL;3247:GARGANACL_NORMAL;3248:CHARCADET_NORMAL;3249:ARMAROUGE_NORMAL;3250:CERULEDGE_NORMAL;3251:TADBULB_NORMAL;3252:BELLIBOLT_NORMAL;3253:WATTREL_NORMAL;3254:KILOWATTREL_NORMAL;3255:MASCHIFF_NORMAL;3256:MABOSSTIFF_NORMAL;3257:SHROODLE_NORMAL;3258:GRAFAIAI_NORMAL;3259:BRAMBLIN_NORMAL;3260:BRAMBLEGHAST_NORMAL;3261:TOEDSCOOL_NORMAL;3262:TOEDSCRUEL_NORMAL;3263:KLAWF_NORMAL;3264:CAPSAKID_NORMAL;3265:SCOVILLAIN_NORMAL;3266:RELLOR_NORMAL;3267:RABSCA_NORMAL;3268:FLITTLE_NORMAL;3269:ESPATHRA_NORMAL;3270:TINKATINK_NORMAL;3271:TINKATUFF_NORMAL;3272:TINKATON_NORMAL;3273:WIGLETT_NORMAL;3274:WUGTRIO_NORMAL;3275:BOMBIRDIER_NORMAL;3276:FINIZEN_NORMAL;3277:VAROOM_NORMAL;3278:REVAVROOM_NORMAL;3279:CYCLIZAR_NORMAL;3280:ORTHWORM_NORMAL;3281:GLIMMET_NORMAL;3282:GLIMMORA_NORMAL;3283:GREAVARD_NORMAL;3284:HOUNDSTONE_NORMAL;3285:FLAMIGO_NORMAL;3286:CETODDLE_NORMAL;3287:CETITAN_NORMAL;3288:VELUZA_NORMAL;3289:DONDOZO_NORMAL;3290:ANNIHILAPE_NORMAL;3291:CLODSIRE_NORMAL;3292:FARIGIRAF_NORMAL;3293:KINGAMBIT_NORMAL;3294:GREATTUSK_NORMAL;3295:SCREAMTAIL_NORMAL;3296:BRUTEBONNET_NORMAL;3297:FLUTTERMANE_NORMAL;3298:SLITHERWING_NORMAL;3299:SANDYSHOCKS_NORMAL;3300:IRONTREADS_NORMAL;3301:IRONBUNDLE_NORMAL;3302:IRONHANDS_NORMAL;3303:IRONJUGULIS_NORMAL;3304:IRONMOTH_NORMAL;3305:IRONTHORNS_NORMAL;3306:FRIGIBAX_NORMAL;3307:ARCTIBAX_NORMAL;3308:BAXCALIBUR_NORMAL;3309:WOCHIEN_NORMAL;3310:CHIENPAO_NORMAL;3311:TINGLU_NORMAL;3312:CHIYU_NORMAL;3313:ROARINGMOON_NORMAL;3314:IRONVALIANT_NORMAL;3315:SUDOWOODO_WINTER_2025;3316:CHARJABUG_WINTER_2025;3317:VIKAVOLT_WINTER_2025;3318:PIKACHU_GOTOUR_2026_A;3319:PIKACHU_GOTOUR_2026_A_02;3320:PIKACHU_GOTOUR_2026_B;3321:PIKACHU_GOTOUR_2026_B_02;3322:PIKACHU_GOTOUR_2026_C;3323:PIKACHU_GOTOUR_2026_C_02;3324:WALKINGWAKE_NORMAL;3325:IRONLEAVES_NORMAL;3326:DIPPLIN_NORMAL;3327:OKIDOGI_NORMAL;3328:MUNKIDORI_NORMAL;3329:FEZANDIPITI_NORMAL;3330:ARCHALUDON_NORMAL;3331:HYDRAPPLE_NORMAL;3332:GOUGINGFIRE_NORMAL;3333:RAGINGBOLT_NORMAL;3334:IRONBOULDER_NORMAL;3335:IRONCROWN_NORMAL;3336:PECHARUNT_NORMAL;3337:DITTO_SPRING_2026_A;3338:DITTO_SPRING_2026_B;3339:CORSOLA_SPRING_2026;3340:PIKACHU_BB_2026;3341:PIKACHU_VISOR_2026;3342:PIKACHU_FOSSIL_2026;3343:PIKACHU_GOFEST_2026_CAP_BLUE;3344:PIKACHU_GOFEST_2026_CAP_RED;3345:PIKACHU_GOFEST_2026_CAP_YELLOW;3346:CATERPIE_GOFEST_2026;3348:PIKACHU_ANNIVERSARY_2026;3349:CRAMORANT_GULPING;3350:CRAMORANT_GORGING;3351:GIMMIGHOUL_COIN_A2_2026;3352:PIKACHU_PXP_2026;3353:PIKACHU_WCS_2026;3354:CHARMANDER_GOGGLES_2026;3355:CHARMELEON_GOGGLES_2026;3356:CHARIZARD_GOGGLES_2026;3357:PIKACHU_GLASS_HELMET_2026;3358:PIKACHU_ANNIVERSARY_2026_MALAYSIA_01;3359:PIKACHU_ANNIVERSARY_2026_SINGAPORE_01;3360:PIKACHU_ANNIVERSARY_2026_TAIWAN_01;3361:PIKACHU_K_2026_A_01;3362:ZUBAT_HALLOWEEN_2026_01;3363:GOLBAT_HALLOWEEN_2026_01;3364:CROBAT_HALLOWEEN_2026_01;3365:SINISTEA_P_HALLOWEEN_2026_01;3366:SINISTEA_A_HALLOWEEN_2026_01;3367:POLTEAGEIST_P_HALLOWEEN_2026_01;3368:POLTEAGEIST_A_HALLOWEEN_2026_01;3369:MACHAMP_WILDAREA_2026_01;3370:WOOPER_PALDEA_WINTER_2026_01;3371:CLODSIRE_WINTER_2026_01;3372:TANGELA_WINTER_2026_01;3373:TANGROWTH_WINTER_2026_01;3375:PIKACHU_ANNIVERSARY_2026_PHILIPPINE_01;3376:PIKACHU_ANNIVERSARY_2026_THAILAND_01;3377:PIKACHU_K_2026_B_01;3378:PIKACHU_ANNIVERSARY_2026_INDONESIA_01;3379:PIKACHU_HALLOWEEN_2026;3380:MINIOR_METEOR;3381:PIKACHU_GOTOUR_2027_A;3382:PIKACHU_GOTOUR_2027_B;3383:PIKACHU_GOTOUR_2027_A_02;3384:PIKACHU_GOTOUR_2027_B_02;3385:BOUNSWEET_FEB_2027;3386:STEENEE_FEB_2027;3387:TSAREENA_FEB_2027";
var POGO_COSTUME_ENUM="0:UNSET;1:HOLIDAY_2016;2:ANNIVERSARY;3:ONE_YEAR_ANNIVERSARY;4:HALLOWEEN_2017;5:SUMMER_2018;6:FALL_2018;7:NOVEMBER_2018;8:WINTER_2018;9:FEB_2019;10:MAY_2019_NOEVOLVE;11:JAN_2020_NOEVOLVE;12:APRIL_2020_NOEVOLVE;13:SAFARI_2020_NOEVOLVE;14:SPRING_2020_NOEVOLVE;15:SUMMER_2020_NOEVOLVE;16:FALL_2020_NOEVOLVE;17:WINTER_2020_NOEVOLVE;18:NOT_FOR_RELEASE_ALPHA;19:NOT_FOR_RELEASE_BETA;20:NOT_FOR_RELEASE_GAMMA;21:NOT_FOR_RELEASE_NOEVOLVE;22:KANTO_2020_NOEVOLVE;23:JOHTO_2020_NOEVOLVE;24:HOENN_2020_NOEVOLVE;25:SINNOH_2020_NOEVOLVE;26:HALLOWEEN_2020_NOEVOLVE;27:COSTUME_1;28:COSTUME_2;29:COSTUME_3;30:COSTUME_4;31:COSTUME_5;32:COSTUME_6;33:COSTUME_7;34:COSTUME_8;35:COSTUME_9;36:COSTUME_10;37:COSTUME_1_NOEVOLVE;38:COSTUME_2_NOEVOLVE;39:COSTUME_3_NOEVOLVE;40:COSTUME_4_NOEVOLVE;41:COSTUME_5_NOEVOLVE;42:COSTUME_6_NOEVOLVE;43:COSTUME_7_NOEVOLVE;44:COSTUME_8_NOEVOLVE;45:COSTUME_9_NOEVOLVE;46:COSTUME_10_NOEVOLVE;47:GOFEST_2021_NOEVOLVE;48:FASHION_2021_NOEVOLVE;49:HALLOWEEN_2021_NOEVOLVE;50:GEMS_1_2021_NOEVOLVE;51:GEMS_2_2021_NOEVOLVE;52:HOLIDAY_2021_NOEVOLVE;53:TCG_2022_NOEVOLVE;54:JAN_2022_NOEVOLVE;55:GOFEST_2022_NOEVOLVE;56:ANNIVERSARY_2022_NOEVOLVE;57:FALL_2022;58:FALL_2022_NOEVOLVE;59:HOLIDAY_2022;60:JAN_2023_NOEVOLVE;61:GOTOUR_2023_BANDANA_NOEVOLVE;62:GOTOUR_2023_HAT_NOEVOLVE;63:SPRING_2023;64:SPRING_2023_MYSTIC;65:SPRING_2023_VALOR;66:SPRING_2023_INSTINCT;67:NIGHTCAP;68:MAY_2023;69:PI;70:FALL_2023;71:FALL_2023_NOEVOLVE;72:PI_NOEVOLVE;73:HOLIDAY_2023;74:JAN_2024;75:SPRING_2024;77:SUMMER_2024;78:ANNIVERSARY_2024;79:FALL_2024;80:WINTER_2024;81:FASHION_2025;82:HORIZONS_2025_NOEVOLVE;83:ROYAL_NOEVOLVE;84:INDONESIA_2025_NOEVOLVE;85:HALLOWEEN_2025;86:SPRING_2026_A;87:SPRING_2026_B";
var POGO_FORM_BY_ID={}, POGO_COSTUME_BY_ID={};
POGO_FORM_ENUM.split(";").forEach(function(p){ var i=p.indexOf(":"); POGO_FORM_BY_ID[p.slice(0,i)]=p.slice(i+1); });
POGO_COSTUME_ENUM.split(";").forEach(function(p){ var i=p.indexOf(":"); POGO_COSTUME_BY_ID[p.slice(0,i)]=p.slice(i+1); });
/* enum 名是泛稱（WINTER_2026 等）、實際裝扮依物種而定，已知者覆寫中文；
   其餘走通用翻譯，保留年份／編號不丟資訊 */
var POGO_FORM_OVERRIDE={
  133:{prefixZh:"裝甲"},                       /* MEWTWO_A 裝甲超夢 */
  2671:{suffixZh:"蝴蝶結"},                   /* DELIBIRD_WINTER_2020 */
  2820:{suffixZh:"假日圍巾"},                 /* BEARTIC_WINTER_2020 */
  2672:{suffixZh:"假日圍巾"},                 /* CUBCHOO_WINTER_2020 */
  2673:{suffixZh:"2020眼鏡"},                 /* SLOWPOKE_2020 */
  2674:{suffixZh:"2021眼鏡"},                 /* SLOWBRO_2021 */
  2734:{suffixZh:"2022眼鏡"},                 /* SLOWKING_2022 */
  3370:{prefixZh:"帕底亞",suffixZh:"聖誕帽",slug:"paldea"}, /* WOOPER_PALDEA_WINTER_2026_01 */
  3371:{suffixZh:"聖誕帽"},                   /* CLODSIRE_WINTER_2026_01 */
  3372:{suffixZh:"聖誕花圈"},                 /* TANGELA_WINTER_2026_01 */
  3373:{suffixZh:"聖誕花圈"},                 /* TANGROWTH_WINTER_2026_01 */
  149:{suffixZh:"平常的樣子"},                /* KELDEO_ORDINARY */
  2649:{suffixZh:"靜止"},                     /* XERNEAS_NEUTRAL */
  2650:{suffixZh:"活躍"},                     /* XERNEAS_ACTIVE */
  2629:{suffixZh:"原始的樣子"},               /* FURFROU_NATURAL */
  2687:{suffixZh:"單獨的樣子"},               /* WISHIWASHI_SOLO */
  2580:{suffixZh:"無極巨化"},                 /* ETERNATUS_ETERNAMAX */
  2675:{suffixZh:"嘉利吉襯衫"},               /* PIKACHU_KARIYUSHI */
  2823:{suffixZh:"10%完全體"},                /* ZYGARDE_COMPLETE_TEN_PERCENT */
  2824:{suffixZh:"50%完全體"},                /* ZYGARDE_COMPLETE_FIFTY_PERCENT */
  3365:{suffixZh:"贗品・萬聖節2026"},         /* SINISTEA_P_HALLOWEEN_2026_01 */
  3366:{suffixZh:"真品・萬聖節2026"},         /* SINISTEA_A_HALLOWEEN_2026_01 */
  3367:{suffixZh:"贗品・萬聖節2026"},         /* POLTEAGEIST_P_HALLOWEEN_2026_01 */
  3368:{suffixZh:"真品・萬聖節2026"},         /* POLTEAGEIST_A_HALLOWEEN_2026_01 */
  3380:{suffixZh:"流星"}                      /* MINIOR_METEOR */
};
var POGO_TYPE_ZH={normal:"一般",fighting:"格鬥",flying:"飛行",poison:"毒",ground:"地面",
  rock:"岩石",bug:"蟲",ghost:"幽靈",steel:"鋼",fire:"火",water:"水",grass:"草",
  electric:"電",psychic:"超能力",ice:"冰",dragon:"龍",dark:"惡",fairy:"妖精"};
var POGO_TYPE_CODE={normal:"a",fighting:"b",flying:"c",poison:"d",ground:"e",rock:"f",
  bug:"g",ghost:"h",steel:"i",fire:"j",water:"k",grass:"l",electric:"m",psychic:"n",
  ice:"o",dragon:"p",dark:"q",fairy:"r"};
function pogoEnumBases(sp){
  var en=sp.en.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  var parts=en.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  var bases=[parts.join("_"),parts.join("")];
  if(sp.dex===29||sp.dex===32) bases.push("NIDORAN");
  if(sp.dex===439) bases.push("MIME_JR");
  return bases;
}
/* enum 名去掉物種前綴剩下的形態字；對不上物種回 null */
function pogoFormRemainder(sp,enumName){
  if(!enumName||enumName==="FORM_UNSET") return null;
  var bases=pogoEnumBases(sp);
  for(var i=0;i<bases.length;i++){
    if(enumName===bases[i]) return "";
    if(enumName.indexOf(bases[i]+"_")===0) return enumName.slice(bases[i].length+1);
  }
  return null;
}
function pogoDescriptorPhrase(sp,remainder){
  var tokens=remainder.split("_").filter(function(t){
    return t && t!=="NOEVOLVE" && t!=="DEPRECATED";
  });
  if(sp.dex===201){ /* 未知圖騰字母／符號 */
    if(tokens.join("_")==="EXCLAMATION_POINT") return "!";
    if(tokens.join("_")==="QUESTION_MARK") return "?";
    return tokens.join(" ");
  }
  if(sp.dex===327 && tokens.length===1 && /^\d+$/.test(tokens[0]))
    return "#"+tokens[0]; /* 晃晃斑花紋編號 */
  if(sp.dex===774){ /* 小隕星：METEOR_BLUE→blue meteor、BLUE→blue core */
    if(tokens[0]==="METEOR"&&tokens[1]) return tokens[1].toLowerCase()+" meteor";
    if(tokens.length===1&&tokens[0]!=="METEOR") return tokens[0].toLowerCase()+" core";
  }
  if(sp.dex===718){ /* 基格爾德百分比 */
    var pct=tokens.indexOf("TEN")>=0?"10%":(tokens.indexOf("FIFTY")>=0?"50%":"");
    if(pct) return pct+(tokens.indexOf("COMPLETE")>=0?" complete":"");
  }
  if((sp.dex===854||sp.dex===855)&&tokens.length>1){
    if(tokens[0]==="P") tokens[0]="PHONY";
    if(tokens[0]==="A") tokens[0]="ANTIQUE";
  }
  if(sp.dex===649&&tokens.length===1&&tokens[0]!=="NORMAL") tokens.push("DRIVE"); /* 蓋諾賽克特卡帶 */
  if(sp.dex===676&&tokens.length>=1) tokens.push("TRIM"); /* 多麗米亞修剪 */
  var phrase=tokens.map(function(t){
    if(t==="S"&&tokens.length===1) return "shadow"; /* LUGIA_S 等暗影 */
    if(t==="COPY") return "clone";
    if(t==="GOTOUR") return "go tour";
    if(t==="GOFEST") return "go fest";
    if(t==="TSHIRT") return "t shirt";
    if(t==="POMPOM") return "pom pom";
    if(t==="PAU") return "pa u";
    if(t==="EXCLAMATION") return "exclamation";
    return t.toLowerCase();
  }).join(" ");
  return phrase;
}
/* Costume enum 是活動泛稱，翻成中文活動名（年份／編號保留） */
function pogoCostumeZh(costumeId){
  var name=POGO_COSTUME_BY_ID[costumeId];
  if(!name||name==="UNSET") return "";
  var tokens=name.split("_").filter(function(t){ return t!=="NOEVOLVE"; });
  var WORD={holiday:"假日",anniversary:"週年",one:"一",year:"年",halloween:"萬聖節",
    summer:"夏日",fall:"秋季",winter:"冬日",spring:"春季",safari:"探險",kanto:"關都",
    johto:"城都",hoenn:"豐緣",sinnoh:"神奧",costume:"裝扮",gofest:"GO Fest",
    fashion:"時尚",gems:"寶石",tcg:"TCG",gotour:"GO Tour",bandana:"頭巾",hat:"帽子",
    mystic:"神秘隊",valor:"勇氣隊",instinct:"直覺隊",nightcap:"睡帽",pi:"π",
    horizons:"地平線",royal:"皇家",indonesia:"印尼",not:"未",for:"",release:"釋出",
    alpha:"Alpha",beta:"Beta",gamma:"Gamma",jan:"一月",feb:"二月",may:"五月",
    april:"四月",november:"十一月",a:"A",b:"B"};
  var out="";
  tokens.forEach(function(t){
    var w=WORD[t.toLowerCase()];
    if(w===undefined) w=/^\d+$/.test(t)?t:(t.charAt(0)+t.slice(1).toLowerCase());
    if(!w) return;
    out+=(!out||/^\d+$/.test(w)||/[一-鿿]$/.test(out)||/[一-鿿]/.test(w))?w:" "+w;
  });
  return out;
}
/* 暴力攻X 代碼 → 形態結果（同 parseForm 回傳形狀）；無代碼／對不上回 null */
function parsePogoCodes(sp,block){
  if(!sp) return null;
  var m=(block||"").match(/Pokemon\s*:[^\n]*\(\s*(\d{1,4})\s*:\s*(\d{1,5})\s*:\s*(\d{1,3})\s*:\s*0?[123]\s*\)/i);
  if(!m||+m[1]!==sp.dex) return null;
  var formId=+m[2], costumeId=+m[3];
  var costumeZh=pogoCostumeZh(costumeId);
  var override=POGO_FORM_OVERRIDE[formId];
  var enumName=POGO_FORM_BY_ID[formId];
  var remainder=enumName?pogoFormRemainder(sp,enumName):null;
  if(remainder===null && !override && !costumeZh) return null;
  var form=null;
  if(override){
    form={zhName:sp.zh,types:sp.types,prefixZh:override.prefixZh||"",suffixZh:override.suffixZh||""};
    if(override.slug&&FORM_DATA[speciesSlug(sp)+"-"+override.slug])
      form.types=FORM_DATA[speciesSlug(sp)+"-"+override.slug][1];
  }else if(remainder!==null){
    var phrase=pogoDescriptorPhrase(sp,remainder);
    if(!phrase||phrase==="normal"){
      form={zhName:sp.zh,types:sp.types,prefixZh:"",suffixZh:""};
    }else if((sp.dex===493||sp.dex===773)&&POGO_TYPE_ZH[phrase]){
      /* 阿爾宙斯／銀伴戰獸屬性形態：中文屬性＋該屬性圖示 */
      form={zhName:sp.zh,types:POGO_TYPE_CODE[phrase],prefixZh:"",
            suffixZh:phrase==="normal"?"":POGO_TYPE_ZH[phrase]+"屬性"};
    }else{
      var synthetic=sp.en+" "+phrase;
      form=parseForm(sp,synthetic,synthetic);
      /* parseForm 沒翻出後綴時：先查形態表同名詞（粉蝶蟲花紋等限定
         圖鑑的詞，代碼已確定物種可直接套），再翻裝扮詞，
         最後英文描述保留不吃掉 */
      {
        var exact=null;
        for(var fi=0;fi<FORM_SUFFIX.length;fi++){
          if(FORM_SUFFIX[fi][0]===phrase||FORM_SUFFIX[fi][0]===phrase+" mask"
             ||FORM_SUFFIX[fi][0]===phrase+" plumage"
             ||FORM_SUFFIX[fi][0]===phrase+" segment"
             ||FORM_SUFFIX[fi][0]===phrase+" face"){ exact=FORM_SUFFIX[fi][1]; break; }
        }
        if(exact) form.suffixZh=exact;
        else if(!form.prefixZh){
          var kept=form.suffixZh||translateDescriptor(phrase);
          if(kept) form.suffixZh=kept
            .replace(/\bspring\b/gi,"春季").replace(/\bwildarea\b/gi,"曠野地帶")
            .replace(/\bhorizons\b/gi,"地平線").replace(/\bdiwali\b/gi,"排燈節")
            .replace(/\bjeju\b/gi,"濟州").replace(/\bdoctor\b/gi,"博士")
            .replace(/\bswim\b/gi,"游泳").replace(/\bfossil\b/gi,"化石")
            .replace(/\bglass\b/gi,"玻璃").replace(/\bfeb\b/gi,"二月")
            .replace(/\bcoin\b/gi,"硬幣").replace(/\badventure\b/gi,"冒險")
            .replace(/\bgo tour\b/gi,"GO Tour").replace(/\bwcs\b/gi,"WCS")
            .replace(/\bpxp\b/gi,"PXP");
        }
      }
      /* 屬性用形態 slug 查 FORM_DATA 補（galarian→galar 等） */
      var slugTry=phrase.replace(/\s+/g,"-")
        .replace(/galarian/g,"galar").replace(/hisuian/g,"hisui")
        .replace(/-?\d{4}(-\d+)?$/,"").replace(/-$/,"");
      var fd=FORM_DATA[speciesSlug(sp)+"-"+slugTry]
        ||FORM_DATA[speciesSlug(sp)+"-"+slugTry+"-mask"]
        ||FORM_DATA[speciesSlug(sp)+"-"+slugTry+"-plumage"]
        ||FORM_DATA[speciesSlug(sp)+"-"+slugTry+"-segment"];
      if(fd) form.types=fd[1];
    }
  }else{
    form={zhName:sp.zh,types:sp.types,prefixZh:"",suffixZh:""};
  }
  if(costumeZh) form.suffixZh=combineSuffixZh(form.suffixZh,costumeZh);
  /* 重組中文名（同 parseForm 規則） */
  var zhName=sp.zh;
  if(sp.dex===646&&form.suffixZh==="闇黑") zhName="闇黑酋雷姆";
  else if(sp.dex===646&&form.suffixZh==="焰白") zhName="焰白酋雷姆";
  else{
    if(form.prefixZh) zhName=form.prefixZh+zhName;
    if(form.suffixZh&&sp.dex!==646) zhName=zhName+"（"+form.suffixZh+"）";
  }
  form.zhName=zhName;
  form.pogoFormId=formId; form.pogoFormName=enumName||"";
  form.pogoCostumeId=costumeId;
  return form;
}

/* ---------- 進化／PvP 行的寶可夢名翻譯（中文＋天城文） ---------- */
function escapeRegExp(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
var SPECIES_PATTERNS = SPECIES.map(function(sp){
  var pat = sp.en.split(/[\s\-]+/).map(function(w){
    return escapeRegExp(w).replace(/’/g,"['’]").replace(/é/g,"[eé]")
      .replace(/\\\./g,"\\.?").replace(/:/g,":?");
  }).join("[\\s\\-]+");
  return {sp:sp, re:new RegExp("(^|[^A-Za-zÀ-ÖØ-öø-ÿ])("+pat+")(?![A-Za-zÀ-ÖØ-öø-ÿ])","gi")};
});
/* 無撇號／無性別符號的常見寫法 */
SPECIES_PATTERNS.push(
  {sp:SPECIES[82],  re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Farfetchd)(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi},
  {sp:SPECIES[864], re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Sirfetchd)(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi},
  {sp:SPECIES[28],  re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Nidoran[\s\-]+female)(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi},
  {sp:SPECIES[31],  re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Nidoran[\s\-]+male)(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi},
  {sp:SPECIES[28],  re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Nidoran[\s\-]+f)(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi},
  {sp:SPECIES[31],  re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Nidoran[\s\-]+m)(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi},
  {sp:SPECIES[28],  re:/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(Nidoran)(?![A-Za-zÀ-ÖØ-öø-ÿ♀♂])/gi}
);
var FORM_WORD_ZH = {};
var FORM_WORD_DEX = {};
FORM_SUFFIX.forEach(function(f){
  if(!FORM_WORD_ZH[f[0]]) FORM_WORD_ZH[f[0]]=f[1];
  if(f[3] && !FORM_WORD_DEX[f[0]]) FORM_WORD_DEX[f[0]]=f[3];
});
[["alolan","阿羅拉"],["galarian","伽勒爾"],["hisuian","洗翠"],["paldean","帕底亞"],
 ["mega","超級"],["primal","原始"],["armored","裝甲"],["gigantamax","超極巨化"],
 ["dynamax","極巨化"],["shadow","暗影"],["purified","淨化"],
 ["alola","阿羅拉"],["galar","伽勒爾"],["hisui","洗翠"],["paldea","帕底亞"]
].forEach(function(f){ FORM_WORD_ZH[f[0]]=f[1]; });
var FORM_WORDS_SORTED = Object.keys(FORM_WORD_ZH).sort(function(a,b){return b.length-a.length;});
var FORM_SLUG_ZH = {};
var FORM_SLUG_DEX = {};
FORM_SUFFIX.forEach(function(f){
  if(!FORM_SLUG_ZH[f[2]]) FORM_SLUG_ZH[f[2]]=f[1];
  if(f[3] && !FORM_SLUG_DEX[f[2]]) FORM_SLUG_DEX[f[2]]=f[3];
});
[["alola","阿羅拉"],["galar","伽勒爾"],["hisui","洗翠"],["paldea","帕底亞"],
 ["mega","超級"],["primal","原始"],["armored","裝甲"],["gmax","超極巨化"],
 ["dynamax","極巨化"],["shadow","暗影"],["purified","淨化"],
 ["origin-forme","起源"],["therian-forme","靈獸"],["incarnate-forme","化身"]
].forEach(function(f){ FORM_SLUG_ZH[f[0]]=f[1]; });
var FORM_PREFIX_ZH = {"阿羅拉":1,"伽勒爾":1,"洗翠":1,"帕底亞":1,"超級":1,"原始":1,
  "裝甲":1,"超極巨化":1,"極巨化":1,"暗影":1,"淨化":1};
function formDisplay(sp,prefixZh,suffixZh,xy,script){
  if(suffixZh==="王" && sp.dex===888) suffixZh="劍之王";
  if(suffixZh==="王" && sp.dex===889) suffixZh="盾之王";
  var zhName=sp.zh;
  if(sp.dex===646 && suffixZh==="闇黑") zhName="闇黑酋雷姆";
  else if(sp.dex===646 && suffixZh==="焰白") zhName="焰白酋雷姆";
  else{
    if(prefixZh) zhName=prefixZh+zhName;
    if(xy) zhName=zhName+xy;
    if(suffixZh) zhName=zhName+"（"+suffixZh+"）";
  }
  return zhName+" "+scriptName(sp.en,script);
}
/* 進化繼承原怪的地區／花色形態：阿羅拉六尾→阿羅拉九尾、花蓓蓓（紅花）→花潔夫人（紅花）；
   進化型沒有該地區形態就不加（帕底亞烏波→土王、伽勒爾直衝熊→堵攔熊） */
var REGION_ZH_SLUG={"阿羅拉":"alola","伽勒爾":"galar","洗翠":"hisui","帕底亞":"paldea"};
function inheritFormOf(sp,form){
  if(!sp || !form) return null;
  var regionSlug=REGION_ZH_SLUG[form.prefixZh]||"";
  var flowerZh=(isFlowerSpecies(sp) && /^(紅花|黃花|橙花|藍花|白花)$/.test(form.suffixZh||""))
    ? form.suffixZh : "";
  if(!regionSlug && !flowerZh) return null;
  return {regionZh:regionSlug?form.prefixZh:"",regionSlug:regionSlug,flowerZh:flowerZh};
}
function hasRegionalForm(sp,regionSlug){
  var base=speciesSlug(sp)+"-"+regionSlug;
  if(FORM_DATA[base]) return true;
  /* darmanitan-galar-standard、tauros-paldea-combat-breed 這種複合 slug 也算有該地區形態；
     pikachu-alola-cap 是帽子不是阿羅拉形態，要排除 */
  for(var k in FORM_DATA){
    if(k.indexOf(base+"-")===0 && !/-cap$/.test(k)) return true;
  }
  return false;
}
function findSpeciesMentions(text,inherit,script){
  var candidates=[];
  SPECIES_PATTERNS.forEach(function(p){
    p.re.lastIndex=0;
    var m;
    while((m=p.re.exec(text))!==null){
      if(!m[2]) break;
      var start=m.index+m[1].length;
      candidates.push({sp:p.sp,start:start,end:start+m[2].length});
    }
  });
  candidates.sort(function(a,b){
    return a.start-b.start || (b.end-b.start)-(a.end-a.start);
  });
  var chosen=[], lastEnd=-1;
  candidates.forEach(function(c){
    if(c.start>=lastEnd){ chosen.push(c); lastEnd=c.end; }
  });
  chosen.forEach(function(c){
    var prefixZh="", suffixZh="", xy="";
    function applyForm(zh){
      if(!zh) return false;
      if(FORM_PREFIX_ZH[zh]){
        if(!prefixZh){ prefixZh=zh; return true; }
        if(prefixZh===zh) return true;
        if(zh==="暗影"||zh==="淨化"){ prefixZh=zh+prefixZh; return true; }
        if(prefixZh==="暗影"||prefixZh==="淨化"){ prefixZh=prefixZh+zh; return true; }
        return false;
      }
      suffixZh=combineSuffixZh(suffixZh,zh);
      return true;
    }
    /* 前綴形態：Alolan Raichu / Mega Charizard X / Shadow Rider Calyrex */
    var before=text.slice(0,c.start);
    var flowerPre=isFlowerSpecies(c.sp)
      ? before.match(/\b(red|yellow|orange|blue|white)(?:\s+flower)?[\s\-]+$/i) : null;
    if(flowerPre){
      suffixZh=FLOWER_COLOR_ZH[flowerPre[1].toLowerCase()];
      c.start-=flowerPre[0].length;
    }
    var rider=before.match(/\b(Ice|Shadow)\s+Rider[\s\-]+$/i);
    if(rider && c.sp.dex===898){
      suffixZh = rider[1].toLowerCase()==="ice" ? "雪暴馬" : "靈幽馬";
      c.start -= rider[0].length;
    }else{
      /* 地區／超級前綴與裝扮前綴（Party Hat Pikachu、Detective Pikachu、
         Alola Cap Pikachu）都不可省略，順序兩種都認 */
      for(var preGuard=0;preGuard<3;preGuard++){
        var bNow=text.slice(0,c.start);
        var pm=bNow.match(/\b(Alolan|Alola|Galarian|Galar|Hisuian|Hisui|Paldean|Paldea|Mega|Primal|Armored|Gigantamax|Dynamax|Shadow|Purified)[\s\-]+$/i);
        if(pm && applyForm(FORM_WORD_ZH[pm[1].toLowerCase()])){ c.start-=pm[0].length; continue; }
        var costumePre=null;
        for(var cpi=0;cpi<COSTUME_PHRASES.length;cpi++){
          var cpre=new RegExp("(^|[^A-Za-zÀ-ÖØ-öø-ÿ])("+COSTUME_PHRASES[cpi].replace(/ /g,"[\\s\\-]+")+")[\\s\\-]+$","i");
          var cpm=bNow.match(cpre);
          if(cpm){ costumePre={zh:COSTUME_BY_PHRASE[COSTUME_PHRASES[cpi]],len:cpm[2].length+(bNow.length-(cpm.index+cpm[0].length))+(cpm[0].length-cpm[1].length-cpm[2].length)}; break; }
        }
        if(costumePre){ applyForm(costumePre.zh); c.start-=costumePre.len; continue; }
        break;
      }
    }
    /* 後綴形態：括號 (Origin Forme)、空白 Origin、連字號 slug -galar-zen */
    var guard=0;
    while(guard++<6){
      var after=text.slice(c.end);
      if(isFlowerSpecies(c.sp) && !suffixZh){
        var fm=after.match(/^\s*\(\s*(red|yellow|orange|blue|white)(?:\s+flower)?\s*\)/i)
            || after.match(/^[\s\-]+(red|yellow|orange|blue|white)(?:\s+flower)?(?![A-Za-z])/i);
        if(fm){ suffixZh=FLOWER_COLOR_ZH[fm[1].toLowerCase()]; c.end+=fm[0].length; continue; }
      }
      if(!suffixZh && c.sp.dex===774){
        var km=after.match(/^\s*\(\s*(red|orange|yellow|green|blue|indigo|violet)\s+(core|meteor)\s*\)/i)
            || after.match(/^[\s\-]+(red|orange|yellow|green|blue|indigo|violet)[\s\-]+(core|meteor)\b/i);
        if(km){ suffixZh=CORE_COLOR_ZH[km[1].toLowerCase()]+(km[2].toLowerCase()==="core"?"核心":"流星");
                c.end+=km[0].length; continue; }
      }
      if(!suffixZh && c.sp.dex===718){
        var zm2=after.match(/^\s*\(\s*(10|50)\s*%\s*\)/) || after.match(/^\s+(10|50)\s*%(?![\d])/);
        if(zm2){ suffixZh=zm2[1]+"%形態"; c.end+=zm2[0].length; continue; }
      }
      var xm=null;
      if(prefixZh==="超級" && !xy && (xm=after.match(/^\s+([XY])(?![A-Za-z])/))){
        xy=xm[1].toUpperCase(); c.end+=xm[0].length; continue;
      }
      var paren=after.match(/^\s*\(\s*([A-Za-z][A-Za-z0-9\s\-]*?)(?:\s+(?:Forme|Form))?\s*\)/);
      if(paren){
        var pw=paren[1].trim().toLowerCase().replace(/[\s\-]+/g," ");
        if(FORM_WORD_ZH[pw] && !(FORM_WORD_DEX[pw] && FORM_WORD_DEX[pw].indexOf(c.sp.dex)<0)){
          applyForm(FORM_WORD_ZH[pw]); c.end+=paren[0].length; continue;
        }
        /* 複合形態：(Paldea Combat Breed) = 帕底亞＋格鬥種 */
        var pwParts=pw.split(" "), pwDone=false;
        for(var pwi=1;pwi<pwParts.length;pwi++){
          var pwA=pwParts.slice(0,pwi).join(" "), pwB=pwParts.slice(pwi).join(" ");
          if(FORM_WORD_ZH[pwA] && FORM_WORD_ZH[pwB]){
            applyForm(FORM_WORD_ZH[pwA]); applyForm(FORM_WORD_ZH[pwB]);
            c.end+=paren[0].length; pwDone=true; break;
          }
        }
        if(pwDone) continue;
        /* 裝扮括號 (Party Hat) 翻中文，查不到的形態字保留英文，不要吃掉 */
        var parenZh=(c.sp.dex===201 && /^[A-Za-z]$/.test(paren[1].trim()))
          ? paren[1].trim().toUpperCase() : translateDescriptor(paren[1]);
        if(parenZh){ applyForm(parenZh); c.end+=paren[0].length; continue; }
      }
      var slugChain=after.match(/^-([a-z0-9]+(?:-[a-z0-9]+)*)/i);
      if(slugChain){
        var segs=slugChain[1].toLowerCase().split("-"), consumed=0, zh=null;
        var slugNorm=segs.join(" ");
        if(COSTUME_BY_PHRASE[slugNorm]){
          /* pikachu-party-hat / pikachu-alola-cap：裝扮 slug 翻中文 */
          applyForm(COSTUME_BY_PHRASE[slugNorm]);
          c.end += slugChain[0].length;
          continue;
        }
        for(var take=Math.min(4,segs.length);take>=1;take--){
          var key=segs.slice(0,take).join("-");
          if(FORM_SLUG_ZH[key] && !(FORM_SLUG_DEX[key] && FORM_SLUG_DEX[key].indexOf(c.sp.dex)<0)){
            zh=FORM_SLUG_ZH[key]; consumed=take; break;
          }
          if(key==="x"||key==="y"){ xy=key.toUpperCase(); consumed=take; zh=""; break; }
          if(key==="forme"||key==="form"){ consumed=take; zh=""; break; }
        }
        if(consumed){
          if(c.sp.dex===800 && zh==="黃昏") zh="黃昏之鬃";
          if(c.sp.dex===800 && zh==="拂曉之翼") zh="拂曉之翼";
          if(c.sp.dex===898 && zh==="暗影") zh="靈幽馬";
          applyForm(zh);
          c.end += 1+segs.slice(0,consumed).join("-").length;
          continue;
        }
        /* 未知 slug 形態保留英文（性別 slug 直接吃掉，性別符號另外顯示） */
        var slugZh=(c.sp.dex===201 && slugNorm.length===1)
          ? slugNorm.toUpperCase() : translateDescriptor(slugNorm);
        c.end += slugChain[0].length;
        if(slugZh){
          var tailWord=text.slice(c.end).match(/^\s+(hat|cap|costume|crown|ribbon)(?![A-Za-z])/i);
          if(tailWord && COSTUME_BY_PHRASE[slugNorm+" "+tailWord[1].toLowerCase()]){
            slugZh=COSTUME_BY_PHRASE[slugNorm+" "+tailWord[1].toLowerCase()];
            c.end += tailWord[0].length;
          }
          applyForm(slugZh);
        }
        continue;
      }
      var wordMatched=false;
      for(var wi=0;wi<FORM_WORDS_SORTED.length;wi++){
        var w=FORM_WORDS_SORTED[wi];
        var wre=new RegExp("^[\\s\\-]+("+w.replace(/ /g,"[\\s\\-]+")+")(?:\\s+(?:Forme|Form))?(?![A-Za-zÀ-ÖØ-öø-ÿ])","i");
        var wm=after.match(wre);
        if(wm){
          var wzh=FORM_WORD_ZH[w];
          if(c.sp.dex===800 && w==="dusk") wzh="黃昏之鬃";
          if(c.sp.dex===898 && w==="shadow") wzh="靈幽馬";
          if((w==="sunny"||w==="rainy"||w==="snowy") && c.sp.dex!==351) continue;
          if(w==="zen" && c.sp.dex!==555) continue;
          if(FORM_WORD_DEX[w] && FORM_WORD_DEX[w].indexOf(c.sp.dex)<0){
            if(w==="hero" && (c.sp.dex===888||c.sp.dex===889)) wzh="百戰勇者";
            else continue;
          }
          applyForm(wzh); c.end+=wm[0].length; wordMatched=true; break;
        }
      }
      if(wordMatched) continue;
      /* 裝扮後綴：wearing a flower crown / Pikachu Party Hat / Eevee Holiday */
      var wearAfter=after.match(/^\s+(?:wearing|with)\s+(?:a|an|the)\s+([A-Za-z][A-Za-z\s\-']*?)(?=$|[·|,@]|\d|\()/i);
      if(wearAfter){
        var wearZh=translateDescriptor(wearAfter[1]);
        if(wearZh){ applyForm(wearZh); c.end+=wearAfter[0].length; continue; }
      }
      var costumeAfter=null;
      for(var cai=0;cai<COSTUME_PHRASES.length;cai++){
        var care2=new RegExp("^[\\s\\-]+("+COSTUME_PHRASES[cai].replace(/ /g,"[\\s\\-]+")+")(?![A-Za-zÀ-ÖØ-öø-ÿ])","i");
        var cam=after.match(care2);
        if(cam){ costumeAfter={zh:COSTUME_BY_PHRASE[COSTUME_PHRASES[cai]],len:cam[0].length}; break; }
      }
      if(costumeAfter){ applyForm(costumeAfter.zh); c.end+=costumeAfter.len; continue; }
      break;
    }
    /* 原報怪進化名已帶形態就用原的；沒帶才繼承原怪的地區／花色 */
    if(inherit && inherit.regionSlug && hasRegionalForm(c.sp,inherit.regionSlug)){
      if(!prefixZh) prefixZh=inherit.regionZh;
      else if(!REGION_ZH_SLUG[prefixZh] && prefixZh.indexOf(inherit.regionZh)<0)
        prefixZh=prefixZh+inherit.regionZh; /* 暗影／淨化＋地區，如暗影阿羅拉九尾 */
    }
    if(inherit && inherit.flowerZh && !suffixZh && isFlowerSpecies(c.sp))
      suffixZh=inherit.flowerZh;
    c.display=formDisplay(c.sp,prefixZh,suffixZh,xy,script);
  });
  chosen.sort(function(a,b){return a.start-b.start;});
  return chosen;
}
function hasSpeciesMention(text){ return findSpeciesMentions(text).length>0; }
function translateSpeciesMentions(text,inherit,script){
  var mentions=findSpeciesMentions(text,inherit,script), out=text;
  for(var i=mentions.length-1;i>=0;i--){
    out=out.slice(0,mentions[i].start)+mentions[i].display+out.slice(mentions[i].end);
  }
  return out;
}
var LEAGUE_RE = /\b(GL|UL|ML|LC|LL|Great League|Ultra League|Master League|Little [Cc]up League|Little Cup|Little League)\b/gi;
function leagueAbbr(name){
  var map={"great league":"GL","ultra league":"UL","master league":"ML","little cup":"LC","little cup league":"LC","little league":"LL"};
  return map[name.toLowerCase()] || name.toUpperCase();
}
/* PvP 行統一格式：GL#1 as 沼王 क्वैगसायर · 1499 @ L29（無進化名：UL#45 · 2498 @ L47.5） */
function formatPvPExtra(clean,inherit,script){
  clean=clean.replace(/⚔️|⚔/g,"").replace(/^\s+/,"");
  var leagues=[], lm;
  LEAGUE_RE.lastIndex=0;
  while((lm=LEAGUE_RE.exec(clean))!==null) leagues.push({name:lm[1],index:lm.index,end:lm.index+lm[0].length});
  if(!leagues.length) return translateSpeciesMentions(clean,inherit,script);
  if(leagues.length>1){
    return leagues.map(function(lg,i){
      var seg=clean.slice(lg.index, i+1<leagues.length?leagues[i+1].index:clean.length)
        .replace(/[\s·|\/⚔️]+$/,"");
      return formatPvPExtra(seg,inherit,script);
    }).join(" / ");
  }
  var lg=leagues[0];
  var afterLeague=clean.slice(lg.end);
  var rm=afterLeague.match(/^\s*(?:rank(?:ed)?\s*)?(?:#|No\.?)?\s*(\d{1,4})\b/i);
  if(!rm) return translateSpeciesMentions(clean,inherit,script).replace(/\bNo\.?\s*(\d+)/gi,"#$1").replace(/(\d[\d,]*)\s*CP\b/gi,"$1");
  var rest=afterLeague.slice(rm[0].length);
  var mentions=findSpeciesMentions(rest,inherit,script);
  var mention=null;
  if(mentions.length){
    var head=rest.slice(0,mentions[0].start);
    if(/^[\s\-:·|]*((as|evolves?\s+(?:into|to))\b)?[\s\-:·|(\[]*$/i.test(head)) mention=mentions[0];
  }
  var cpM=rest.match(/(\d[\d,]*)\s*CP\b/i);
  var lvM=rest.match(/@\s*L(?:v\.?)?\s*(\d+(?:\.\d+)?)/i)
       || rest.match(/\bLevel\s*[:：]?\s*(\d+(?:\.\d+)?)/i);
  var tail=mention?rest.slice(mention.end):rest;
  var leftover=tail
    .replace(/(\d[\d,]*)\s*CP\b/ig," ")
    .replace(/@\s*L(?:v\.?)?\s*\d+(?:\.\d+)?/ig," ")
    .replace(/\bLevel\s*[:：]?\s*\d+(?:\.\d+)?/ig," ")
    .replace(/[·|,()\[\]\-–—:：\/]+/g," ")
    .replace(/\s+/g," ").trim();
  var out=leagueAbbr(lg.name)+"#"+rm[1];
  if(mention) out+=" as "+mention.display;
  if(cpM) out+=" · "+cpM[1];
  if(lvM) out+=(cpM?" @ L":" · L")+lvM[1].replace(/\.0$/,"");
  if(leftover) out+=" · "+translateSpeciesMentions(leftover,inherit,script);
  return out;
}
/* 進化／強化行：Evolution: Swampert → 進化：巨沼怪 स्वैम्पर्ट */
function formatEvolutionExtra(clean,inherit,script){
  /* 強化成本：Cost: Stardust 8800, Candy 8, Candy XL 0
     → 成本：星星沙子 8800、糖果 8、糖果XL 0 */
  if(/^\s*Cost\s*[:：]/i.test(clean)){
    return clean.replace(/^\s*Cost\s*[:：]\s*/i,"成本：")
      .replace(/\bStardust\b/gi,"星星沙子")
      .replace(/\bCandy\s*XL\b/gi,"糖果XL")
      .replace(/\bCandy\b/gi,"糖果")
      .replace(/\s*,\s*/g,"、");
  }
  var out=clean;
  if(/^\s*(➡️|→|->)\s*/.test(out) && hasSpeciesMention(out))
    out=out.replace(/^\s*(➡️|→|->)\s*/,"進化：");
  out=translateSpeciesMentions(out,inherit,script);
  out=out.replace(/^\s*(?:Evolution|Evolved form|Evolves?(?:\s+(?:into|to))?)\s*[:：\-]?\s*/i,"進化：");
  out=out.replace(/\bEvolution\s*[:：]\s*/i,"進化：");
  out=out.replace(/\bEvolves?\s+(?:into|to)\s+/i,"進化：");
  return out;
}
/* 已知無性別寶可夢（圖鑑編號）：第一行一律加 ⚲，如三湖神、鐵啞鈴一家 */
var GENDERLESS_DEX={};
("81,82,100,101,120,121,132,137,144,145,146,150,151,201,233,243,244,245,249,250,251,"+
 "292,337,338,343,344,374,375,376,377,378,379,382,383,384,385,386,436,437,462,474,479,"+
 "480,481,482,483,484,486,487,489,490,491,492,493,494,599,600,601,615,622,623,638,639,"+
 "640,643,644,646,647,648,649,679,680,681,703,716,717,718,719,720,721,772,773,774,781,"+
 "785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,"+
 "806,807,808,809,854,855,870,880,881,882,883,888,889,890,891,892,893,894,895,896,897,"+
 "898,984,985,986,987,988,989,990,991,992,993,994,995,999,1000,1001,1002,1003,1004,1005,"+
 "1006,1007,1008,1009,1010,1012,1013,1020,1021,1022,1023,1024,1025")
 .split(",").forEach(function(n){ GENDERLESS_DEX[+n]=1; });
function parseGender(block,firstLine,sp){
  if(sp && GENDERLESS_DEX[sp.dex]) return "⚲";
  /* 暴力攻格式：第一行括號最後的數字是性別代碼 01/1=♂、02/2=♀、03/3=⚲
     如 Pokemon: Flamigo (973:3285:0:1)、(dex:…:01) */
  var pm=firstLine.match(/\(([^()]*)\)\s*$/);
  if(pm && pm[1].indexOf(":")>=0){
    var code=pm[1].split(":").pop().trim();
    if(code==="01"||code==="1") return "♂";
    if(code==="02"||code==="2") return "♀";
    if(code==="03"||code==="3") return "⚲";
  }
  /* <:male:id>／<:female:id> 是短標籤頻道的性別標記（名稱行可能在第二行） */
  if(/<a?:(?:malesign|male):\d+>|:malesign:|♂|\bmale\b/i.test(block) && !/female/i.test(firstLine)) {
    if(/<a?:(?:femalesign|female):\d+>|:femalesign:|♀/i.test(block)) return "♀";
    return "♂";
  }
  if(/<a?:(?:femalesign|female):\d+>|:femalesign:|♀|\bfemale\b/i.test(block)) return "♀";
  var m=firstLine.match(/\((01|02|03|1|2|3)\)\s*$/);
  if(m){
    if(m[1]==="01"||m[1]==="1")return "♂";
    if(m[1]==="02"||m[1]==="2")return "♀";
    return "⚲";
  }
  return "";
}
/* 天氣加成符號七種：☀️晴 ☔️雨 ⛅多雲 ☁️陰 🪁風 ⛄️雪 🌫️霧，
   輸出放第一行名稱＋性別之後、屬性圖示之前（formatSpawn 已照此順序）。
   各頻道標示都要認：Discord 自訂表情、:name: 短碼、Unicode 圖示、
   Weather: Sunny／Sunny boosted 等文字；只寫 Weather Boosted 沒寫哪種
   天氣時依屬性反推（每種屬性只屬一種天氣，雙屬性同天氣才推、跨天氣不猜）。
   原報怪沒標示天氣加成就回空字串、第一行不加符號，絕不自己依等級／屬性亂加；
   地名（Sunny Isles）、招式名裡的天氣字也不算標示 */
var WEATHER_ICONS={sunny:"☀️",clear:"☀️",sun:"☀️",rainy:"☔️",rain:"☔️",
  partlycloudy:"⛅",partly:"⛅",partlysunny:"⛅",cloudy:"☁️",cloud:"☁️",
  windy:"🪁",wind:"🪁",snowy:"⛄️",snow:"⛄️",foggy:"🌫️",fog:"🌫️",
  whitesunsmallcloud:"⛅",whitesuncloud:"⛅",whitesunraincloud:"☔️",
  cloudrain:"☔️",cloudsnow:"⛄️",cloudlightning:"☔️",thundercloudrain:"☔️",
  windblowingface:"🪁",kite:"🪁",snowflake:"⛄️",snowman:"⛄️",umbrella:"☔️",
  "晴天":"☀️","雨天":"☔️","多雲":"⛅","陰天":"☁️","起風":"🪁","強風":"🪁",
  "下雪":"⛄️","霧天":"🌫️","濃霧":"🌫️"};
/* 屬性代碼→加成天氣：晴=火草地面、雨=水電蟲、多雲=一般岩石、
   陰=妖精格鬥毒、風=龍飛行超能力、雪=冰鋼、霧=惡幽靈 */
var TYPE_WEATHER={j:"☀️",l:"☀️",e:"☀️",k:"☔️",m:"☔️",g:"☔️",a:"⛅",f:"⛅",
  r:"☁️",b:"☁️",d:"☁️",p:"🪁",c:"🪁",n:"🪁",o:"⛄️",i:"⛄️",q:"🌫️",h:"🌫️"};
function weatherBoostedMarked(block){
  return /weather[\s\-]*(?:boosted|boost)|boosted\s+by\s+(?:the\s+)?weather|\bWB\b|天氣加成/i.test(block);
}
function parseWeather(block,types){
  var m;
  /* 1) Discord 自訂表情與 :name: 短碼：名稱去掉 weather／boost 前後綴後比對，
        <:sunny:…>、<a:partlycloudy:…>、<:partly_cloudy:…>、<:weather_sunny:…>、
        :sunny_weather:、:partly_sunny: 都認；snowflake 這類圖示名也歸到七種 */
  var emojiRe=/<a?:([A-Za-z0-9_~\-]+):\d+>|:([A-Za-z][A-Za-z0-9_~\-]*):/g;
  while((m=emojiRe.exec(block))!==null){
    var name=(m[1]||m[2]||"").toLowerCase().replace(/~\d+$/,"")
      .replace(/[_~\-]/g,"").replace(/weather|boosted|boost/g,"");
    if(WEATHER_ICONS[name]) return WEATHER_ICONS[name];
  }
  /* 2) Unicode 圖示：取最先出現的那個，變體圖示一併歸到七種
        （🌦️⛈️🌧️→☔️、🌤️🌥️→⛅、🌬️💨→🪁、🌨️☃️❄️→⛄️） */
  var iconMap=[["☀️","☀️"],["☀","☀️"],
    ["☔️","☔️"],["☔","☔️"],["🌧️","☔️"],["🌧","☔️"],["🌦️","☔️"],["🌦","☔️"],["⛈️","☔️"],["⛈","☔️"],
    ["⛅","⛅"],["🌤️","⛅"],["🌤","⛅"],["🌥️","⛅"],["🌥","⛅"],
    ["☁️","☁️"],["☁","☁️"],
    ["🪁","🪁"],["🌬️","🪁"],["🌬","🪁"],["💨","🪁"],
    ["⛄️","⛄️"],["⛄","⛄️"],["❄️","⛄️"],["❄","⛄️"],["🌨️","⛄️"],["🌨","⛄️"],["☃️","⛄️"],["☃","⛄️"],
    ["🌫️","🌫️"],["🌫","🌫️"]];
  var bestIdx=-1,bestIcon="";
  iconMap.forEach(function(p){
    var idx=block.indexOf(p[0]);
    if(idx>=0 && (bestIdx<0 || idx<bestIdx)){ bestIdx=idx; bestIcon=p[1]; }
  });
  if(bestIcon) return bestIcon;
  /* 3) 文字：先清掉招式名／形態名裡的天氣字（Powder Snow、Sunny Day、
        Rain Dance、Clear Smog、Castform Sunny Form 不是天氣加成） */
  var text=block.replace(/\b(powder snow|sunny day|clear smog|rain dance|weather ball)\b/gi," ")
    .replace(/\b(sunny|rainy|snowy)[\s\-]?form\b/gi," ")
    .replace(/\bcastform[\s\-](sunny|rainy|snowy)\b/gi," ");
  var word="(partly[\\s_\\-]?cloudy|sunny|clear|rainy|rain|cloudy|windy|wind|snowy|snow|foggy|fog)";
  var zhWord="(晴天|雨天|多雲|陰天|起風|強風|下雪|霧天|濃霧)";
  function iconOf(w){ return WEATHER_ICONS[String(w).toLowerCase().replace(/[\s_\-]/g,"")]||""; }
  /* 3a) 明確天氣欄位優先於地名裡的天氣字（Sunny Isles 不是晴天）：
        Weather: Sunny／Weather Boosted (Rainy)／WB: Foggy／Sunny weather／
        Sunny-boosted／天氣：晴天／多雲加成 */
  m=text.match(new RegExp("\\b(?:weather|boosted|boost|wb)\\b[^\\nA-Za-z]{0,6}"+word+"\\b","i"))
    || text.match(new RegExp("\\b"+word+"[\\s\\-]+(?:weather|boosted|boost)\\b","i"))
    || text.match(new RegExp("[\\(\\[]\\s*"+word+"\\s*[\\)\\]]","i"))
    || text.match(new RegExp("(?:天氣|加成)[^\\n]{0,4}?"+zhWord))
    || text.match(new RegExp(zhWord+"\\s*(?:加成|天氣)"));
  if(m && iconOf(m[1])) return iconOf(m[1]);
  /* 3b) 獨立一段就是天氣字（以換行／·／| 分段）：Sunny／Partly Cloudy／
        - Rainy -／IV 100 · Foggy · CP 938／霧天，都算原報怪有標示 */
  var segs=text.split(/[\n·|]/);
  for(var si=0;si<segs.length;si++){
    var seg=segs[si].replace(/[*#>\-•()\[\]:：]/g," ").trim()
      .replace(/\b(?:weather|boosted|boost)\b/gi," ").replace(/\s+/g," ").trim();
    if(iconOf(seg) && /^[A-Za-z ]+$/.test(seg)) return iconOf(seg);
    if(WEATHER_ICONS[seg]) return WEATHER_ICONS[seg];
  }
  /* 3c) 多行格式的第一行是名稱行，天氣字寫在名稱旁邊（如 ### Pikachu Sunny）
        算標示；單行格式整筆在一行、地名也在裡面，不用這條，避免 Sunny Isles 誤判。
        其他行（地點行、招式行）裡的天氣字一律不算，沒標示就不加符號 */
  var lines=text.split("\n").filter(function(l){ return l.trim(); });
  if(lines.length>1){
    m=lines[0].match(new RegExp("\\b"+word+"\\b","i"))
      || lines[0].match(new RegExp(zhWord));
    if(m && iconOf(m[1])) return iconOf(m[1]);
  }
  /* 4) 只寫 Weather Boosted／天氣加成、沒寫哪種天氣：依屬性反推，
        單屬性或雙屬性同天氣（如噴火駝火＋地面都是晴）才給符號，跨天氣不猜 */
  if(weatherBoostedMarked(block) && types){
    var icons=String(types).split("").map(function(t){ return TYPE_WEATHER[t]||""; })
      .filter(function(x){ return x; });
    if(icons.length && icons.every(function(x){ return x===icons[0]; })) return icons[0];
  }
  return "";
}
function parseBlock(block,index,now,script){
  var warnings=[];
  var lines=block.split("\n").filter(function(l){return !isResidue(l);});
  var text=lines.join("\n");
  var firstLine=lines[0]||"";
  var found=findSpecies(block);
  var sp=found?found.sp:null;
  var form=sp?parseForm(sp,found.line,block):null;
  /* 暴力攻X (dex:form:costume:gender)：代碼是權威形態，蓋過名稱猜測；
     代碼對不上物種時 parsePogoCodes 回 null，維持名稱解析 */
  var pogoForm=sp?parsePogoCodes(sp,block):null;
  if(pogoForm) form=pogoForm;
  var inherit=inheritFormOf(sp,form);
  if(!sp) warnings.push("第 "+(index+1)+" 筆找不到寶可夢名稱，請確認原文。");

  /* IV */
  var iv=null, ivPct=null;
  var m=text.match(/\(A\s*(\d{1,2})\s*\/\s*D\s*(\d{1,2})\s*\/\s*S\s*(\d{1,2})\)/i)
     || text.match(/\((\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})\)/)
     || text.match(/\bA\s*(\d{1,2})\s*\/\s*D\s*(\d{1,2})\s*\/\s*S\s*(\d{1,2})\b/i)
     /* 暴力攻格式：IV: 15/15/15（無括號） */
     || text.match(/\bIV\s*[:：]\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})\b/i);
  if(m && +m[1]<=15 && +m[2]<=15 && +m[3]<=15) iv=[+m[1],+m[2],+m[3]];
  /* 短標籤頻道：**<:Iv:id> 💯** (15/15/15)，💯 就是 100；
     短碼 :iv: 前面要空白／開頭，避免把 <:Iv:id> 裡的表情 ID 當數值 */
  var pm=text.match(/<a?:iv:\d+>\s*\**\s*(?:💯|(\d{1,3})\s*%?)/i)
      || text.match(/(?:^|\s):iv(?:~\d+)?:\s*\**\s*(?:💯|(\d{1,3})\s*%?)/i)
      || text.match(/\bIV\s*(\d{1,3})\s*%?/i) || text.match(/(\d{1,3})\s*%\s*\(/);
  if(pm) ivPct=pm[1]?+pm[1]:100;
  /* 單行頻道只寫 💯、沒寫 IV 字樣與 A/D/S（如 **Dunsparce** <:Normal:…> 💯
     <:LVL:…> **35**）：💯 就是 IV100 */
  if(ivPct===null && text.indexOf("💯")>=0) ivPct=100;
  if(iv) ivPct=Math.round((iv[0]+iv[1]+iv[2])/45*100);
  /* IV100 只可能是 15/15/15，原文沒寫拆分也照定版格式補上 */
  if(ivPct===100 && !iv) iv=[15,15,15];
  if(ivPct===null) warnings.push("第 "+(index+1)+" 筆讀不到 IV。");

  /* CP / 等級：短標籤頻道用 <:Cp:id> 752、<:Lv:id> 35（值在表情後面，
     粗體 ** 包住整段）；舊規則只認 <:power:>／<:level:>，Lv 後面接的是
     表情 ID 不是數字所以讀不到等級，Cp 還會把表情 ID 誤抓成 CP。
     一般文字 CP／Lv 也限制位數＋後面不可再接數字，ID 絕不當數值 */
  var cp=null, level=null;
  m=text.match(/<a?:(?:cp|power):\d+>\s*\**\s*([\d,]{1,6})(?![\d,])/i)
   ||text.match(/(?:^|\s):(?:cp|power):\s*\**\s*([\d,]{1,6})(?![\d,])/i)
   ||text.match(/\bCP\s*[:：]?\s*([\d,]{1,6})(?![\d,])/i)
   ||text.match(/(?:^|[^\d,])([\d,]{1,6})\s*CP\b/i);
  if(m) cp=m[1].replace(/,/g,"");
  /* <:LVL:id> **35** 也是等級標記（值在表情後、粗體包住），不可漏讀 */
  m=text.match(/<a?:(?:lvl|lv|level):\d+>\s*\**\s*(\d{1,2}(?:\.\d+)?)(?!\d)/i)
   ||text.match(/(?:^|\s):(?:lvl|lv|level):\s*\**\s*(\d{1,2}(?:\.\d+)?)(?!\d)/i)
   ||text.match(/\bLevel\s*[:：]?\s*(\d{1,2}(?:\.\d+)?)(?!\d)/i)
   ||text.match(/\b(?:Lvl|Lv)\.?\s*[:：]?\s*(\d{1,2}(?:\.\d+)?)(?!\d)/i)
   ||text.match(/\bCP\s*[\d,]+\s+L\s*(\d{1,2}(?:\.\d+)?)\b/i)
   ||text.match(/(?:^|[·|]\s*)L\s*(\d{1,2}(?:\.\d+)?)\b/m)
   ||text.match(/\bL(\d{1,2}(?:\.\d+)?)\b/);
  if(m) level=m[1].replace(/\.0$/,"");
  if(!cp) warnings.push("第 "+(index+1)+" 筆讀不到 CP。");
  if(!level) warnings.push("第 "+(index+1)+" 筆讀不到等級。");

  /* 招式 */
  var moves=null;
  var moveLine=null;
  lines.forEach(function(l){
    if(moveLine) return;
    /* <:Ms:id> 是短標籤頻道的招式標記，等同 <:moveset:id> */
    if(/moveset/i.test(l) || /<a?:ms:\d+>/i.test(l) || /(?:^|\s):ms:/i.test(l)) moveLine=l;
  });
  if(!moveLine){
    lines.forEach(function(l){
      if(moveLine) return;
      var clean=stripMarkup(l);
      if(clean.indexOf("/")>0 && clean.length<=70
         && !/despawn|http|⚔|\b(GL|UL|ML|LC|LL|IV|CP|DSP)\b|flag_|座標|進化|evol/i.test(clean)){
        var parts=clean.split("/").map(function(x){return x.trim();}).filter(Boolean);
        if(parts.length>=2 && parts.length<=3){
          /* 中英混合也要辨識：一側已知中文（如細雪）、另一側英文（如 Weather Ball Ice）；
             至少一側是已知招式，避免把 IV 的 A15/D15/S15 之類誤當招式行 */
          var known=parts.filter(function(p){return !!translateMove(p);}).length;
          var plausible=parts.every(function(p){
            return !!translateMove(p)
              || /^[A-Za-z][A-Za-z'’\- (),+*0-9]{1,40}$/.test(p)
              || /^[\u4e00-\u9fff]{1,10}(?:[（(][\u4e00-\u9fff]{1,4}[）)])?\+{0,2}$/.test(p.replace(/\s/g,""));
          });
          if(plausible && known>=1) moveLine=l;
        }
      }
    });
  }
  if(moveLine){
    var mc=stripMarkup(moveLine).replace(/^.*?moveset\s*[:：]?\s*/i,"")
      .replace(/^(?:moves?|ms)\s*[:：]\s*/i,"");
    var rawMoves=mc.split("/").map(function(x){return x.trim().replace(/\s+/g," ");}).filter(Boolean);
    if(rawMoves.length && rawMoves.every(function(rm){return rm.split(" ").length<=6 && rm.length<=45;})){
      moves=rawMoves.map(function(rm){
        var zh=translateMove(rm);
        if(!zh){ warnings.push("招式「"+rm+"」查不到對照，先保留原文。"); return rm; }
        return decorateMove(rm,zh);
      });
    }
  }
  if(!moves){
    /* 單行格式：招式埋在整行裡，用已知招式名在「/」兩側比對 */
    var flat=stripMarkup(text);
    var slashParts=flat.split("/");
    for(var si=0;si<slashParts.length-1 && !moves;si++){
      var leftWords=slashParts[si].trim().split(/\s+/);
      var rightWords=slashParts[si+1].trim().split(/\s+/);
      var foundL=null,foundR=null;
      for(var ll=Math.min(5,leftWords.length);ll>=1 && !foundL;ll--){
        var candL=leftWords.slice(-ll).join(" ");
        if(translateMove(candL)) foundL=candL;
      }
      for(var rl=Math.min(5,rightWords.length);rl>=1 && !foundR;rl--){
        var candR=rightWords.slice(0,rl).join(" ").replace(/[^A-Za-z'’\- ()+\u4e00-\u9fff（）]/g,"").trim();
        if(translateMove(candR)) foundR=candR;
      }
      if(!foundL){
        var ltail=slashParts[si].replace(/\s+/g,"");
        for(var zi=0;zi<MOVE_ZH_LIST.length;zi++)
          if(ltail.slice(-MOVE_ZH_LIST[zi].length)===MOVE_ZH_LIST[zi]){ foundL=MOVE_ZH_LIST[zi]; break; }
      }
      if(!foundR){
        var rhead=slashParts[si+1].trim().replace(/\s+/g,"");
        for(var zj=0;zj<MOVE_ZH_LIST.length;zj++)
          if(rhead.slice(0,MOVE_ZH_LIST[zj].length)===MOVE_ZH_LIST[zj]){ foundR=MOVE_ZH_LIST[zj]; break; }
      }
      if(foundL && foundR)
        moves=[decorateMove(foundL,translateMove(foundL)),decorateMove(foundR,translateMove(foundR))];
    }
  }

  /* 剩餘時間：暴力攻格式（Pokemon: 開頭）不用寫剩餘時間，
     Timestamp 是出現時間、不是消失時間，一律不輸出 ⏰ 那行 */
  var isPokemonFormat=/^Pokemon\s*:/i.test(firstLine.trim());
  /* 暴力攻X／PolygonX（RainbowPogo999 Encounter Ping! 標頭剝掉後
     Pokemon: Treecko (252:1349:0:1)＋Location 座標＋Timestamp／
     No cooldown）：使用者 2027-01-02 定案不用國旗地名，不反查、
     直接出 UTC／Local time／座標求快。代碼括號或 Location＋
     Timestamp／Cooldown 才算此格式；相片與其他無地名格式照舊
     反查補國旗地名，有地名格式嚴格配對不變。 */
  var polygonX=isPokemonFormat &&
    (/\(\s*\d{1,4}\s*:\d+(?::\d+){0,2}\s*\)/.test(firstLine) ||
     (/\bLocation\s*:/i.test(text) &&
      /\b(Timestamp|No cooldown|Cooldown end)\b/i.test(text)));
  var minutes=null, expired=false, despawnClock=null;
  m=text.match(/<t:(\d{9,11})(?::[A-Za-z])?>/);
  if(m){
    var diff=Math.floor((+m[1]*1000-now)/60000);
    if(diff<0){ expired=true; minutes=0; }
    else minutes=diff;
  }
  if(minutes===null){
    m=text.match(/DSP\s+in\s+(\d+)\s*m(?:\s*\d+\s*s)?/i)
     ||text.match(/Despawns?\s+(?:in\s+)?(\d+)\s*(?:分鐘|minutes?|mins?|m)\b/i)
     ||text.match(/Despawns?\s+(\d+)\s*分鐘後/i)
     ||text.match(/(\d+)\s*分鐘後(?:消失)?/)
     ||text.match(/\bDSP\s*[:：]?\s*(\d+)\s*m/i);
    if(m) minutes=+m[1];
    /* 消失鐘點「Despawns 23 分鐘後 (18:03)」：留給 formatSpawn
       依當地時區重算剩餘、扣掉貼上延遲（effectiveMinutes） */
    var cm=text.match(/Despawns?\s+(?:in\s+)?\d+\s*(?:分鐘後|分鐘|minutes?|mins?|m)\s*\(\s*(\d{1,2}):(\d{2})\s*\)/i)
      ||text.match(/\bDSP\s+in\s+\d+\s*m(?:\s*\d+\s*s)?\s*\(\s*(\d{1,2}):(\d{2})\s*\)/i);
    if(cm && +cm[1]<24 && +cm[2]<60)
      despawnClock={h:+cm[1],m:+cm[2]};
  }
  if(isPokemonFormat){ minutes=null; expired=false; despawnClock=null; }
  if(expired) warnings.push("第 "+(index+1)+" 筆的消失時間已過，請確認是不是舊報怪。");

  /* 額外欄位：PvP / 體型 / 進化成本 */
  var extras=[];
  lines.forEach(function(l){
    var clean=stripMarkup(l).trim();
    if(!clean) return;
    if(/^\s*(form|forme|costume|variant|形態|裝扮)\s*[:：]/i.test(clean)) return;
    if(/⚔️|⚔/.test(l) || /\b(GL|UL|ML|LC|LL)\s*(?:#|No\.?|Rank)/i.test(clean)
       || /\b(Great|Ultra|Master) League\s*(?:#|No\.?|Rank)/i.test(clean) || /\bLittle (?:cup|Cup|League)(?: League)?\s*(?:#|No\.?|Rank)/i.test(clean)){
      var pvpText=clean;
      /* 單行格式把 PvP 埋在整行裡時，只取 PvP 那段，不要整行複製 */
      if(clean.length>90 && /\b(IV|DSP)\b/i.test(clean)){
        var pvpStart=clean.search(/⚔️?|\b(GL|UL|ML|LC|LL)\b/i);
        var pvpEnd=clean.search(/\b(DSP|Despawns?|Local time)\b|:flag_/i);
        if(pvpStart>=0) pvpText=clean.slice(pvpStart, pvpEnd>pvpStart?pvpEnd:clean.length).trim();
      }
      extras.push(formatPvPExtra(pvpText,inherit,script));
      return;
    }
    var size=l.match(/📏\s*(XXL|XXS|XL|XS)/i);
    if(size){ extras.push("📏 "+size[1].toUpperCase()); return; }
    /* PokeHub 名稱行尾 (XXL)／(XXS)：體型另出一行，原文沒 📏 不加尺 */
    var parenSize=clean.match(/(?:^|\s)\((XXL|XXS|XL|XS)\)(?=\s|$)/i);
    if(parenSize){ extras.push(parenSize[1].toUpperCase()); return; }
    var hw=clean.match(/\b(H(?:XXL|XXS|XL|XS)?\s*\/\s*W(?:XXL|XXS|XL|XS)?|H(?:XXL|XXS|XL|XS)\s*\/|\/\s*W(?:XXL|XXS|XL|XS))\b/i);
    if(hw && !/moveset/i.test(l)){ extras.push(hw[1].replace(/\s+/g,"").toUpperCase()); return; }
    if(/\bSize\s*[:：]\s*(XXL|XXS|XL|XS|normal)\b/i.test(clean)){
      var sz=clean.match(/\bSize\s*[:：]\s*(XXL|XXS|XL|XS|normal)\b/i)[1];
      if(sz.toLowerCase()!=="normal") extras.push(sz.toUpperCase());
      return;
    }
    if(/(evolve|evolution|power[ -]?up|stardust|candy|強化|進化)/i.test(clean)
       && (/\d/.test(clean) || hasSpeciesMention(clean)) && clean.length<120){
      extras.push(formatEvolutionExtra(clean,inherit,script));
      return;
    }
    if(/^\s*(➡️|→|->)/.test(clean) && hasSpeciesMention(clean) && clean.length<120)
      extras.push(formatEvolutionExtra(clean,inherit,script));
  });
  extras=extras.filter(function(v,i){return extras.indexOf(v)===i;});
  /* PvP 排名與進化分兩行寫的格式（如 **Great League Rank 1** /
     Evolution: **Swampert L19.0 CP1498**）要併成定版一行：
     GL#1 as 巨沼怪 स्वैम्पर्ट · 1498 @ L19，不要 GL#1 獨立一行 */
  (function(){
    var merged=[];
    for(var ei=0;ei<extras.length;ei++){
      var bare=extras[ei].match(/^(GL|UL|ML|LC|LL)#(\d+)$/);
      var next=ei+1<extras.length?extras[ei+1]:"";
      if(bare && /^進化：/.test(next)){
        var evo=next.replace(/^進化：\s*/,"");
        var evoCp=evo.match(/\bCP\s*(\d[\d,]*)/i);
        var evoLv=evo.match(/\bL(?:v\.?)?\s*(\d+(?:\.\d+)?)/i);
        var evoName=evo.replace(/\bCP\s*\d[\d,]*/ig," ")
          .replace(/\bL(?:v\.?)?\s*\d+(?:\.\d+)?/ig," ")
          .replace(/\s+/g," ").trim();
        if(evoName || (evoCp && evoLv)){
          var line=evoName?bare[1]+"#"+bare[2]+" as "+evoName:bare[1]+"#"+bare[2];
          if(evoCp) line+=" · "+evoCp[1];
          if(evoLv) line+=(evoCp?" @ L":" · L")+evoLv[1].replace(/\.0$/,"");
          merged.push(line);
          ei++; /* 進化行已併入，不再獨立顯示 */
          continue;
        }
      }
      merged.push(extras[ei]);
    }
    extras=merged;
  })();

  /* 地點 */
  var flag="", city="", countryCode=null;
  var flagCode=text.match(/:flag_([a-z]{2}):/i);
  var flagEmojiMatch=text.match(/([\u{1F1E6}-\u{1F1FF}]{2})/u);
  var locLine=null;
  lines.forEach(function(l){
    if(locLine) return;
    if(/:flag_[a-z]{2}:/i.test(l) || /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(l)) locLine=l;
  });
  if(flagCode){ countryCode=flagCode[1].toUpperCase(); flag=flagEmoji(countryCode); }
  if(flagEmojiMatch){ flag=flagEmojiMatch[1]; countryCode=codeFromFlag(flag)||countryCode; }
  function isFormWordText(c){
    /* 形態字（Origin Forme、Galar、Red Core、花色、Party Hat 裝扮等）不是城市 */
    if(COSTUME_BY_PHRASE[normName(c)]) return true;
    if(isFlowerSpecies(sp) && /^(red|yellow|orange|blue|white)(\s+flower)?$/i.test(c.trim())) return true;
    var cn=normName(c);
    /* FORM_SUFFIX 全表（含 East Sea/West Sea、Plant Cloak、Red Striped、
       Overcast、Spring、Continental、Heart Trim、Burn Drive、Disguised、
       Ice Face、Gulping、Phony、Curly、Green Plumage、Zero、Chest、
       Family of Three、Two Segment、Full Belly、Standard 等括號形態）：
       限定圖鑑編號的只擋該隻（同字是別隻地名時不誤擋），
       無限定（Sunny/Rainy/Snowy 天氣形態、Totem）一律擋。
       Shellos (East Sea) 的 East Sea 曾被當城市、蓋掉 Buzō, Saitama。 */
    for(var fi=0;fi<FORM_SUFFIX.length;fi++){
      var f=FORM_SUFFIX[fi];
      if(cn===f[0] || cn===f[0]+" forme" || cn===f[0]+" form"){
        if(!f[3] || (sp && f[3].indexOf(sp.dex)>=0)) return true;
      }
    }
    if(/^(east|west) sea$/.test(cn)) return true;
    if(/^(normal|ordinary|male|female|genderless)$/.test(cn) && sp) return true;
    if(/^(alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|purified|complete|core|meteor)$/.test(cn)) return true;
    if(/^(origin|altered|therian|incarnate|attack|defense|speed|sky|land|complete|zen|blade|shield|school|amped|hangry|bloodmoon|heat|wash|frost|fan|mow|pirouette|aria|resolute|unbound|confined|midday|midnight|dusk|dawn|terastal|stellar|baile|sensu|dada)( forme| form)?$/.test(cn)) return true;
    if(/^(red|orange|yellow|green|blue|indigo|violet|white) (core|meteor|flower)$/.test(cn)) return true;
    return false;
  }
  function badCity(c){
    if(!c || c.length>110) return true; /* 街道＋小地名＋城市＋郡＋州可較長 */
    if(isFormWordText(c)) return true;
    /* 門牌號碼／ZIP／公路編號是地址的一部分，不算壞城市；其他長數字才擋 */
    var digitTest=c.replace(/\b\d{5}(?:-\d{4})?\b/g,"")
      .replace(/(^|,\s*)\d{1,6}\s+(?=[A-Za-z])/g,"$1")
      .replace(/\b(?:route|highway|hwy|interstate|state route|sr|i|us)\s*-?\s*\d+\b/ig,"");
    if(/\bIV\b|IV\d|CP\d|\bDSP\b|<a?:|\*|\(|\)|\d{3,}/i.test(digitTest)) return true;
    if(sp && normName(c).indexOf(normName(sp.en))>=0) return true;
    return false;
  }
  function cityFromPlace(place){
    /* 國家名（不論在前、在後、逗號／破折號／括號分隔）一律換成國旗，
       街道／小地名／區／城市／州／省等英文地名全部保留；
       只有國家名時回空，之後依座標查英文地名補上 */
    var pc=placeClean(place,countryCode);
    if(pc.code && !countryCode){
      countryCode=pc.code;
      if(!flag) flag=flagEmoji(countryCode);
    }
    return badCity(pc.city)?"":pc.city;
  }
  /* 單行頻道地點用底線包住、接在國旗後面：🇯🇵 __Toyonaka__（也可能是
     __Toyonaka, Osaka__）；物種名／招式若被底線包住要排除 */
  var underlineRe=/__([^_\n]+)__/g, um;
  while((um=underlineRe.exec(text))!==null && !city){
    var ucand=um[1].trim();
    if(!ucand || /\d|\/|:|\b(IV|CP|DSP)\b/i.test(ucand)) continue;
    /* __Reveal__ 是 PokeHub 點開座標的按鈕字，不是底線包住的城市 */
    if(/\b(reveal|click|coordinates?|vip|pokehub)\b/i.test(ucand)) continue;
    if(isFormWordText(ucand)) continue;
    if(sp && normName(ucand).indexOf(normName(sp.en))>=0) continue;
    if(hasSpeciesMention(ucand)) continue;
    if(!/^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’\-\., ]*$/.test(ucand)) continue;
    city=cityFromPlace(ucand);
  }
  /* :flag_xx: 單行格式：地點常放在 *...* 斜體欄（物種名也是 *...*，要排除），或括號裡。
     先剝粗體 ***物種***／**CP795**／**L30** 再掃斜體，否則星號配對
     錯位、尾巴的 *Borriglione, Nice* 永遠掃不到，地名整段遺失，
     座標驗證無從核對（同國遠地座標就被硬配）。粗體地名也收候選。 */
  var italicCands=[], parenCands=[], boldCands=[], im;
  var boldRe=/\*\*([^*]+)\*\*/g;
  while((im=boldRe.exec(text))!==null) boldCands.push(im[1].trim());
  var noBold=text.replace(/\*\*\*[^*]+\*\*\*/g," ")
                 .replace(/\*\*[^*]+\*\*/g," ");
  var italicRe=/\*([^*]+)\*/g;
  while((im=italicRe.exec(noBold))!==null) italicCands.push(im[1].trim());
  var parenRe=/\(([^()]+)\)/g;
  while((im=parenRe.exec(text))!==null) parenCands.push(im[1].trim());
  [italicCands,parenCands,boldCands].forEach(function(cands,candKind){
    for(var pi=cands.length-1; pi>=0 && !city; pi--){
      var cand=cands[pi];
      /* 括號裡只是地區名（Ubud (Bali)、Bedford (Texas)）不要只取括號裡那段，
         交給後面的地點行解析保留完整地名 Ubud, Bali／Bedford, Texas */
      if(candKind===1 && cand.indexOf(",")<0){
        var parenLine=text.split("\n").filter(function(l){
          return l.indexOf("("+cand+")")>=0;
        })[0]||"";
        /* 標題行／物種行的括號是形態（Shellos (East Sea)、
           Burmy (Plant Cloak)、Giratina (Origin Forme)），不是地點；
           地點在後面的地點行（Buzō, Saitama）解析。
           州／地區／國家名括號（Bedford (Texas)）不在此擋。 */
        if((/^#{2,3}\s/.test(parenLine.trim()) || hasSpeciesMention(parenLine))
           && !usStateOf(cand) && !REGION_FLAG_CODE[segKey(cand)]
           && !countryCodeOfName(cand)) continue;
        var restLine=parenLine.replace("("+cand+")"," ").trim();
        var lineIsPlace=/:flag_[a-z]{2}:/i.test(parenLine)
          || /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(parenLine)
          || !/\bIV\b|\bCP\b|DSP/i.test(parenLine);
        if(restLine && /[A-Za-zÀ-ÖØ-öø-ÿ]{2,}/.test(restLine)
           && !hasSpeciesMention(restLine)
           && (/,/.test(parenLine) || lineIsPlace || usStateOf(cand)
               || REGION_FLAG_CODE[segKey(cand)] || countryCodeOfName(cand))) continue;
      }
      /* 門牌／ZIP 的數字不擋地點（2381 Forest Ridge Drive, Bedford, TX 76021） */
      var candTest=cand.replace(/\b\d{5}(?:-\d{4})?\b/g,"")
        .replace(/(^|,\s*)\d{1,6}\s+(?=[A-Za-z])/g,"$1");
      if(/\b(?:IV|DSP|moveset|level|power|shiny|male|female|sunny|rainy|rain|cloudy|windy|wind|snowy|snow|foggy|fog|partly|partlycloudy|clear|weather|boosted|alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|party|hat|cap|costume|holiday|ribbon|bowtie|sunglasses|detective|flying|surfing|libre|anniversary|sakura|cherry|flower crown|straw|witch|santa|halloween|christmas|celebration|explorer|scarf|floatie|swim ring|glasses|phd|belle|cosplay|rock star|pop star|reveal|click|coordinates?|vip|pokehub)\b|IV\d|CP\d|\/|:|\d/i.test(candTest)) continue;
      if(isFormWordText(cand)) continue;
      if(sp && normName(cand).indexOf(normName(sp.en))>=0) continue;
      if(!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9'’\-\., ]+$/.test(cand)) continue;
      city=cityFromPlace(cand);
      /* 斜體只包城市、州／省在斜體外（*Bedford*, Texas, United States／
         *Ubud*, Bali, Indonesia）時把後面的行政區段接回來，不可省略 */
      if(city && candKind===0){
        var after=text.slice(text.indexOf("*"+cand+"*")+cand.length+2);
        var merge2=after.match(/^\s*,\s*([^,\n·|]+?)\s*,\s*([^,\n·|]+?)(?=\s*(?:$|[·|\n]|-?\d{1,3}\.\d|\bIV\b|\bCP\b|\bDSP\b|:flag_))/i);
        var merge1=after.match(/^\s*,\s*([^,\n·|]+?)(?=\s*(?:$|[·|\n]|-?\d{1,3}\.\d|\bIV\b|\bCP\b|\bDSP\b|:flag_))/i);
        if(merge2 && countryCodeOfName(merge2[2].trim())
           && !/\bIV\b|\bCP\b|DSP|\//i.test(merge2[1])){
          city=cityFromPlace(cand+", "+merge2[1].trim()+", "+merge2[2].trim())||city;
        }else if(merge1 && (usStateOf(merge1[1].trim())
           || REGION_FLAG_CODE[segKey(merge1[1])] || countryCodeOfName(merge1[1].trim()))){
          city=cityFromPlace(cand+", "+merge1[1].trim())||city;
        }
      }
    }
  });
  /* 地點接在 DSP 倒數後面、沒有斜體標記時：街道／小地名／城市／州多段全取，
     不可只取城市段把 Texas 丟掉 */
  if(!city){
    var dm=text.replace(COORD_RE," ").match(/DSP\s+in\s+\d+\s*m(?:\s*\d+\s*s)?\s*\)?\s*[·|:\-]?\s*((?:\d{1,6}\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+(?:[ ][A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+)*(?:\s*,\s*(?:\d{1,6}\s+)?[A-Za-zÀ-ÖØ-öø-ÿ'’\-]+(?:[ ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+)*){0,5})/);
    if(dm && !/^(Local|Despawns?)\b/i.test(dm[1])){
      var dmSegs=dm[1].split(",").map(function(x){
        return x.trim().replace(/\s+\b(?:IV|CP|DSP)\b.*$/i,"").trim();
      }).filter(function(x){
        return x && !/^(IV|CP|DSP|Local|Despawns?)\b/i.test(x);
      });
      if(dmSegs.length) city=cityFromPlace(dmSegs.join(", "));
    }
  }
  if(!city && locLine){
    var loc=locLine.replace(/:flag_[a-z]{2}:/ig,"").replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu,"")
      .replace(COORD_RE,"").replace(/<@[!&]?\d+>|<#\d+>/g," ")
      .replace(/<a?:[A-Za-z0-9_~]+:\d+>/g," ").replace(/\*/g,"").replace(/__/g,"")
      .replace(/\bcoordinates?\s*[:：]?\s*$/i,"").trim();
    /* 單行格式地點後面可能接 IV100 / CP1832 等資訊（IV、CP 後直接接數字），只取前面那段 */
    loc=loc.split(/\bIV|\bCP|DSP/i)[0].trim().replace(/[·|(]$/,"").trim();
    if(isFlowerSpecies(sp))
      loc=loc.replace(/\(\s*(red|yellow|orange|blue|white)(\s+flower)?\s*\)/ig," ")
             .replace(/^(red|yellow|orange|blue|white)(\s+flower)?\b/i,"").trim();
    /* 開頭若是形態＋物種名（:flag_fr: *Squawkabilly*、Alolan Raichu、Flabebe 無重音寫法），那不是城市，剝掉 */
    if(sp){
      loc=loc.replace(/^(alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|shadow|purified|gigantamax|dynamax)[\s\-]+/i,"");
      var variants=[sp.en, sp.en.normalize("NFD").replace(/[\u0300-\u036f]/g,"")];
      for(var vi=0;vi<variants.length;vi++){
        if(loc.toLowerCase().indexOf(variants[vi].toLowerCase())===0){
          loc=loc.slice(variants[vi].length).trim().replace(/^[·|:\-]\s*/,"");
          break;
        }
      }
      /* 地點在物種名前（:flag_us: Bedford, Texas Pikachu IV100…）也要留住地點 */
      variants.forEach(function(v){
        var escV=v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
        loc=loc.replace(new RegExp("\\b"+escV+"\\b","ig")," ");
      });
      loc=loc.replace(/\s+/g," ").replace(/\s*,\s*,/g,", ").replace(/^[·|:\-, ]+|[·|:\-, ]+$/g,"").trim();
      if(isFlowerSpecies(sp))
        loc=loc.replace(/^(red|yellow|orange|blue|white)(\s+flower)?\b/i,"").trim();
    }
    loc=loc.replace(/[♂♀]/g,"").trim();
    city=cityFromPlace(loc);
  }
  if(!countryCode){
    var cm=text.match(/,\s*([A-Za-z][A-Za-z .]+)\s*$/m);
    if(cm){
      countryCode=countryCodeOfName(cm[1]);
      /* 結尾是州名／州縮寫（Bedford, Texas／Bedford, TX）就是美國，州名保留 */
      var cmState=usStateOf(cm[1].trim());
      if(!countryCode && cmState && cmState.name!=="georgia") countryCode="US";
      if(countryCode && !flag) flag=flagEmoji(countryCode);
    }
  }
  /* 單行格式城市埋在整行裡：用「, 國家」往回找地名段 */
  if(!city || badCity(city)){
    var countryNames=Object.keys(COUNTRY_NAME_CODE).sort(function(a,b){return b.length-a.length;});
    for(var ci2=0;ci2<countryNames.length;ci2++){
      var cname=countryNames[ci2];
      var cre=new RegExp(",\\s*"+cname.replace(/ /g,"\\s+")+"\\b","i");
      var cmatch=text.match(cre);
      if(!cmatch) continue;
      if(!countryCode){ countryCode=COUNTRY_NAME_CODE[cname];
        if(!flag) flag=flagEmoji(countryCode); }
      var before=text.slice(0,cmatch.index);
      var segs2=before.split(",").map(function(x){return x.trim();});
      var placeSegs=[];
      for(var sj=segs2.length-1;sj>=0;sj--){
        var seg=segs2[sj];
        if(/\bIV\b|\bCP\b|DSP|moveset|level|power/i.test(seg)){
          var trail=seg.match(/(?:DSP\s+in\s+\d+\s*m(?:\s*\d+\s*s)?|Local time:\s*\d{1,2}:\d{2}|\d{1,2}:\d{2})\s+([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+(?:\s+[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+)*)\s*$/);
          if(trail) placeSegs.unshift(trail[1]);
          else{
            /* 地點行在資訊行之後：取最後一行當城市段，
               如「…Despawns…\nSpennymoor, England, United Kingdom」的 Spennymoor */
            var lastLine=seg.split("\n").pop().trim();
            if(lastLine && !/\bIV\b|\bCP\b|DSP|moveset|level|power|despawn/i.test(lastLine)
               && /^[A-Za-z0-9À-ÖØ-öø-ÿ][A-Za-z0-9À-ÖØ-öø-ÿ'’\- ]*$/.test(lastLine))
              placeSegs.unshift(lastLine);
            else if(!placeSegs.length) placeSegs.unshift(seg);
          }
          break;
        }
        /* 招式段（含 /）不是地名，往回找到這裡就停 */
        if(/\//.test(seg) || seg.length>45) break;
        placeSegs.unshift(seg);
        /* 街道＋小地名＋城市＋郡＋州最多六段，全保留 */
        if(placeSegs.length>=6) break;
      }
      /* 非國家地名段全部保留：Spennymoor, England／San Marcos, California */
      var candCity=placeSegs.map(function(seg){
        return seg.split("\n").pop()
          .replace(/:flag_[a-z]{2}:/ig,"").replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu,"")
          .replace(/<a?:[A-Za-z0-9_~]+:\d+>/g," ").replace(/\*/g,"")
          .replace(/^.*\d{1,2}:\d{2}\s*/,"").replace(/^.*[·|]\s*/,"")
          .replace(COORD_RE,"").trim();
      }).filter(Boolean).join(", ");
      /* 段落裡還夾著其他資訊時，取最後的連續地名詞組 */
      if(/\bIV|\bCP|DSP/i.test(candCity)){
        var words2=candCity.split(/\s+/);
        candCity=words2[words2.length-1];
      }
      /* ZIP 拿掉、州／省保留、國家段換國旗後再檢查（Bedford, TX 76021 不可整段丟） */
      candCity=placeClean(candCity,countryCode).city;
      /* 抓不到像樣的城市就留空，之後用座標反查補，不要把原文整段當城市 */
      city=badCity(candCity)?"":candCity;
      break;
    }
  }
  /* 獨立地點行（沒有國旗也沒有斜體）：Ubud, Indonesia／Indonesia, Ubud／
     Ubud - Indonesia／Ubud (Indonesia)／只有城市名 Nagaoka */
  if(!city){
    var despawnIdx=-1;
    lines.forEach(function(l,li){
      if(/despawn|\bDSP\b|分鐘後|消失/i.test(l)) despawnIdx=li;
    });
    var placeCands=[];
    lines.forEach(function(l,li){
      if(li===0) return;
      /* 座標黏在地點行尾（或接在 Coordinates: 後）先剝掉座標與標籤，
         否則座標數字會讓整行被當成非地點行丟掉、地名整段遺失 */
      var clean=stripMarkup(l).replace(/^📍\s*/,"")
        .replace(/^(?:location|place|city|地點|城市)\s*[:：]\s*/i,"")
        .replace(COORD_RE," ")
        .replace(/\bcoordinates?\s*[:：]?\s*$/i,"")
        .replace(/\s+/g," ").trim();
      if(!clean || clean.length>90) return;
      /* 暴力攻格式的欄位行不是地點：Timestamp／No cooldown／Location 座標等，
         無城市時留空、之後依座標反查國旗＋地名，不可把 No cooldown 當城市 */
      if(/^(?:pokemon|timestamp|cooldown|no\s+cooldown|iv|level|cp|size|moves?|moveset)\b/i.test(clean)) return;
      if(/\bcooldown\b/i.test(clean)) return;
      /* PokeHub 殘留字不是獨立地點行 */
      if(/\b(reveal|click|coordinates?|vip|pokehub)\b/i.test(clean)) return;
      /* 門牌／ZIP／公路編號的數字不擋街道地點行 */
      var cleanTest=clean.replace(/\b\d{5}(?:-\d{4})?\b/g,"")
        .replace(/(^|,\s*)\d{1,6}\s+(?=[A-Za-z])/g,"$1")
        .replace(/\b(?:route|highway|hwy|interstate|state route|sr|i|us)\s*-?\s*\d+\b/ig,"");
      if(/\d|\/|#|⚔|@|\b(IV|CP|DSP|GL|UL|ML|LC|LL)\b|despawn|local time|分鐘|消失|進化|evol/i.test(cleanTest)) return;
      if(!/^[A-Za-zÀ-ÖØ-öø-ÿ\u4e00-\u9fff0-9][A-Za-zÀ-ÖØ-öø-ÿ\u4e00-\u9fff0-9'’\-.,，() ]*$/.test(clean)) return;
      if(clean.split(/\s+/).length>12) return;
      if(hasSpeciesMention(clean)) return;
      if(isFormWordText(clean)) return;
      if(/^(sunny|rainy|rain|cloudy|windy|wind|snowy|snow|foggy|fog|partly[ _\-]?cloudy|clear|male|female|shiny)$/i.test(clean)) return;
      if(/weather|boosted|天氣加成|晴天|雨天|多雲|陰天|起風|下雪|霧天/i.test(clean)) return;
      if(translateMove(clean)) return;
      var pc=placeClean(clean,countryCode);
      if(!pc.city && !pc.code) return;
      placeCands.push({li:li,clean:clean,pc:pc});
    });
    /* 含國家名的地點行最可靠；沒有的話取消失時間之後最後一行地點樣文字 */
    var chosen=null;
    placeCands.forEach(function(c){ if(c.pc.code) chosen=c; });
    if(!chosen) placeCands.forEach(function(c){ if(c.li>despawnIdx) chosen=c; });
    if(chosen) city=cityFromPlace(chosen.clean);
  }
  /* 上面每條路徑的 city 都已過 placeClean（國家段換國旗、行政區保留），
     不可再清理一次，否則 Toluca, Mexico 的州段、Panama 的省段會被當國家吃掉 */

  var weatherIcon=parseWeather(text, form?form.types:(sp?sp.types:""));
  if(!weatherIcon && sp && weatherBoostedMarked(text))
    warnings.push("第 "+(index+1)+" 筆只標 Weather Boosted、沒寫哪種天氣，雙屬性分屬不同天氣無法判斷，請手動補上天氣符號（☀️☔️⛅☁️🪁⛄️🌫️）。");
  return {
    index:index, sp:sp, form:form, gender:parseGender(text,firstLine,sp),
    /* Pokedex100 緊湊格式（:flag_xx: ***Name*** …）：只貼一隻時
       邊境附近 10 公里內段對不上也配（assignCoords），多隻／其他
       格式照舊嚴格。***Name*** 是此格式特徵，*Name* 單星不算。 */
    pokedex100:/:flag_[a-z]{2}:\s*\*\*\*[^*\n]+\*\*\*/i.test(text),
    polygonX:polygonX,
    weather:weatherIcon, iv:iv, ivPct:ivPct, cp:cp, level:level,
    moves:moves, minutes:minutes, despawnClock:despawnClock,
    parseNow:now, extras:extras, flag:flag, city:city,
    countryCode:countryCode, coord:null, warnings:warnings, rawName:stripMarkup(firstLine),
    placeCleaned:true
  };
}
function isCoordOnlyBlock(block){
  /* 座標集中列在最前面（或夾在標題前）時，splitSpawns 會把座標行
     切成自己一塊；那不是一隻怪，不可變成假的一筆把後面編號全推走。
     判準：拿掉座標／殘留行後沒有 IV、沒有物種名、只剩標籤字
     （coordinates/座標/地點等）或空白標點。 */
  if(blockHasIV(block)) return false;
  if(hasSpeciesMention(block)) return false;
  var rest=block.split("\n").filter(function(l){ return !isResidue(l); })
    .join("\n").replace(new RegExp(COORD_RE.source,"g")," ")
    .replace(/<a?:[A-Za-z0-9_~]+:\d+>/g," ")
    .replace(/coordinates?|coords?|locations?|places?|座標|坐标|地點|地点|位置/gi," ")
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\u4e00-\u9fff]+/g," ").trim();
  return !rest;
}
/* 座標四捨五入到小數點後五位：用十進位字串進位，不用 Number.toFixed。
   toFixed 受二進位浮點誤差影響，如 0.040635 實際存成略小於
   0.040635 的值，toFixed(5) 給 0.04063，正確四捨五入應為 0.04064
   （2026-12-20 暴力攻X Poochyena 51.560969,0.040635 使用者指出）。
   負數半進位遠離零（-0.040635 → -0.04064），與正數對稱；
   結果為零時不留負號。優先用原文座標字串（latStr/lonStr）
   保留原始精度，沒有才用 Number 轉字串。 */
function roundCoord5(v){
  var s=String(v).trim();
  if(/[eE]/.test(s)) s=Number(v).toFixed(10).replace(/0+$/,"").replace(/\.$/,"");
  var m=/^([+-]?)(\d*)(?:\.(\d*))?$/.exec(s);
  if(!m) return Number(v).toFixed(5);
  var neg=m[1]==="-", intPart=m[2]||"0", frac=m[3]||"";
  intPart=intPart.replace(/^0+(?=\d)/,"");
  if(frac.length<=5){
    frac=(frac+"00000").slice(0,5);
  }else{
    var keep=frac.slice(0,5);
    if(frac.charAt(5)>="5"){
      var digits=(intPart+keep).split(""), i=digits.length-1;
      while(i>=0 && digits[i]==="9"){ digits[i]="0"; i--; }
      if(i<0) digits.unshift("1"); else digits[i]=String(Number(digits[i])+1);
      var joined=digits.join("");
      intPart=joined.slice(0,joined.length-5)||"0";
      keep=joined.slice(joined.length-5);
    }
    frac=keep;
  }
  var isZero=/^0+$/.test(intPart) && /^0+$/.test(frac);
  return (neg && !isZero?"-":"")+intPart+"."+frac;
}
function formatCoord(co){
  /* latStr/lonStr 只在與數值一致時用（外部改過 lat 時以數值為準） */
  var lat=(co.latStr!=null && parseFloat(co.latStr)===co.lat)?co.latStr:co.lat;
  var lon=(co.lonStr!=null && parseFloat(co.lonStr)===co.lon)?co.lonStr:co.lon;
  return roundCoord5(lat)+","+roundCoord5(lon);
}
function extractCoords(raw,blocks,blockToSpawn){
  /* 座標連同它出現的區塊編號一起抓，配對時地理優先、區塊為輔。
     座標可在任何位置：最前面、怪與怪之間、每隻下面、集中在最後、
     或混合。block 是「第幾隻怪的區塊」（blockToSpawn 對照表）；
     座標專用區塊（集中在最前）block=-1，沒有結構證據，
     靠地理段比對配對，不因位置在前就配給第一隻。 */
  var coords=[];
  blocks.forEach(function(block,bi){
    var re=new RegExp(COORD_RE.source,"g"), m;
    while((m=re.exec(block))!==null){
      var latStr=m[1]||m[3]||m[5], lonStr=m[2]||m[4]||m[6];
      var lat=parseFloat(latStr), lon=parseFloat(lonStr);
      if(Math.abs(lat)<=90 && Math.abs(lon)<=180)
        coords.push({lat:lat,lon:lon,latStr:latStr,lonStr:lonStr,
          block:blockToSpawn?blockToSpawn[bi]:bi,
          order:coords.length,geo:null});
    }
  });
  return coords;
}
function distKm(lat1,lon1,lat2,lon2){
  var R=6371, dLat=(lat2-lat1)*Math.PI/180, dLon=(lon2-lon1)*Math.PI/180;
  var a=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return 2*R*Math.asin(Math.sqrt(a));
}
/* 地名段比對正規化：去門牌、街道尾字與方向縮寫展開，
   讓原文「E Main St」能對上座標反查的「East Main Street」 */
/* 地名別名等價（各國）：原文常寫當地語言地名（Rheinland-Pfalz、Wien、
   München、Praha、Warszawa、Lisboa、Roma…），座標反查（Nominatim
   accept-language=en）回英文名（Rhineland-Palatinate、Vienna、Munich、
   Prague、Warsaw、Lisbon、Rome…），不等價的話整段對不上、座標被誤判
   無法配對（2026-12-20 Linz am Rhein 例，使用者要求每個國家都要修正）。
   key/value 都是 normName 正規化後的形式（拆重音、非 a-z0-9 變空格，
   如 København→"k benhavn"、Łódź→"odz"），value 為英文名正規化形式。
   只收同一地點的當地名／英文名對照，不收同名異地（Valencia、Córdoba、
   San José、Victoria、Georgia、Washington 等不互相別名）；跨國同名
   另有國家核對把關，不會因此硬配。 */
var PLACE_SEG_ALIAS={
  "a basin":"arapahoe basin","a bhruaich":"fraserburgh",
  "a ghaidhealtachd":"highlands","a guarda":"la guardia",
  "a illa de arousa":"isla de arosa","a ina haina":"aina haina",
  "a li shan":"alishan","a lian":"alian",
  "a lien":"alian","a pobra de trives":"puebla de trives",
  "a pobra south caraminal":"puebla south caraminal","a pontenova":"puente nuevo",
  "a2 michigan":"ann arbor","aachen":"aix la chapelle",
  "aak":"aranuka","aakw":"angoon",
  "aarlen":"arlon","aasiaat greenland":"aasiaat",
  "aat":"ath","aau":"asau",
  "aba riringa":"kanton","abakwa":"bamenda",
  "abasin":"arapahoe basin","abasiri":"abashiri",
  "abbazia":"opatija","abbazia croatia":"opatija",
  "abbotabad":"abbottabad","abbotsford bc":"abbotsford",
  "abe":"allentown","aberafan":"pt talbot",
  "abercon":"mbala","aberdar":"aberdare",
  "aberdaugleddau":"milford haven","aberdovey":"aberdyfi",
  "aberfal":"falmouth","abergwaun":"fishguard",
  "aberhonddu":"brecon","abermaw":"barmouth",
  "abertawe":"swansea","aberteifi":"cardigan",
  "abeshe":"abeche","abeshr":"abeche",
  "abf":"abaiang","abi":"abilene",
  "abidja":"abidjan","abidzhan":"abidjan",
  "abiyan":"abidjan","abj":"abidjan",
  "abkhazeti":"abkhazia","abl":"ambler",
  "abm":"bamaga","abo":"turku",
  "aboukir":"abu qir","abovian":"abovyan",
  "abq":"albuquerque","abr":"aberdeen",
  "abraham erbs mill":"waterloo","abruzzi":"abruzzo",
  "abseron":"absheron","abu al matamir":"abu el matamir",
  "abu hummus":"abu humus","abu kebir":"abu kabir",
  "abu kir":"abu qir","abu qurqas":"abu qorqas",
  "abu rummaneh":"abu rummana","abu simbal":"abu simbel",
  "abu slim":"abu salim","abu sunbul":"abu simbel",
  "abudhabi":"abu dhabi","abudza":"abuja",
  "abv":"abuja","abx":"albury",
  "abyssinia":"ethiopia","aca":"acapulco",
  "acadie parish la":"acadia","acaill":"achill",
  "acapulco guerrero":"acapulco","acc":"accra",
  "acea":"christmas island","achara":"adjara",
  "achux":"akutan","aci riali":"acireale",
  "ack":"nantucket","acores":"azores",
  "acra":"accra","acres homes":"houston",
  "act":"australian capital territory","acuna coahuila":"ciudad acuna",
  "acv":"arcata","acy":"atlantic",
  "ad dabbah":"dabba","ad dair":"dair",
  "ad dakhila":"dekheila","ad dakhla":"dakhla",
  "ad damazin":"ed damazin","ad damir":"ad damer",
  "ad dammam":"dammam","ad daqahliyah":"dakahlia",
  "ad dar al bayda":"casablanca","ad darb al ahmar":"darb el ahmar",
  "ad dasma":"dasma","ad dawha":"doha",
  "ad dawhah":"doha","ad dilinj":"dilling",
  "ad dilta":"nile delta","ad diwaniyah":"diwaniyah",
  "ad duayn":"el daein","ad duqqi":"dokki",
  "ada co":"ada","adaax":"adak",
  "adalia":"antalya","adamaoua":"adamawa",
  "adams pt":"oakland","adamstown pitcairn":"adamstown",
  "adapazari":"sakarya","adati":"adachi",
  "adawe":"ottawa","addis":"addis ababa",
  "addis abeba":"addis ababa","adelaida":"adelaide",
  "adelaide north":"north adelaide","adelajda":"adelaide",
  "adeleide":"adelaide","adelsberg":"postojna",
  "adereedo":"adelaide","adh dhaher":"dhaher",
  "adh dhayd":"dhaid","adi ugri":"mendefera",
  "adis abeba":"addis ababa","adk":"adirondack park",
  "adl":"adelaide","adlerberg budapest":"sashegy",
  "adlershorst":"orlowo","adm":"ardmore",
  "admo":"adams morgan",
  "adq":"kodiak","adrianople":"edirne",
  "adygeya":"adygea","adz":"saint andres",
  "ae gams":"windhoek","aea":"abemama",
  "aedeulleideu":"adelaide","aelvsjoe":"alvsjo",
  "aep":"buenos aires","aex":"alexandria",
  "affreville":"khemis miliana","afganistan":"afghanistan",
  "afgoi":"afgooye","afrique du south":"south africa",
  "aftab nagar":"aftabnagar","afyon":"afyonkarahisar",
  "aga":"agadir","agades":"agadez",
  "agana":"hagatna","agana bay":"hagatna bay",
  "agate beach":"newport","agatux":"agattu",
  "agbome":"abomey","agematu":"agematsu",
  "aggelby":"ogeli","aggieland texas":"college station texas",
  "agj":"aguni","agoitz":"aoiz",
  "agram":"zagreb","agrigan":"agrihan",
  "agrinion":"agrinio","ags":"aguascalientes",
  "agstafa":"aghstafa","agt":"ciudad south east",
  "agu":"aguascalientes","aguas calientes":"aguascalientes",
  "aguascalientes mexico":"aguascalientes","agunalaksh":"unalaska",
  "agurain":"salvatierra","agvituk":"hopedale",
  "agypten":"egypt","ah kim pech":"campeche",
  "ah kin pech":"campeche","ahaggar":"hoggar",
  "ahmadabad":"ahmedabad","ahuahu":"great mercury",
  "ahualizapan":"orizaba","ahuilizapan":"orizaba",
  "ahuriri":"napier","ahvenanmaa":"aland",
  "ahwatukee":"ahwatukee foothills","ahwaz":"ahvaz",
  "ai ea":"aiea","aia":"aya",
  "aiaccio":"ajaccio","aiacciu":"ajaccio",
  "aibonito puerto rico":"aibonito","aidu wakamatu":"aizu wakamatsu",
  "aimeo":"moorea","ain":"wainwright",
  "ain sbaa":"ain sebaa","ainil":"valdivia",
  "aintab":"gaziantep","air capital":"wichita",
  "air capital of the world":"wichita","air keroh":"ayer keroh",
  "airdrie alberta":"airdrie","airioseg":"arisaig",
  "airport dhaka":"dhaka airport","ais":"arorae",
  "ais de provenca":"aix en provence","aisyo":"aisho",
  "ait":"aitutaki","ait ben haddou":"ait benhaddou",
  "aiti":"aichi","aitutaki cook":"aitutaki",
  "aiu":"atiu","aix de provenca":"aix en provence",
  "aizu":"fukushima","aizuwakamatu":"aizuwakamatsu",
  "ajara":"adjara","ajaria":"adjara",
  "ajase":"pt novo","ajax ontario":"ajax",
  "ajdabiyah":"ajdabiya","ajlun":"ajloun",
  "ajn":"anjouan","ajos":"coronel oviedo",
  "akademicheskiy":"akademichesky","akadir":"agadir",
  "akamagaseki":"shimonoseki","akarana":"auckland",
  "akasi":"akashi","akatokamanava":"mauke",
  "akbar shah":"akbarshah","akeshi":"akkeshi",
  "akesu":"aksu","akhangaran":"angren",
  "akiaq":"akiak","akiaqcaq":"akiachak",
  "akirana":"auckland","akisima":"akishima",
  "akj":"asahikawa","akkesi":"akkeshi",
  "akko":"acre","akkra":"accra",
  "akl":"auckland","akmolinsk":"astana",
  "akn":"king salmon","akp":"anaktuvuk pass",
  "akra":"accra","aksarben":"omaha",
  "aktyubinsk":"aktobe","akuapem akropong":"akropong",
  "akyab":"sittwe","akyem oda":"oda",
  "akyemfo":"saltpond","al aali":"aali",
  "al adailiya":"adailiya","al adliyah":"adliya",
  "al aghwat":"laghouat","al ahmadi":"ahmadi",
  "al ahsa":"al hasa","al ajami":"agami",
  "al ajuzah":"agouza","al alamayn":"el alamein",
  "al amarah":"amarah","al amiriyah":"amriya",
  "al amriyah":"amreya","al anbar":"anbar",
  "al andalus":"andalous","al anfoushi":"anfoushi",
  "al anfushi":"anfoushi","al aqabah":"aqaba",
  "al araish":"larache","al arish":"arish",
  "al asabah":"assaba","al asafrah":"asafra",
  "al athaiba":"azaiba","al awabi":"awabi",
  "al awir":"aweer","al ayun":"laayoune",
  "al azaritah":"azarita","al azbakiyah":"azbakeya",
  "al baha":"al bahah","al bahariyah":"bahariya",
  "al bahr al ahmar":"red sea","al bahrayn":"bahrain",
  "al baqaa":"baqaa","al baraknah":"brakna",
  "al bardo":"le bardo","al basrah":"basra",
  "al bayad":"el bayadh","al birah":"al bireh",
  "al budayya":"budaiya","al buhayrah":"beheira",
  "al bulaydah":"blida","al buraymi":"buraimi",
  "al burayqah":"brega","al damazin":"ed damazin",
  "al damer":"ed damer","al duqqi":"dokki",
  "al duwaym":"ed dueim","al fallujah":"fallujah",
  "al fao":"fao","al farafrah":"farafra",
  "al farwaniyah":"farwaniya","al fasher":"el fasher",
  "al fashir":"el fasher","al faw":"faw",
  "al fayyum":"fayoum","al fuhayhil":"fahaheel",
  "al fujayrah":"fujairah","al gadaref":"gedaref",
  "al gharbiyah":"gharbia","al ghardaqa":"hurghada",
  "al ghardaqah":"hurghada","al ghaydah":"ghaydah",
  "al ghurdaqah":"hurghada","al giza":"giza",
  "al hajib":"el hajeb","al hajj yusuf":"haj yousif",
  "al hammamat":"hammamet","al hamriyah":"hamriyah",
  "al haram":"el haram","al hasakah":"hasakah",
  "al hawd al gharbi":"hodh el gharbi","al hawd ash sharqi":"hodh ech chargui",
  "al hidd":"hidd","al hillah":"hillah",
  "al hofuf":"hofuf","al hudaydah":"hodeidah",
  "al hudud ash shamaliyah":"northern borders","al hufuf":"hofuf",
  "al husaymah":"al hoceima","al ibrahimiyah":"ibrahimia",
  "al iskandariya":"alexandria","al iskandariyah":"alexandria",
  "al iskandariyya":"alexandria","al ismailiyah":"ismailia",
  "al ismailiyya":"ismailia","al jabal al gharbi":"western mountain",
  "al jadidah":"el jadida","al jahra":"jahra",
  "al jalfah":"djelfa","al jalil":"galilee",
  "al jazaer":"algiers","al jazair":"algiers",
  "al jazirah":"gezira","al jilfah":"djelfa",
  "al jinaynah":"geneina","al jiza":"giza",
  "al jizah":"giza","al jouf":"jawf",
  "al jubayl":"jubail","al juna":"el gouna",
  "al junaynah":"geneina","al kaf":"le kef",
  "al karak":"karak","al khaburah":"khaburah",
  "al khalil":"hebron","al khartum":"khartoum",
  "al khartum bahri":"khartoum north","al khawr":"al khor",
  "al khobar":"khobar","al khubar":"khobar",
  "al khums":"khoms","al khums libya":"khoms",
  "al khuwair":"khuwair","al kufrah":"kufra",
  "al kut":"kut","al kuwayt":"kuwait",
  "al labban":"el labban","al ladhiqiyah":"latakia",
  "al maadi":"maadi","al madinah":"medina",
  "al madiyah":"medea","al mafraq":"mafraq",
  "al mahallah al kubra":"el mahalla el kubra","al mahdiyah":"mahdia",
  "al manamah":"manama","al manar":"el manar",
  "al mandarah":"mandara","al mania":"el menia",
  "al manshiyah":"mansheya","al mansour":"mansour",
  "al mansura":"mansoura","al mansurah":"mansoura",
  "al manzah":"el menzah","al marg":"el marg",
  "al matariyah":"matareya","al mawsil":"mosul",
  "al mazzeh":"mazzeh","al meghaier":"el meghaier",
  "al minufiyah":"menofia","al minya":"minya",
  "al msilah":"msila","al mughayyir":"el meghaier",
  "al muhammadiya":"mohammedia","al muhammadiyah":"mohammedia",
  "al muhandisin":"mohandessin","al muharraq":"muharraq",
  "al mujlad":"muglad","al mukalla":"mukalla",
  "al muntazah":"montaza","al muritaniyah":"mauritania",
  "al mushrif":"mushrif","al mutla":"mutlaa",
  "al muwaiji":"muwaiji","al qadarif":"gedaref",
  "al qahira":"cairo","al qahira al jadida":"new cairo",
  "al qahirah":"cairo","al qaim":"qaim",
  "al qalyubiyah":"qalyubia","al qamishli":"qamishli",
  "al qantarah":"qantara","al qarbulli":"garabulli",
  "al qasr al kabir":"ksar el kebir","al qasrayn":"kasserine",
  "al qassim":"qassim","al qatif":"qatif",
  "al qayrawan":"kairouan","al qibla":"qibla",
  "al qudaybiyah":"gudaibiya","al quds":"jerusalem",
  "al qunaytirah":"quneitra","al qusais":"qusais",
  "al qusayr":"quseir","al rawda":"roda",
  "al riffa":"riffa","al rustaq":"rustaq",
  "al seeb":"seeb","al suways":"suez",
  "al suyuf":"syouf","al taif":"taif",
  "al ubayyid":"el obeid","al ulayya":"olaya",
  "al uqsur":"luxor","al uyun":"laayoune",
  "al wadi al jadid":"new valley","al wahat ad dakhilah":"dakhla",
  "al wahat al bahriyah":"bahariya","al wahat al kharijah":"kharga",
  "al wakra":"al wakrah","al warqa":"warqa",
  "al wathba":"wathba","al zamalik":"zamalek",
  "al zaytun":"zeitoun","alaatsaket":"allakaket",
  "alacant":"alicante","alain":"al ain",
  "alajuela costa rica":"alajuela","alamayn":"el alamein",
  "alamein":"el alamein","alamoana":"ala moana",
  "alania":"north ossetia","alaqnaqiq":"aleknagik",
  "alashan":"alxa","alaska panhandle":"southeast alaska",
  "alayor":"alaior","alb":"albany",
  "alba":"scotland","albanie":"albania",
  "albanien":"albania","albany ny":"albany",
  "albemarle galapagos":"isabela","albertville":"kalemie",
  "albona":"labin","alborg":"aalborg",
  "alburquerque":"albuquerque","alcaldia alvaro obregon":"alvaro obregon",
  "alcaldia azcapotzalco":"azcapotzalco","alcaldia benito juarez":"benito juarez",
  "alcaldia coyoacan":"coyoacan","alcaldia cuajimalpa":"cuajimalpa",
  "alcaldia cuauhtemoc":"cuauhtemoc","alcaldia gustavo a madero":"gustavo a madero",
  "alcaldia iztacalco":"iztacalco","alcaldia iztapalapa":"iztapalapa",
  "alcaldia magdalena contreras":"magdalena contreras","alcaldia milpa alta":"milpa alta",
  "alcaldia tlahuac":"tlahuac","alcaldia tlalpan":"tlalpan",
  "alcaldia venustiano carranza":"venustiano carranza","alcaldia xochimilco":"xochimilco",
  "alcatraz":"saint francisco","alcazarquivir":"ksar el kebir",
  "alcazarseguer":"ksar seghir","alcoi":"alcoy",
  "aldeia de saint pedro":"saint pedro da aldeia","alderbrook":"astoria",
  "alejandria":"alexandria","aleksandria":"alexandria",
  "aleksandrowsk sachalinski":"aleksandrovsk sakhalinsky","aleksota":"aleksotas",
  "alemanha":"germany","alemania":"germany",
  "alep":"aleppo","alessandria":"alexandria",
  "alessio":"lezhe","aletai":"altay",
  "aleuten":"aleutian","aleutianas":"aleutian",
  "aleutians":"aleutian","alexandreia":"alexandria",
  "alexandretta":"iskenderun","alexandrie":"alexandria",
  "alexandrien":"alexandria","alexandropol":"gyumri",
  "alexandroupolis":"alexandroupoli","alg":"algiers",
  "alger":"algiers","algeri":"algiers",
  "algerie":"algeria","algerien":"algeria",
  "algerio":"algiers","algier":"algiers",
  "alguer":"alghero","algund":"lagundo",
  "alh":"albany","alhucemas":"al hoceima",
  "ali bayramli":"shirvan","aliante":"north las vegas",
  "alisal":"salinas","alisgiani":"ghisonaccia",
  "alki":"seattle","alki seattle":"alki pt seattle",
  "all saint antigua":"all saint","allahabad":"prayagraj",
  "allamhagh":"alloa","allemagne":"germany",
  "allen ikeja":"allen avenue","allenstein":"olsztyn",
  "alleppey":"alappuzha","allied gardens":"saint diego",
  "allston brighton boston":"allston brighton","allt bhroc":"broxburn",
  "alm":"alamogordo","alma ata":"almaty",
  "almaden valley":"saint jose","almalyk":"olmaliq",
  "almati":"almaty","almazar":"olmazor",
  "almoloya de juarez":"almoloya","almost heaven":"west virginia",
  "alo":"waterloo","alofi niue":"alofi",
  "along":"aalo",
  "alor star":"alor setar","alost":"aalst",
  "alp":"alpine","alphabet city nyc":"istog",
  "alpine helen georgia":"helen georgia","alr":"alexandra",
  "als":"alamosa","alt ofen":"obuda",
  "alt pebalg":"vecpiebalga","alta lake":"whistler",
  "alta verapaz":"upper verapaz","alto adige":"south tyrol",
  "alto paraguay":"upper paraguay","alto parana":"upper parana",
  "altsasu":"alsasua","altsohl":"zvolen",
  "alula":"al ula","alvarado":"union",
  "alviso":"saint jose","alytaus":"alytus",
  "alzir":"algiers","alzira":"alcira",
  "am maedara":"haidra","ama":"amarillo",
  "amami ohshima":"amami oshima","amami ooshima":"amami oshima",
  "aman":"amman","aman zimtoti":"amanzimtoti",
  "amatitlan guatemala":"amatitlan","ambato ecuador":"ambato",
  "ambelokipi":"ampelokipoi","ambeno":"oecusse",
  "amberes":"antwerp","amboim":"pt amboim",
  "amboina":"ambon","amburgo":"hamburg",
  "amchixtax":"amchitka","amdavad":"ahmedabad",
  "american riviera":"saint barbara","americas first resort":"hot springs",
  "americas playground":"atlantic","amerika samoa":"american samoa",
  "amid":"diyarbakir","amida":"diyarbakir",
  "amisk sakahikan":"lac la biche","amiskwaciy waskahikan":"edmonton",
  "amisos":"samsun","ammalapashkuua":"billings",
  "ammassalik":"tasiilaq","ammochostos":"famagusta",
  "amorebieta etxano":"amorebieta echano","amoskeag":"manchester",
  "amoy":"xiamen","amozoc de mota":"amozoc",
  "amsterdam southeast":"amsterdam zuidoost","amtaedo":"amtae",
  "amurskaya":"amur","amvourgo":"hamburg",
  "amwythig":"shrewsbury","amz":"ardmore",
  "an alre":"auray","an baile meanach":"ballymena",
  "an cabhan":"cavan","an caislean nua":"newcastle",
  "an chorr chriochach":"cookstown","an clochan":"clifden",
  "an cobh":"cobh","an ding":"anding",
  "an eaglais bhreac":"falkirk","an gearasdan":"fort william",
  "an iarmhi":"westmeath","an iur":"newry",
  "an le":"anle","an leargaidh":"largs",
  "an longfort":"longford","an lorgain":"lurgan",
  "an lorgan":"lurgan","an mhi":"meath",
  "an nabk":"nabk","an najaf":"najaf",
  "an nan":"annan","an naqab":"negev",
  "an nas":"naas","an nasirah":"nazareth",
  "an nasiriyah":"nasiriyah","an nazur":"nador",
  "an neidin":"kenmare","an nil al abyad":"white nile",
  "an nil al azraq":"blue nile","an omaigh":"omagh",
  "an oriant":"lorient","an ping":"anping",
  "an pointe":"warrenpoint","an ruadh ghleann":"rutherglen",
  "an sciobairin":"skibbereen","an srabhan":"strabane",
  "an srath ban":"strabane","an t iur":"newry",
  "an t oban":"oban","an t srath ban":"strabane",
  "an t sron reamhar":"stranraer","an tairbeart":"tarbert",
  "an taonach":"nenagh","an tinbhear mhor":"arklow",
  "an ting":"anding","an tiur":"newry",
  "an toban":"oban","an truthail":"troon",
  "an uaimh":"navan","anadir":"anadyr",
  "anadolu":"anatolia","anadoluhisari":"anadolu hisari",
  "anaheim hills":"anaheim","ananindeua pa":"ananindeua",
  "ananuka":"aranuka","anapolis go":"anapolis",
  "anaqtuuvak":"anaktuvuk pass","anar":"inari",
  "anatajan":"anatahan","anatoliki makedonia kai thraki":"eastern macedonia and thrace",
  "anatom":"aneityum","anc":"anchorage",
  "ancara":"ankara","anchorage alaska":"anchorage",
  "anchortown":"anchorage","ancienne medina casablanca":"old medina",
  "andalucia":"andalusia","anderson afb":"andersen afb",
  "anderson bay":"andersons bay","andheriwest":"andheri west",
  "andijon":"andijan","andizhan":"andijan",
  "andoany":"hell ville","andongsi":"andong",
  "andorra la vieja":"andorra la vella","anette island alaska":"annette island alaska",
  "anf":"antofagasta","angamali":"angamaly",
  "angelopolis":"puebla","angels":"los angeles",
  "angelu":"anglet","angerburg":"wegorzewo",
  "angiang":"an giang","angleterre":"england",
  "angmagssalik":"tasiilaq","angmassalik":"tasiilaq",
  "angmokio":"ang mo kio","angora":"ankara",
  "angra do heroismo azores":"angra do heroismo","angra pequena":"luderitz",
  "angthong":"ang thong","anguila":"anguilla",
  "anguille":"anguilla","anhwei":"anhui",
  "ani":"aniak","anking":"anqing",
  "ankiniz":"ancenis","anmyon":"anmyeon",
  "anmyon do":"anmyeon","anmyondo":"anmyeon",
  "anna regina guyana":"anna regina","annabah":"annaba",
  "annaheim":"anaheim","annanagar":"anna nagar",
  "annarbour michigan":"ann arbor michigan","annau":"anev",
  "anns arbor michigan":"ann arbor michigan","ano syra":"ano syros",
  "anpin":"anping","ansansi":"ansan",
  "anse au sable":"kelowna","anse source dargent":"anse source d argent",
  "anseongsi":"anseong","ansong":"anseong",
  "ansongsi":"anseong","antalia":"antalya",
  "antelopeville":"kimball","antep":"gaziantep",
  "antequera de oaxaca":"oaxaca","anteren":"antereen",
  "antibol":"antibes","antigonish nova scotia":"antigonish",
  "antigua y barbuda":"antigua and barbuda","antillas mayores":"greater antilles",
  "antillas menores":"lesser antilles","anting":"anding",
  "antioch":"antakya","antiphellos":"kas",
  "antivari":"bar","anto":"andong",
  "antofa":"antofagasta","antofagasta chile":"antofagasta",
  "antokol":"antakalnis","antriol bonaire":"antriol",
  "antuerpia":"antwerp","antung":"dandong",
  "antwerpen":"antwerp","anuradhapuraya":"anuradhapura",
  "anvers":"antwerp","anversa":"antwerp",
  "anyangsi":"anyang","anzyo":"anjo",
  "ao ata te po":"cooper island","aoba":"ambae",
  "aodaliya":"australia","aodou an arvor":"cotes d armor",
  "aogasima":"aogashima","aoj":"aomori",
  "aoloau fou":"aoloaufou","aomen":"macau",
  "aonang":"ao nang","aonghas":"angus",
  "aono raina":"line","aonoanne":"buakoni kai",
  "aontena":"aontenaa","aontroim":"antrim",
  "aoraki":"mount cook","aororae":"arorae",
  "aoste":"aosta","aotea":"great barrier island",
  "aotearoa":"new zealand","apache co":"apache",
  "apaiang":"abaiang","apamama":"abemama",
  "aparecida de goiania go":"aparecida de goiania","aparima":"riverton",
  "apasiri":"abashiri","apc":"napa",
  "apenrade":"aabenraa","api vanuatu":"epi",
  "apia samoa":"apia","apiaia":"abaiang",
  "apk":"apataki","apkhazeti":"abkhazia",
  "apkujong":"apgujeong","apleichau":"ap lei chau",
  "apn":"alpena","apokeepsing":"poughkeepsie",
  "apopa el salvador":"apopa","appelskea":"appelscha",
  "apple capital":"wenatchee","apsheron":"absheron",
  "aputula":"finke","apw":"apia",
  "aqiq":"al aqiq","aqmola":"astana",
  "aqp":"arequipa","aqrah":"akre",
  "aqtau":"aktau","aqtobe":"aktobe",
  "aqueduct":"welland","aquisgrana":"aix la chapelle",
  "ar baol":"la baule","ar caibh":"orkney",
  "ar rabiyah":"rabia","ar raffa":"raffa",
  "ar ramadi":"ramadi","ar ramtha":"ramtha",
  "ar raqqah":"raqqa","ar rashidiyah":"errachidia",
  "ar rayyan":"al rayyan","ar ribat":"rabat",
  "ar rifa":"riffa","ar riffa":"riffa",
  "ar riyad":"riyadh","ar riyadh":"riyadh",
  "ar rolla":"rolla","ar rumaithiya":"rumaithiya",
  "ar rustaq":"rustaq","ar rutba":"rutba",
  "araba":"alava","arabia saudita":"saudi arabia",
  "arabie saoudite":"saudi arabia","aracaju southeast":"aracaju",
  "aradipou":"aradippou","araguaina to":"araguaina",
  "arakan":"rakhine","aramaio":"aramayona",
  "aran bidgol":"aran va bidgol","arapahoe co":"arapahoe",
  "arapahoe colorado":"arapahoe","arapiraca al":"arapiraca",
  "araruama rj":"araruama","arasiyama":"arashiyama",
  "araura":"aitutaki","arbaminch":"arba minch",
  "arbe":"rab","arbela":"erbil",
  "arberth":"narberth","arbid":"irbid",
  "arbil":"erbil","arbor lodge":"portland",
  "arcaibh":"orkney","arcaishon":"arcachon",
  "arches np":"arches national park","archipel des australes":"austral",
  "archipielago de colon":"galapagos","archipielago de revillagigedo":"revillagigedo",
  "arcila":"asilah","arctic red river":"tsiigehtchic",
  "ard mhacha":"armagh","ard mhic nasca":"holywood",
  "ard rosan":"ardrossan","ard ruigh":"airdrie",
  "ard ruighe":"airdrie","ardebil":"ardabil",
  "ardenwood":"fremont","ardiya":"al ardiya",
  "arecibo puerto rico":"arecibo","arensburg":"kuressaare",
  "arequipa peru":"arequipa","aretium":"arezzo",
  "argel":"algiers","argelers":"argeles",
  "argelia":"algeria","argenta":"north little rock",
  "argentine":"argentina","argentinien":"argentina",
  "argovia":"aargau","argovie":"aargau",
  "argyll":"argyll and bute","argyrokastro":"gjirokaster",
  "arhanes":"archanes","arhus":"aarhus",
  "arica chile":"arica","arica y parinacota":"arica and parinacota",
  "ariha":"jericho","arima trinidad":"arima",
  "arisan":"alishan","aristanis":"oristano",
  "arjepluovve":"arjeplog","arkhangelskaya":"arkhangelsk",
  "arlanza":"riverside","arm":"armidale",
  "armacao de buzios":"armacao dos buzios","armadal":"armadale",
  "armenia colombia":"armenia","armenie":"armenia",
  "arment":"armant","arnada":"vancouver",
  "arorai":"arorae","arore":"arorae",
  "arquipelago de cabo verde":"cape verde","arquipelago de fernando de noronha":"fernando de noronha",
  "arquipelago dos acores":"azores","arquipelago dos bijagos":"bijagos",
  "arrah":"ara","arraial do tejuco":"diamantina",
  "arraijan panama":"arraijan","arrasate":"mondragon",
  "arrowcreek":"reno","arsenjew":"arsenyev",
  "artem primorsky":"artyom","artemisa cuba":"artemisa",
  "artemivsk":"bakhmut","artjom":"artem",
  "arugambay":"arugam bay","aruja sp":"aruja",
  "arunuka":"aranuka","arurai":"arorae",
  "arutanga aitutaki":"arutanga","arvaikher":"arvaikheer",
  "arviesjavrrie":"arvidsjaur","arviq":"platinum",
  "aryana":"ariana","aryanah":"ariana",
  "arzila":"asilah","as sabahiya":"sabahiya",
  "as sahlah":"sehla","as sahra al gharbiyah":"western sahara",
  "as said":"upper egypt","as salmiyah":"salmiya",
  "as salt":"salt","as samara":"smara",
  "as satwa":"satwa","as sawira":"essaouira",
  "as seeb":"seeb","as subiyah":"subiya",
  "as suwayda":"suwayda","as suwayq":"suwaiq",
  "as suwayrah":"essaouira","as suways":"suez",
  "asaacarsarmiut":"west virginia","asafi":"safi",
  "asakuti":"asakuchi","asansi":"asan",
  "asante":"ashanti","asante bekwai":"bekwai",
  "asante mampong":"mampong","asb":"ashgabat",
  "ascensao":"ascension","ascheraden":"aizkraukle",
  "asculum":"ascoli piceno","ase":"aspen",
  "aseb":"assab","aseer":"asir",
  "asela":"asella","asfi":"safi",
  "asg":"ashburton","ash shalif":"chlef",
  "ash shamiya":"shamiya","ash sharabiyah":"sharabiya",
  "ash shariqah":"sharjah","ash sharqiyah":"eastern",
  "ash shatibi":"shatby","ash shuruq":"shorouk",
  "ashgabad":"ashgabat","ashkhabad":"ashgabat",
  "ashland mills":"ashland","asi":"georgetown",
  "asibetu":"ashibetsu","asikaga":"ashikaga",
  "asikita":"ashikita","asilomar":"pacific grove",
  "asiya":"ashiya","asj":"amami",
  "asjabad":"ashgabat","askeran":"khojaly",
  "asmera":"asmara","asom":"assam",
  "asosa":"assosa","asouan":"aswan",
  "asp":"alice springs","aspinwall":"colon",
  "asqalan":"ashkelon","assisium":"assisi",
  "assling":"jesenice","assomada cape verde":"assomada",
  "assomption parish la":"assumption","assuan":"aswan",
  "ast":"astoria","astaneh ashrafiyeh":"astaneh ye ashrafiyeh",
  "astarabad":"gorgan","astoria heights":"astoria",
  "astrabad":"gorgan","astrachan":"astrakhan",
  "astrakhanskaya":"astrakhan","astrida":"huye",
  "asturies":"asturias","asu":"asuncion",
  "asuncion paraguay":"asuncion","asyoro":"ashoro",
  "asyut":"assiut","at tabqah":"tabqa",
  "at tafilah":"tafilah","at taif":"taif",
  "at trarzah":"trarza","at tur":"el tor",
  "atamboea":"atambua","atapu":"attapeu",
  "atarrabia":"villava","atbarah":"atbara",
  "atena":"athens","atenas":"athens",
  "atene":"athens","ateny":"athens",
  "ath an ghainimh":"sandyford","ath cliath":"dublin",
  "ath dara":"adare","athapaskaw":"athabasca",
  "atharratze":"tardets sorholus","athen":"athens",
  "athene":"athens","athenes":"athens",
  "athens of america":"boston","athens of iowa":"iowa",
  "athens of the south":"nashville","athens of the west":"lexington",
  "atheny":"athens","athina":"athens",
  "athinai":"athens","athiopien":"ethiopia",
  "atiina":"copper central","atizapan de zaragoza":"atizapan",
  "atjeh":"aceh","atl":"atlanta",
  "atlanta ga":"atlanta","atlantic pyrenees":"pyrenees atlantiques",
  "atmaulluaq":"atmautluak","atooi":"kauai",
  "atsimo andrefana":"southwestern","atsimo atsinanana":"southeastern",
  "attalia":"antalya","attapu":"attapeu",
  "attiki":"attica","attleborough":"attleboro",
  "atu u":"atuu","atuanui":"mount auckland",
  "atubetu":"atsubetsu","atugi":"atsugi",
  "atux":"attu","atw":"appleton",
  "atwater":"los angeles","atx":"austin",
  "atxax":"atka","aty":"watertown",
  "au":"australia","au kang":"hougang",
  "aua":"arutua","auber":"aubervilliers",
  "auburn al":"auburn","audubon downriver":"spokane",
  "auezovsky":"auezov","augusta bagiennorum":"benevagienna",
  "augusta ga":"augusta","aukpaque":"fredericton",
  "aun":"auburn","aungmyaythazan":"aungmyethazan",
  "aunu u":"aunuu","auq":"atuona",
  "auraria":"denver","aurenga":"orange",
  "aurigny":"alderney","aus":"australia",
  "auschwitz":"oswiecim","aussig":"usti nad labem",
  "australia do south":"south australia","australia meridional":"south australia",
  "australia meridionale":"south australia","australia occidental":"western australia",
  "australia occidentale":"western australia","australia ocidental":"western australia",
  "australia poludniowa":"south australia","australia south south":"south australia",
  "australia zachodnia":"western australia","australie":"australia",
  "australie du south":"south australia","australie meridionale":"south australia",
  "australie occidentale":"western australia","australien":"australia",
  "australija":"australia","australisches hauptstadtterritorium":"australian capital territory",
  "austurland":"eastern","ausuittuq":"grise fiord",
  "autere":"east end beach","autokia":"autukia",
  "autonomous region of bougainville":"bougainville","autriche":"austria",
  "auu":"aurukun","auvergne rhone alpes":"auvergne rhone alps",
  "auwinkel budapest":"zugliget","ava":"inwa",
  "avarua cook":"avarua","avatoru rangiroa":"avatoru",
  "aviara":"carlsbad","avinhon":"avignon",
  "avinon":"avignon","avl":"asheville",
  "avlonas":"vlore","avlonya":"vlore",
  "avp":"scranton","avstraliya":"australia",
  "avustralya":"australia","avv":"avalon",
  "awaba":"lake macquarie","awamiyah":"al awamiyah",
  "awaroa":"godley head","awarua":"bluff",
  "awasa":"hawassa","awasimaura":"awashimaura",
  "awaza":"avaza","awazi":"awaji",
  "awazisima":"awajishima","awbari":"ubari",
  "awbrey butte":"bend","awil":"aweil",
  "awk":"wake island","awz":"ahvaz",
  "axt":"akita","axum":"aksum",
  "ayacucho peru":"ayacucho",
  "ayer itam":"air itam","ayers rock":"uluru",
  "ayeyawady":"ayeyarwady","ayia marinouda":"saint marinouda",
  "ayia napa":"saint napa","ayia paraskevi":"saint paraskevi",
  "ayioi anargyroi":"saint anargyroi","ayiti":"haiti",
  "ayn al arab":"kobani","ayn avenue arab":"kobani",
  "ayn salah":"in salah","ayn tamushant":"ain temouchent",
  "ayp":"ayacucho","ayq":"yulara",
  "ayt":"antalya","ayt ibn haddu":"ait benhaddou",
  "ayudhya":"ayutthaya","ayuthaya":"ayutthaya",
  "az zagazig":"zagazig","az zahran":"dhahran",
  "az zamalik":"zamalek","az zaqaziq":"zagazig",
  "az zarqa":"zarqa","az zawiyah":"zawiya",
  "aza":"mesa","azad jammu and kashmir":"azad kashmir",
  "azarbaijan east sharqi":"east azerbaijan","azarbaijan gharbi":"west azerbaijan",
  "azarbaijan sharqi":"east azerbaijan","azerbaidjan":"azerbaijan",
  "azerbaijan east":"east azerbaijan","azerbaijan west":"west azerbaijan",
  "azerbaycan":"azerbaijan","azkaine":"ascain",
  "azo":"kalamazoo","azogues ecuador":"azogues",
  "azoren":"azores","b baria":"brahmanbaria",
  "b town indiana":"bloomington indiana","ba de":"bade",
  "ba li":"bali","baaka":"darling river",
  "bab ash shariyah":"bab el street","babahoyo ecuador":"babahoyo",
  "babanusa":"babanousa","babcut":"kanton",
  "babelthuap":"babeldaob","babruysk":"bobruisk",
  "babylon":"babil","bacata":"bogota",
  "bacgiang":"north giang","backas":"pakkala",
  "baclieu":"north lieu","bacninh":"north ninh",
  "bactuliem":"north tu liem","bad axe":"vernon",
  "bad river reservation wi":"bad river indian","badagara":"vadakara",
  "badagri":"badagry","badala bougou":"badalabougou",
  "badger":"wisconsin","badger plains":"ulverstone",
  "badhulgaw":"badu","badinh":"ba dinh",
  "badjawa":"bajawa","badlands national monument":"badlands national park",
  "badlands np":"badlands national park","bae colwyn":"colwyn bay",
  "baengnyeongdo":"baengnyeong","baeriti":"paris",
  "baf":"paphos","baf cyprus":"paphos",
  "bagahangai":"bagakhangai","baganur":"baganuur",
  "bagdad":"baghdad","bagdade":"baghdad",
  "baggbole":"pakila","bagh a chaisteil":"castlebay",
  "baghdad by the bay":"saint francisco","bahaddar hat":"bahaddarhat",
  "baharampur":"berhampore","bahcavuotna":"batsfjord",
  "bahccavuotna":"balsfjord","bahia blanca buenos aires":"bahia blanca",
  "bahia de banderas nayarit":"bahia de banderas","bahirdar":"bahir dar",
  "bahrein":"bahrain","bahri sudan":"khartoum north",
  "bai he":"baihe","bai sha":"baisha",
  "baie des puants":"green bay","baie verte wisconsin":"green bay wisconsin",
  "baikalsk":"baykalsk","baile a mhanaich":"balivanich",
  "baile an chaisil":"ballycastle","baile an chaisleain":"ballycastle",
  "baile an chollaigh":"ballincollig","baile atha cliath":"dublin",
  "baile atha luain":"athlone","baile bhoid":"rothesay",
  "baile brigin":"balbriggan","baile chloichridh":"pitlochry",
  "baile dhunleibhe":"livingston","baile eilidh":"helensburgh",
  "baile meana":"ballymena","baile meanaigh":"ballymena",
  "baile monaidh":"ballymoney","baile munna":"ballymun",
  "baile na faiche":"ballynafeigh","baile na h eaglaise":"falkirk",
  "baile na heaglais":"kirkwall","baile na mainistreach":"newtownabbey",
  "baile nua na harda":"newtownards","baile phib":"phibsborough",
  "baile uilleim":"hamilton","bailen":"general emilio aguinaldo",
  "bainuna":"bwainuna","baiona":"bayonne",
  "baires":"buenos aires","baja verapaz":"lower verapaz",
  "bajah":"beja","bak kok":"north pt",
  "bakan":"shimonoseki","bakaw":"bakau",
  "baker united states":"baker island","bakerganj":"barishal",
  "bakharden":"baharly","bakhchisaray":"bakhchysarai",
  "bakhtaran":"kermanshah","baki":"baku",
  "bakolod":"bacolod","bakos":"bacos",
  "bakou":"baku","bakwanga":"mbuji mayi",
  "bal harbor":"bal harbour","balak":"ballangen",
  "balakhany":"balakhani","balanbanya":"balan",
  "balasore":"baleshwar","balazsfalva":"blaj",
  "balbancha":"new orleans","balcad":"balad",
  "balcott":"kanton","bale":"basel",
  "baleares":"balearic islands","baliuag":"baliwag",
  "baljuvan":"baljuvon","ball pyramid":"balls pyramid",
  "ballaarat":"ballarat","ballard":"seattle",
  "balley chashtal":"castletown","balmain east":"east balmain",
  "balovale":"zambezi","balqash":"balkhash",
  "baltimore md":"baltimore","baltischport":"paldiski",
  "baluchistan":"balochistan","bamaco":"bamako",
  "bambai":"mumbai","bamian":"bamyan",
  "bamiyan":"bamyan","ban lung":"banlung",
  "ban me thuot":"buon ma thuot","ban qiao":"banqiao",
  "banaadir":"banadir","banaba":"ocean island",
  "banana land":"queensland","banaras":"varanasi",
  "banciao":"banqiao","bancroft":"chililabombwe",
  "banda oriental":"uruguay","bandabou curacao":"bandabou",
  "bandal":"bandalungwa","bandar sri begawan":"bandar seri begawan",
  "bandarabbas":"bandar abbas","bandarlampung":"bandar lampung",
  "bandarseribegawan":"bandar seri begawan","bandixon":"bandikhan",
  "bandjarbaroe":"banjarbaru","bandjarmasin":"banjarmasin",
  "bandjermasin":"banjarmasin","bandoeng":"bandung",
  "bandoeng kidoel":"bandung kidul","bandoeng koelon":"bandung kulon",
  "bandoeng wetan":"bandung wetan","bandrawest":"bandra west",
  "baneshwar":"baneshwor","banffyhunyad":"huedin",
  "bangalore":"bengaluru","bangasu":"bangassou",
  "banghazi":"benghazi","banghazi libya":"benghazi",
  "bangi":"bangui","bangkoknoi":"bangkok noi",
  "bangla desh":"bangladesh","banglades":"bangladesh",
  "bangladesch":"bangladesh","bangna":"bang na",
  "bangor maine":"bangor","bangplat":"bang phlat",
  "bangrak":"bang rak","bangsue":"bang sue",
  "banguecoque":"bangkok","banha":"benha",
  "bani mallal":"beni mellal","bani suwayf":"beni suef",
  "bani yas":"baniyas","banjaluka":"banja luka",
  "banjar masin":"banjarmasin","banjarahills":"banjara hills",
  "banjoewangi":"banyuwangi","banka":"bangka",
  "bankia":"bankya","banmaw":"bhamo",
  "banningville":"bandundu","bannock idaho":"bannock",
  "banolas":"banyoles","banshu":"hyogo",
  "banskobystricky":"banska bystrica","banteaymeanchey":"banteay meanchey",
  "bany suwayf":"beni suef","banyeres de mariola":"baneres",
  "banzart":"bizerte","baojhong":"baozhong",
  "baoloc":"bao loc","baq":"barranquilla",
  "baquba":"baqubah","bar harbour":"bar harbor",
  "baragarh":"baragada","barakaldo":"baracaldo",
  "baranavichy":"baranovichi","baranguba":"montague",
  "baratfalu":"monchhof","barber curacao":"barber",
  "barber yard":"chico","barberton":"umjindi",
  "barcellona":"barcelona","barcelona venezuela":"barcelona",
  "barcelone":"barcelona","bardibash":"bardibas",
  "barein":"bahrain","bareq":"bariq",
  "barigada":"barrigada","bariloche":"saint carlos de bariloche",
  "barisal":"barishal","barkah":"barka",
  "barmm":"bangsamoro","baroda":"vadodara",
  "barossa":"barossa valley","barot":"baraolt",
  "barquisimeto venezuela":"barquisimeto","barra do rio negro":"manaus",
  "barrackpur":"barrackpore","barraigh":"barra",
  "barranquilla colombia":"barranquilla","barri":"barry",
  "barrie ontario":"barrie","barrington galapagos":"saint fe",
  "barrio logan":"saint diego","barron park":"palo alto",
  "barrow":"utqiagvik","barrow alaska":"utqiagvik",
  "bartenstein":"bartoszyce","bartfa":"bardejov",
  "bartreng":"bertrange","barview":"coos bay",
  "barysaw":"borisov","bas canada":"lower canada",
  "bas saint laurent":"lower saint lawrence","bas uele":"lower uele",
  "basargechar":"vardenis","bashkhali":"banshkhali",
  "bashkiria":"bashkortostan","bashshar":"bechar",
  "basilea":"basel","basileia":"basel",
  "basle":"basel","basrah":"basra",
  "bassam":"grand bassam","basse kotto":"lower kotto",
  "bassein":"pathein","basseterre saint kitts":"basseterre",
  "basso":"bassendean","bassora":"basra",
  "bastenaken":"bastogne","bastendorff beach":"coos bay",
  "bastvik":"saunalahti","basundhara":"bashundhara",
  "basutoland":"lesotho","batavia":"jakarta",
  "batdambang":"battambang","bathsheba barbados":"bathsheba",
  "bathurst":"banjul","batmania":"melbourne",
  "batnah":"batna","batoum":"batumi",
  "battle rock":"pt orford","batu feringgi":"batu ferringhi",
  "batum":"batumi","batys qazaqstan":"west kazakhstan",
  "bau bau":"baubau","baulko":"baulkham hills",
  "bauske":"bauska","bavarian village washington":"leavenworth washington",
  "bayamo cuba":"bayamo",
  "bayamon puerto rico":"bayamon","bayanhongor":"bayankhongor",
  "bayanzurh":"bayanzurkh","baydhabo":"baidoa",
  "bayern":"bavaria","bayeux pb":"bayeux",
  "baykonur":"baikonur","bayou labatre":"bayou la batre",
  "bayrut":"beirut","bayt lahm":"bethlehem",
  "bazaar tehran":"tehran bazaar","bazargic":"dobrich",
  "bazel":"basel","bbd bagh":"binoy badal dinesh bagh",
  "bbg":"butaritari","bbi":"bhubaneswar",
  "bc":"british columbia","bce":"bryce canyon",
  "bci":"barcaldine","bdb":"bundaberg",
  "bde ota otunwe":"minneapolis","bdeota otunwe":"minneapolis",
  "bdj":"banjarmasin","bdl":"hartford",
  "bdn":"bend","be er sheva":"beersheba",
  "beach flats":"saint cruz","beach papamoa":"papamoa beach",
  "beaga":"belo horizonte","beal an atha":"ballina",
  "beal atha na sluaighe":"ballinasloe","beal feirste":"belfast",
  "beale street":"memphis","beannchar":"bangor",
  "beannchor":"bangor","beanntrai":"bantry",
  "beantown":"boston","bear creek":"bearcreek",
  "bearbrass":"melbourne","beardu":"bardu",
  "bearnaraigh":"berneray","beaufort wes":"beaufort west",
  "beaumont haiti":"beaumont","beaumont wilshire":"portland",
  "beaver hills house":"edmonton",
  "becharre":"bsharri","bechuanaland":"botswana",
  "becs":"vienna","bed stuy":"bedford stuyvesant",
  "bedanug":"possession island","beds":"bedfordshire",
  "beehive":"utah","beer sheva":"beersheba",
  "beesh sinil":"winslow","begawan":"bandar seri begawan",
  "begecs":"begec","bei gan":"beigan",
  "bei lingdi":"northern territory","bei men":"beimen",
  "bei tou":"beitou","bei tun":"beitun",
  "beiroet":"beirut","beirute":"beirut",
  "beit lahm":"bethlehem","bejar":"saint antonio",
  "bekabad":"bekobod","bekasiselatan":"bekasi south",
  "bekasitimur":"bekasi east","bekasiutara":"bekasi north",
  "bel air":"los angeles","bel red":"bellevue",
  "belau":"palau","belawan":"medan belawan",
  "belaya tserkov":"bila tserkva","belco":"belconnen",
  "beled weyne":"beledweyne","belem pa":"belem",
  "belet uen":"beledweyne","belet weyne":"beledweyne",
  "belford roxo rj":"belford roxo","belgard":"bialogard",
  "belgaum":"belagavi","belgian congo":"democratic republic of the congo",
  "belgica":"belgium","belgie":"belgium",
  "belgien":"belgium","belgio":"belgium",
  "belgique":"belgium","belgorodskaya":"belgorod",
  "belgrad":"belgrade","belgrado":"belgrade",
  "belice":"belize","beljak":"villach",
  "bella airosa":"pachuca","bellary":"ballari",
  "belle ville illinois":"belleville illinois","bellenz":"bellinzona",
  "belleville ontario":"belleville","bello":"bellingen",
  "bellovar":"bjelovar","belltown":"seattle",
  "belmont heights":"long beach","belmont shore":"long beach",
  "belmopan belize":"belmopan","belo horizonte mg":"belo horizonte",
  "belombre":"bel ombre","belostok":"bialystok",
  "belovar":"bjelovar","belt valletta":"valletta",
  "beltsy":"balti","ben ashour":"ben ashur",
  "benares":"varanasi","benatky":"venice",
  "bencoolen":"bengkulu","bender cassim":"bosaso",
  "bender qassim":"bosaso","benders":"bendigo",
  "bendery":"bender","benei berak":"bnei brak",
  "bengasi":"benghazi","benguerir":"ben guerir",
  "beni shangul gumuz":"benishangul gumuz","beni ulid":"bani walid",
  "benkoelen":"bengkulu","bennett valley":"saint rosa",
  "benque viejo south carmen":"benque viejo","benson hill":"renton",
  "benteh":"wasilla","benthanh":"ben thanh",
  "bentol":"bensonville","bentre":"ben tre",
  "benzert":"bizerte","beograd":"belgrade",
  "beqaa":"bekaa","berdoo":"saint bernardino",
  "berdzor":"lachin","beregszasz":"berehove",
  "berezovskiy":"berezovsky","bergara":"vergara",
  "berghall":"kallio",
  "berhampur":"brahmapur","berlijn":"berlin",
  "berlim":"berlin","berlin central":"berlin mitte",
  "berlino":"berlin","bermudas":"bermuda",
  "bern":"berne","berna":"berne",
  "bernal heights":"saint francisco","bernalillo co":"bernalillo",
  "bernalillo new mexico":"bernalillo","berrin":"mount gambier",
  "berryessa":"saint jose","bescanuova":"baska",
  "besi sahar":"besisahar","besiers":"beziers",
  "besio":"betio","beso":"betio",
  "beszterce":"bistrita","besztercebanya":"banska bystrica",
  "bet":"bethel","bethel alaska":"bethel",
  "bethesda md":"bethesda","betim mg":"betim",
  "betowo":"bytow","betupu":"beppu",
  "beuriseubeon":"brisbane","beuthen":"bytom",
  "beverwijck":"albany","beverwyck":"albany",
  "beyrouth":"beirut","bez":"beru",
  "bezawada":"vijayawada","bezerkeley":"berkeley",
  "bezmein":"abadan","bff":"scottsbluff",
  "bfi":"seattle","bfl":"bakersfield",
  "bga":"bucaramanga","bgayet":"bejaia",
  "bgc":"bonifacio global","bgd":"borger",
  "bgi":"bridgetown","bgm":"binghamton",
  "bgr":"bangor","bgs":"big spring",
  "bgw":"baghdad","bhadgaon":"bhaktapur",
  "bhairahawa":"siddharthanagar","bham":"birmingham",
  "bharat":"india","bhatarsaigh":"vatersay",
  "bhayi":"gqeberha","bhb":"bar harbor",
  "bhe":"blenheim","bhk":"bukhara",
  "bhm":"birmingham","bhotahiti":"bhotahity",
  "bhoutan":"bhutan","bhubaneshwar":"bhubaneswar",
  "bhundoo":"clyde river","biau lek":"miaoli",
  "biaulek":"miaoli","biblian ecuador":"biblian",
  "bidarrai":"bidarray","bidarte":"bidart",
  "biddamassargia":"villamassargia","bidwell park":"chico",
  "bielorrusia":"belarus","bielorrussia":"belarus",
  "bielorussia":"belarus","bielorussie":"belarus",
  "bienhoa":"bien hoa","bienne":"biel",
  "big apple":"new york","big bend np":"big bend national park",
  "big bull falls":"wausau","big d":"dallas",
  "big easy":"new orleans","big friendly":"oklahoma",
  "big guava":"tampa","big island":"hawaii island",
  "big isle":"island of hawaii","big lick":"roanoke",
  "big o":"omaha","big peach":"atlanta",
  "big springs":"big spring","bigeumdo":"bigeum",
  "biggest little city nevada":"reno nevada","bigwavebay":"big wave bay",
  "bihuka":"bifuka","biissen":"bissen",
  "bijapur":"vijayapura","bijaya":"bejaia",
  "bijayah":"bejaia","bijindo":"bijin",
  "bikati":"bikaati","bikerman":"bikeman",
  "bil":"billings","bilbalogo":"bilbalogho",
  "bilbau":"bilbao","bilbays":"belbeis",
  "bilbo":"bilbao","billiton":"belitung",
  "billyburg":"williamsburg","biloxy":"biloxi mississippi",
  "bilsen":"bilzen","bilwi nicaragua":"bilwi",
  "bin arus":"ben arous","binagady":"binagadi",
  "bincheng":"penang","bindloe galapagos":"marchena",
  "binha":"benha","binhchanh":"binh chanh",
  "binhdinh":"binh dinh","binhthanh":"binh thanh",
  "binzart":"bizerte","bioko north":"north bioko",
  "bioko south":"south bioko","bioritsu":"miaoli",
  "bir al abd":"bir el abd","bir bouragba":"bir bouregba",
  "birak":"brak","birdtown":"simcoe",
  "birendra nagar":"birendranagar","birganj":"birgunj",
  "birinchi may":"pervomaysky","birkaland":"pirkanmaa",
  "birmania":"myanmar","birmanie":"myanmar",
  "birmanya":"myanmar","birobidjan":"birobidzhan",
  "birobidschan":"birobidzhan","birobidzan":"birobidzhan",
  "birrarung":"yarra river","birtamode":"birtamod",
  "birthplace of buddy holly":"lubbock","birthplace of country music":"bristol",
  "birthplace of elvis":"tupelo","birthplace of kool aid":"hastings",
  "birze":"birzai","bis":"bismarck",
  "bisau":"bissau","bisayas":"visayas",
  "bischoflack":"skofja loka","bishop arts":"dallas",
  "bishu":"okayama","bisikra":"biskra",
  "biskopicy":"bischofswerda","bistrica sofia":"bistritsa",
  "bistritz":"bistrita","bitchu":"okayama",
  "biwmares":"beaumaris","bixby knolls":"long beach",
  "biyanibazar":"beanibazar","bizerta":"bizerte",
  "bizkaia":"biscay","bjb":"bojnord",
  "bjc":"broomfield","bjelovarsko bilogorska":"bjelovar bilogora",
  "bjl":"banjul","bjorneborg":"pori",
  "bjx":"leon","bke":"baker",
  "bkh":"kekaha","bki":"kota kinabalu",
  "bkk":"bangkok","bklyn":"brooklyn",
  "bko":"bamako","bkq":"blackall",
  "black canyon np":"black canyon of the gunnison national park","black metropolis":"bronzeville",
  "black oak":"medford","blackmans flat":"orange",
  "blaenafon":"blaenavon","blagovechtchensk":"blagoveshchensk",
  "blagoveschensk":"blagoveshchensk","blagowieszczensk":"blagoveshchensk",
  "blaia":"blaye","blainville quebec":"blainville",
  "blar ghobharaidh":"blairgowrie","bleiberg belgium":"plombieres",
  "bli":"bellingham","blocksberg":"gellerthegy",
  "bloem fontein":"bloemfontein","blossom hill":"saint jose",
  "bluefields nicaragua":"bluefields","bluegrass":"kentucky",
  "blumberg":"birdwood","blumenau brasov":"blumana",
  "blumenau sc":"blumenau","bme":"broome",
  "bmore":"baltimore","bmore maryland":"baltimore maryland",
  "bna":"nashville","bne":"brisbane",
  "bnk":"ballina","bo jador":"boujdour",
  "boa vista rr":"boa vista","boalsert":"bolsward",
  "bobo djoulasso":"bobo dioulasso","boc":"bocas south toro",
  "boedapest":"budapest","boekarest":"bucharest",
  "boeung keng kang":"boeng keng kang","boeungun":"boeun",
  "bogatoye":"bogatoe","bogazici":"bosphorus",
  "bogazkoy":"cernavoda","boggs tract":"stockton",
  "bogildo":"bogil","bogorselatan":"bogor south",
  "bogortengah":"bogor central","bogortimur":"bogor east",
  "bogorutara":"bogor north","bogota colombia":"bogota",
  "bogra":"bogura","bohmisch krumau":"cesky krumlov",
  "bohmisch leipa":"ceska lipa","bohnitz":"bohnice",
  "boi":"boise","boiana":"boyana",
  "bojador":"boujdour","bojnurd":"bojnord",
  "bokhara":"bukhara","bolans antigua":"bolans",
  "bolchen":"boulay moselle","bold new city of the south":"jacksonville",
  "bolga":"bolgatanga","bolivar buenos aires":"bolivar",
  "bolivie":"bolivia","bolivien":"bolivia",
  "bolonha":"bologna","bolonia":"bologna",
  "bolshoi kamen":"bolshoy kamen","bolwa":"balvi",
  "bombaim":"mumbai","bombay":"mumbai",
  "bondi north":"north bondi","bonduku":"bondoukou",
  "bone":"annaba","bone algeria":"annaba",
  "boneiru":"bonaire","bonghwagun":"bonghwa",
  "bonin":"bonin islands","bonneville co":"bonneville",
  "bonneville idaho":"bonneville","boondheere":"bondhere",
  "boondi":"bondi","boorama":"borama",
  "boorloo":"perth","boosaaso":"bosaso",
  "bora bora french polynesia":"bora bora","borabora":"bora bora",
  "boran":"poland","border village wa":"border",
  "bordeu":"bordeaux","bordo":"bordeaux",
  "borga":"porvoo","borgarfjordur east":"borgarfjordur eystri",
  "borgnas":"pornainen","borgworm":"waremme",
  "boriken":"puerto rico","borikhamxay":"bolikhamsai",
  "borinquen":"puerto rico","borispol":"boryspil",
  "borivli":"borivali","bornu":"borno",
  "borough of brooklyn":"brooklyn","borough of queens":"queens",
  "borough of skagway":"municipality of skagway","borough of the bronx":"bronx",
  "borschagovka":"borshchahivka","borszek":"borsec",
  "bortre tolo":"taka toolo","boryeongsi":"boryeong",
  "borzhomi":"borjomi","bos":"boston",
  "boseonggun":"boseong","bosher":"bawshar",
  "bosna i hercegovina":"bosnia and herzegovina","bosna saray":"sarajevo",
  "bosnie":"bosnia","bosnien":"bosnia",
  "bostandyksky":"bostandyk","bosundhara":"bashundhara",
  "bosvenegh":"bodmin","boswick brooklyn":"bushwick",
  "boswijck":"bushwick","botahtaung":"botataung",
  "botel tobago":"lanyu","botsuana":"botswana",
  "boudha":"bouddha","bougie":"bejaia",
  "boujaad":"bejaad","boukhara":"bukhara",
  "boulder co":"boulder","boulevard bluffs":"everett",
  "boulkly":"bolkly","boumalne":"boumalne dades",
  "bouna":"annaba","bour said":"pt said",
  "bourbon capital of the world":"bardstown","bourgas":"burgas",
  "bourgogne":"burgundy","bourgogne franche comte":"burgundy franche comte",
  "bourlamaque":"val dor","bousaada":"bou saada",
  "bowling green ky":"bowling green","box elder co":"box elder",
  "boyle heights":"los angeles","bozangeles":"bozeman",
  "bozen":"bolzano","bozone montana":"bozeman montana",
  "bqb":"busselton","bqn":"aguadilla",
  "brabant septentrional":"north brabant","brabant wallon":"walloon brabant",
  "bracara augusta":"braga","brades montserrat":"brades",
  "brady street":"milwaukee","brageirac":"bergerac",
  "bragmans bluff":"bilwi","brahman baria":"brahmanbaria",
  "brampton ontario":"brampton","branciforte":"saint cruz",
  "brandon manitoba":"brandon","brandy creek":"beaconsfield",
  "brashear city louisiana":"morgan city louisiana","brasil":"brazil",
  "brasilia df":"brasilia","brasilien":"brazil",
  "brasso":"brasov","bratislavsky":"bratislava",
  "bratwurst capital of the world":"sheboygan","braunsberg":"braniewo",
  "brazaville":"brazzaville","brazza":"brac",
  "brc":"saint carlos de bariloche","bre":"bray",
  "breadhaig":"brodick","breanek":"saint agnes",
  "breck":"breckenridge","brecknockshire":"powys",
  "bredow szczecin":"drzetowo","breichinn":"brechin",
  "breizh":"brittany","brema":"bremen",
  "bremersdorp":"manzini","bremy":"bremen",
  "bresckaja":"brest","bresil":"brazil",
  "breslau":"wroclaw","breslavia":"wroclaw",
  "bressi ranch":"carlsbad","brest litovsk":"brest",
  "brest litowsk":"brest","brestskaya":"brest",
  "bretagne":"brittany","breuckelen":"brooklyn",
  "brew":"milwaukee","brezhnev":"naberezhnye chelny",
  "brickaville":"vohibinany","brickfield":"brickfields",
  "bridgetown barbados":"bridgetown","bridle trails":"bellevue",
  "brieg":"brzeg","brigantia":"braganca",
  "brisbane south":"south brisbane","brisneyland":"brisbane",
  "brissie":"brisbane","brissy":"brisbane",
  "bristol rhode":"bristol","brisvegas":"brisbane",
  "britisch kolumbien":"british columbia","british guiana":"guyana",
  "britstown":"brits","briva":"brive la gaillarde",
  "brixen":"bressanone","brizzie":"brisbane",
  "broach":"bharuch","broadie":"broadbeach",
  "broady":"broadmeadows","brodsko posavska":"brod posavina",
  "broenshoej husum":"bronshoj husum",
  "bromberg":"bydgoszcz","bronx ny":"bronx",
  "brookie":"brookvale","brooklyn ny":"brooklyn",
  "brookside":"stockton","brossard quebec":"brossard",
  "brotherly love":"philadelphia","brousse":"bursa",
  "brownes addition":"spokane","bruach chluaidh":"clydebank",
  "bruaich":"brora","brugge":"bruges",
  "brujas":"bruges","bruneck":"brunico",
  "brunn":"brno","brunswick":"braunschweig",
  "brura":"brora","brusa":"bursa",
  "bruselas":"brussels","brussel":"brussels",
  "brux":"most","bruxelas":"brussels",
  "bruxelles":"brussels","brw":"utqiagvik",
  "bryanskaya":"bryansk","bryce canyon np":"bryce canyon national park",
  "bryste":"bristol","bs as":"buenos aires",
  "bsb":"bandar seri begawan","bsj":"bairnsdale",
  "btm":"butte","btr":"baton rouge",
  "btv":"burlington","bu izakarn":"bouizakarne",
  "buah batu":"buahbatu","buangun":"buan",
  "buar":"bouar","bubentsch":"bubenec",
  "bucaramanga colombia":"bucaramanga","bucarest":"bucharest",
  "bucareste":"bucharest","bucheonsi":"bucheon",
  "buckeye":"ohio","bucks":"buckinghamshire",
  "bucuresti":"bucharest","budapeste":"budapest",
  "budapeszt":"budapest","budejju":"bodo",
  "budejovice":"budweis","budysin":"bautzen",
  "buenos aires argentina":"buenos aires","buf":"buffalo",
  "buffalo ny":"buffalo","buggy capital of the world":"church pt",
  "buguni":"bougouni","buie":"buje",
  "buitenzorg":"bogor","bujdur":"boujdour",
  "bukamal":"abu kamal","bukarest":"bucharest",
  "bukareszt":"bucharest","bukayriyah":"al bukayriyah",
  "bukhan":"north korea","bukhoro":"bukhara",
  "bukitmerah":"bukit merah","bukitpanjang":"bukit panjang",
  "bukowina":"bucovina","bukurest":"bucharest",
  "bulakan":"bulacan","bulaq":"boulaq",
  "bulaq al dakrur":"boulaq el dakrour","buldhana":"buldana",
  "bulgarie":"bulgaria","bulgarien":"bulgaria",
  "bulgarije":"bulgaria","bulisiben":"brisbane",
  "bull city north carolina":"durham north carolina","bullina":"ballina",
  "bullinah":"ballina","bulsar":"valsad",
  "bumaln dads":"boumalne dades","bumardas":"boumerdes",
  "bumehen":"boumehen","bumthang":"jakar",
  "bun an phobail":"moville","bun cranncha":"buncrana",
  "bun dobhrain":"bundoran","bundanggu":"bundang",
  "bundo":"bundeena","bundy":"bundaberg",
  "bungambrawatha":"albury","bungle bungles":"purnululu",
  "bungo":"oita","bungumba":"mud island",
  "bunibonibee":"oxford house","bunifaziu":"bonifacio",
  "bunkyoh":"bunkyo","bunkyoo":"bunkyo",
  "bunkyou":"bunkyo","bunno":"bunbury",
  "bunsan":"wenshan","bunzlau":"boleslawiec",
  "buonmethuot":"buon ma thuot","bupyeonggu":"bupyeong",
  "buqayq":"abqaiq","bur fuad":"pt fuad",
  "bur safaga":"safaga","bur said":"pt said",
  "bur sudan":"pt sudan","buraidah":"buraydah",
  "burao":"burco","burdeos":"bordeaux",
  "burdwan":"bardhaman","bureeram":"buriram",
  "burg al arab":"borg el arab","buri ram":"buriram",
  "burisuben":"brisbane","burj al arab":"borg el arab",
  "burkina":"burkina faso","burleigh co":"burleigh",
  "burleigh north dakota":"burleigh","burlington ontario":"burlington",
  "burlington vt":"burlington","burma":"myanmar",
  "burnaby bc":"burnaby","burque":"albuquerque",
  "burque new mexico":"albuquerque new mexico","burramatta":"parramatta",
  "burrungkuy":"nourlangie","buryatiya":"buryatia",
  "busanjingu":"busanjin","busansi":"busan",
  "bush capital":"canberra","bushbuck ridge":"bushbuckridge",
  "bushire":"bushehr","busso":"busselton",
  "butan":"bhutan","butare":"huye",
  "butawal":"butwal","butchertown":"louisville",
  "buthabuthe":"butha buthe","buton north":"north buton",
  "buton south":"south buton",
  "buulo burte":"bulo burto","buxoro":"bukhara",
  "buyeogun":"buyeo","buz":"bushehr",
  "buzmein":"buzmeyin","bvc":"sal rei",
  "bvi":"british virgin islands","bwa":"siddharthanagar",
  "bwake":"bouake","bwanaba":"ocean island",
  "bwcle":"buckley","bwg":"bowling green",
  "bwgcolman":"great palm","bwi":"baltimore",
  "bwt":"burnie","bwu":"bankstown",
  "bxg":"bendigo","bxu":"butuan",
  "byoritsu":"miaoli","bytown":"ottawa",
  "byumba":"gicumbi","bywater":"new orleans",
  "byzantium":"istanbul","bze":"belize",
  "bzl":"barishal","bzn":"bozeman",
  "bzv":"brazzaville","caba":"buenos aires",
  "cabbage tree hill":"beaconsfield","cabimas venezuela":"cabimas",
  "cabo saint lucas baja california south":"cabo saint lucas","cabo verde":"cape verde",
  "caboloan":"pangasinan","cabrach":"cabra",
  "cabul":"kabul","cachemira":"kashmir",
  "cadale":"adale","cadice":"cadiz",
  "caerdydd":"cardiff","caeredin":"edinburgh",
  "caerfaddon":"bath","caerffili":"caerphilly",
  "caerfyrddin":"carmarthen","caergaint":"canterbury",
  "caergrawnt":"cambridge","caergybi":"holyhead",
  "caerloyw":"gloucester","caernarfonshire":"gwynedd",
  "caerwrangon":"worcester","caerwynt":"winchester",
  "caerwysg":"exeter","cagayan de misamis":"cagayan de oro",
  "caguas puerto rico":"caguas","cahawba":"bibb",
  "cahcesuolu":"vadso","cai":"cairo",
  "caiena":"cayenne","caiguna wa":"caiguna",
  "caiman":"cayman islands","caire":"cairo",
  "cairteal dubh":"kirkcaldy","caiseal":"cashel",
  "caiseal an bharraigh":"castlebar","caislean an bharraigh":"castlebar",
  "caislean nua thiar":"newcastle west","caislean riabhach":"castlereagh",
  "caja seca venezuela":"caja seca","cajamarca peru":"cajamarca",
  "cajeme":"ciudad obregon","cajun music capital":"mamou",
  "cak":"akron","cakvurnaq":"chefornak",
  "caladh na creige":"stonehaven","calama chile":"calama",
  "calasraid":"callander","calavi":"abomey calavi",
  "calcasieu louisiana":"calcasieu","calcuta":"kolkata",
  "calcutta":"kolkata","caleta olivia saint cruz":"caleta olivia",
  "calgary alberta":"calgary","calheta de saint miguel cape verde":"calheta de saint miguel",
  "calhetas azores":"calhetas","cali colombia":"cali",
  "cali sabiix":"ali sabieh","calicut":"kozhikode",
  "california heights":"long beach","california park":"chico",
  "californie":"california","calivo":"kalibo",
  "calp":"calpe","camaguey cuba":"camaguey",
  "camas lang":"cambuslang","camau":"ca mau",
  "cambodge":"cambodia","camboya":"cambodia",
  "cambridge bay nunavut":"cambridge bay","cambridge ontario":"cambridge",
  "camchin":"lytton","cameroun":"cameroon",
  "camerun":"cameroon","camilo ponce enriquez ecuador":"camilo ponce enriquez",
  "camosun":"victoria","camp bowie":"fort worth",
  "camp stockton":"fort stockton","campbellpur":"attock",
  "campbellton new brunswick":"campbellton","campeche mexico":"campeche",
  "campha":"cam pha","campina grande pb":"campina grande",
  "campinas sp":"campinas","campo grande ms":"campo grande",
  "canaipa":"russell island","canarias":"canary islands",
  "canaryville":"chicago","canas":"cannes",
  "cancun quintana roo":"cancun","candahar":"kandahar",
  "candalaria":"salem","candia":"heraklion",
  "canea":"chania","cangas d onis":"cangas de onis",
  "cannanore":"kannur","cannery row":"monterey",
  "cannon hill":"spokane","cannonsburgh":"murfreesboro",
  "canoas rs":"canoas","canoncito":"to hajiilee",
  "cantabrigia massachusetts":"cambridge massachusetts","cantao":"guangzhou",
  "cantho":"can tho","canton":"guangzhou",
  "cantonment dhaka":"dhaka cantonment","cantonment lahore":"lahore cantonment",
  "cantonment multan":"multan cantonment","cantonment peshawar":"peshawar cantonment",
  "cantonment quetta":"quetta cantonment","cantonment rawalpindi":"rawalpindi cantonment",
  "cantonment sialkot":"sialkot cantonment","canyon country":"saint clarita",
  "canyon crest":"riverside","canyonlands np":"canyonlands national park",
  "caobang":"cao bang","caol acain":"kyleakin",
  "caors":"cahors","cap breton":"cape breton",
  "cap francais":"cap haitien","cap haitien haiti":"cap haitien",
  "cap hill denver":"capitol hill denver","cap hill seattle":"capitol hill seattle",
  "cap hill slc":"capitol hill salt lake","cap juby":"tarfaya",
  "cap vert":"cape verde","capao da canoa rs":"capao da canoa",
  "cape arago":"coos bay","cape comorin":"kanyakumari",
  "cape dorset":"kinngait","cape dorset nunavut":"kinngait",
  "cape town":"cape","cape verd":"cape verde",
  "capelas azores":"capelas","capilla nueva de las viboras":"mercedes",
  "capistrano":"saint juan capistrano","capital ecologica":"curitiba",
  "capital federal argentina":"buenos aires","capitol reef np":"capitol reef national park",
  "capodistria":"koper","caporetto":"kobarid",
  "caprivi":"zambezi","capsa":"gafsa",
  "captain cook hawaii":"captain cook","caracas venezuela":"caracas",
  "carachi":"karachi","caranavi bolivia":"caranavi",
  "carcassona":"carcassonne","cardie":"cardrona",
  "cardiganshire":"ceredigion","cargados carajos":"saint brandon",
  "carlowitz":"karlowice","carlsbad caverns np":"carlsbad caverns national park",
  "carmel":"carmel by the sea","carmel by sea":"carmel by the sea",
  "carmen parana paraguay":"carmen south parana","carnarvon":"caernarfon",
  "carolina puerto rico":"carolina","carolina south north":"north carolina",
  "carolina south south":"south carolina","carraig fhearghais":"carrickfergus",
  "carraig na siuire":"carrick on suir","carraig ui leighin":"carrigaline",
  "carrann":"lochcarron","cartagena colombia":"cartagena",
  "cartagena de indias":"cartagena","cartago costa rica":"cartago",
  "carter park":"vancouver","carthago":"carthage",
  "cartum":"khartoum","caruaru pe":"caruaru",
  "cas gwent":"chepstow","casabranca":"casablanca",
  "cascade fairwood":"renton","cascade park":"vancouver",
  "cascade view":"everett","cascavel pr":"cascavel",
  "cashville":"nashville","casnewydd":"newport",
  "caspar":"casper","cassel":"kassel",
  "casteddu":"cagliari","castell nedd":"neath",
  "castello":"castellon de la plana","castello de la plana":"castellon de la plana",
  "castiglione d aosta":"chatillon","castilla la mancha":"castile la mancha",
  "castilla y leon":"castile and leon","castillejos":"fnideq",
  "castle bruce dominica":"castle bruce","castlecrag":"castle crag",
  "castras":"castres","castries saint lucia":"castries",
  "castrogiovanni":"enna","castrugiuvanni":"enna",
  "cataguases mg":"cataguases","cataibh":"sutherland",
  "catalina":"saint catalina","cataluna":"catalonia",
  "catalunya":"catalonia","catar":"qatar",
  "cataraqui":"kingston","catemu chile":"catemu",
  "catfish capital of the world":"belzoni","cathair luaith":"carluke",
  "cathair na mart":"westport","cathair saidhbhin":"cahersiveen",
  "cathedral park":"portland","catmandu":"kathmandu",
  "cattaro":"kotor","caucaia ce":"caucaia",
  "caughlin ranch":"reno","causewaybay":"causeway bay",
  "cavanbah":"byron bay","cavuneq":"chevak",
  "cawnpore":"kanpur","caye caulker belize":"caye caulker",
  "cayenne french guiana":"cayenne","cayo hueso":"key west",
  "cbb":"cochabamba","cbk":"colby",
  "cbr":"canberra","cbus":"columbus",
  "cbus ohio":"columbus ohio","cck":"cocos keeling",
  "ccp":"concepcion","ccr":"concord",
  "ccs":"caracas","ccu":"kolkata",
  "cda":"coeur dalene","cdb":"cold bay",
  "cdc":"cedar","cdmx":"mexico city",
  "cdo":"cagayan de oro","cdr":"chadron",
  "cdv":"cordova","ceann fhail":"boness",
  "ceann loch chille chiarain":"campbeltown","ceann loch gilb":"lochgilphead",
  "ceannanus":"kells","ceatharlach":"carlow",
  "ceb":"cebu","cebel":"dzhebel",
  "cechia":"czech","cechy":"bohemia",
  "ced":"ceduna","cedar riverside":"minneapolis",
  "ceerigaabo":"erigavo","cees":"thies",
  "ceilan":"sri lanka","ceilao":"sri lanka",
  "celebes":"sulawesi","celilabad":"jalilabad",
  "celovec":"klagenfurt","centennial":"colorado",
  "centennial hills":"las vegas","centrafrique":"central african",
  "central copenhagen":"indre by","central du quebec":"central quebec",
  "central eastside":"portland","central habana":"central havana",
  "central houghton":"kirkland","central of the universe":"wallace",
  "central pohjanmaa":"central ostrobothnia","central tallinn":"kesklinn",
  "central west end":"saint louis","cephalonia":"kefalonia",
  "ceram":"seram","cercina":"kerkennah",
  "cerdanyola south valles":"sardanyola","cernauti":"chernivtsi",
  "cerro de pasco peru":"cerro de pasco","cervinia":"breuil cervinia",
  "cervioni":"cervione","ceske budejovice":"budweis",
  "ceske slezsko":"czech silesia","cesko":"czech",
  "cetobriga":"setubal","ceylon":"sri lanka",
  "cez":"cortez","cfs":"coffs harbour",
  "cg road":"chimanbhai patel road","cgh":"saint paulo",
  "cgo":"zhengzhou","cgp":"chattogram",
  "cgq":"changchun","cgy":"cagayan de oro",
  "cha":"chattanooga","chabarowsk":"khabarovsk",
  "chaddy":"chadstone","chadyr lunga":"ceadir lunga",
  "chaesong":"jaesong","chagalchi":"jagalchi",
  "chaghcharan":"firuzkoh","chaguanas trinidad":"chaguanas",
  "chaharmahal va bakhtiari":"chaharmahal and bakhtiari","chaikovsky":"chaykovsky",
  "chaiyapoom":"chaiyaphum","chaktomuk":"phnom penh",
  "chalan pagu":"chalan pago","chalantun":"zhalantun",
  "chalcedon":"kadikoy","chalchicomula de sesma":"ciudad serdan",
  "chalcis":"chalkida","chalco de diaz covarrubias":"chalco",
  "chalkis":"chalkida","chambana illinois":"champaign urbana illinois",
  "chamberlins":"ponui","chamdo":"qamdo",
  "champassak":"champasak","champoeg":"marion",
  "chamsil":"jamsil","chanayetharzan":"chanayethazan",
  "chandgao":"chandgaon","chang hua":"changhua",
  "changchi":"changji","changchiachieh":"zhangjiajie",
  "changchih":"changzhi","changchiu":"zhangqiu",
  "changchow":"changzhou","changdu":"qamdo",
  "changgi":"janggi","changhanpyong":"janghanpyeong",
  "changhung":"jangheung","changhunggun":"jangheung",
  "changhwa":"changhua","changjhih":"changzhi",
  "changjon":"jangjeon","changnam":"jangnam",
  "changnim":"jangnim","changnyeonggun":"changnyeong",
  "changnyong":"changnyeong","changnyonggun":"changnyeong",
  "changpin":"changbin","changsong":"jangseong",
  "changsonggun":"jangseong","changsu":"jangsu",
  "changsugun":"jangsu","changsungpo":"jangseungpo",
  "changteh":"changde","changwonsi":"changwon",
  "changyeh":"zhangye","chantaburi":"chanthaburi",
  "chanthabouly":"chanthabuly","chaochou":"chaozhou",
  "chaochow":"chaozhou","chaojhou":"chaozhou",
  "chaotung":"zhaotong","chaouen":"chefchaouen",
  "chapai nawabganj":"chapainawabganj","chapayevsk":"chapaevsk",
  "chapeco sc":"chapeco","chapmantown":"chico",
  "charata chaco":"charata","charcas":"sucre",
  "chardzhou":"turkmenabat","charjew":"turkmenabat",
  "charjou":"turkmenabat","charles galapagos":"floreana",
  "charleston wv":"charleston","charlestown nevis":"charlestown",
  "charlestown saint kitts":"charlestown","charley west":"charleston",
  "charlotte amalia":"charlotte amalie","charlotte nc":"charlotte",
  "charlottetown pei":"charlottetown","charm city maryland":"baltimore maryland",
  "charny":"charnwood","chartoum":"khartoum",
  "chartum":"khartoum","chateauguay quebec":"chateauguay",
  "chatgaon":"chattogram","chatham galapagos":"saint cristobal",
  "chatham inseln":"chatham","chatos":"serdarli",
  "chatswood west":"west chatswood","chattagram":"chattogram",
  "chattala":"chattogram","chattisgarh":"chhattisgarh",
  "chatty":"chatswood","chaudoc":"chau doc",
  "chaurakawin":"osorno","chavakacheri":"chavakachcheri",
  "chaves co":"chaves","chayang":"jayang",
  "chbar ampou":"chbar ampov","chc":"christchurch",
  "chch":"christchurch","che cheng":"checheng",
  "chebucto":"halifax","checagou":"chicago",
  "chechenskaya":"chechnya","chechon":"jecheon",
  "chechonsi":"jecheon","chefoo":"yantai",
  "cheju":"jeju","cheju do":"jeju",
  "chejudo":"jeju","chekiang":"zhejiang",
  "chekwelp":"gibsons","cheleken":"hazar",
  "cheliabinsk":"chelyabinsk","chelyabinskaya":"chelyabinsk",
  "chembe":"cape maclear","chemeketa":"salem",
  "chemulpo":"incheon","chenchow":"chenzhou",
  "chengchow":"zhengzhou","chengkung":"chenggong",
  "chengpei":"chengbei","chengteh":"chengde",
  "chengtu":"chengdu","chengtung":"chengdong",
  "cheoingu":"cheoin","cheonansi":"cheonan",
  "cheongdogun":"cheongdo","cheongjusi":"cheongju",
  "cheongsando":"cheongsan","cheongsonggun":"cheongsong",
  "cheongwongu":"cheongwon","cheongyanggun":"cheongyang",
  "cheorwongun":"cheorwon","chequia":"czech",
  "cheren":"keren","cheribon":"cirebon",
  "cherkaska":"cherkasy","cherkassy":"cherkasy",
  "chernigov":"chernihiv","chernihivska":"chernihiv",
  "chernivetska":"chernivtsi","chernovtsy":"chernivtsi",
  "cherokee triangle":"louisville","cherrapunji":"sohra",
  "cherry blossom capital":"macon","cherry street":"tulsa",
  "cherry tree opening":"pawleena","cherso":"cres",
  "chervonohrad":"sheptytskyi","chetumal quintana roo":"chetumal",
  "cheungchau":"cheung chau","cheungshawan":"cheung sha wan",
  "chevychase":"chevy chase","chhatrapati sambhajinagar":"aurangabad",
  "chhiuna":"shulin","chi":"chicago",
  "chi chin":"qijin","chi kan":"chihkan",
  "chi ku":"qigu","chi lung":"keelung",
  "chi mei":"qimei","chi shan":"qishan",
  "chi tu":"qidu","chia hsien":"jiaxian",
  "chia i":"chiayi","chia li":"jiali",
  "chiahsien":"jiaxian","chiai":"chiayi",
  "chiali":"jiali","chian":"jian",
  "chiang chun":"jiangjun","chiang tung":"kengtung",
  "chiangchun":"jiangjun","chianghan":"jianghan",
  "chiangmai":"chiang mai","chiangrai":"chiang rai",
  "chiao tou":"qiaotou","chiaohsi":"jiaoxi",
  "chiaotou":"qiaotou","chiaotso":"jiaozuo",
  "chiatung":"jiadong","chiayukuan":"jiayuguan",
  "chibanga":"tchibanga","chicago loop":"loop chicago",
  "chicagou":"chicago","chicagoua":"chicago illinois",
  "chicaquicha":"zipaquira","chichi":"jiji",
  "chichicastenango":"saint tomas chichicastenango","chichin":"qijin",
  "chiclayo peru":"chiclayo","chief garry park":"spokane",
  "chiehting":"qieding","chien chen":"qianzhen",
  "chien chin":"qianjin","chienchen":"qianzhen",
  "chienchin":"qianjin","chieng mai":"chiang mai",
  "chiengmai":"chiang mai","chiengrai":"chiang rai",
  "chienshih":"jianshi","chientang":"qiantang",
  "chientsaoping":"jiancaoping","chienyeh":"jianye",
  "chih kan":"chihkan","chihfeng":"chifeng",
  "chihshang":"chishang","chihsingtan":"qixingtan",
  "chihuahua mexico":"chihuahua","chikan":"chihkan",
  "chiku":"qigu","chilanzar":"chilonzor",
  "chilgokgun":"chilgok","chilliwack bc":"chilliwack",
  "chilonzorsky":"chilonzor","chilpancingo de los bravo":"chilpancingo",
  "chilpancingo guerrero":"chilpancingo","chilung":"keelung",
  "chimalhuacan mexico":"chimalhuacan","chimbote peru":"chimbote",
  "chimei":"jimei","chimkent":"shymkent",
  "chimkhe":"shenkeng","chimneyville":"jackson",
  "chimo":"jimo","chin cheng":"jincheng",
  "chin hu":"jinhu","chin men":"kinmen",
  "chin ning":"jinning","chin sha":"jinsha",
  "chin shan":"jinshan","chinabajul":"huehuetenango",
  "chinampo":"nampo","chinan":"jinan",
  "chinandega nicaragua":"chinandega","chinatown id seattle":"chinatown international district seattle",
  "chinatown yokohama":"yokohama chinatown","chinautla guatemala":"chinautla",
  "chincha alta peru":"chincha alta","chincheng":"jincheng",
  "chinchew":"quanzhou","chinchiang":"jinjiang",
  "chinchon":"jincheon","chinchongun":"jincheon",
  "chinchow":"jinzhou","chindo":"jindo",
  "chindogun":"jindo","chine":"china",
  "chinfeng":"jinfeng","ching shui":"qingshui",
  "chingchen":"qingzhen","chingeltey":"chingeltei",
  "chinghai":"qinghai","chinghsiu":"qingxiu",
  "chinghung":"jinghong","chingleput":"chengalpattu",
  "chingpu":"qingpu","chingshan":"qingshan",
  "chingshui":"qingshui","chingtechen":"jingdezhen",
  "chinhae":"jinhae","chinhaegu":"jinhae",
  "chinhu":"jinhu","chinhua":"jinhua",
  "chinhuangtao":"qinhuangdao","chinhwangtao":"qinhuangdao",
  "chinik":"golovin","chinili":"chinle",
  "chinju":"jinju","chinjusi":"jinju",
  "chinkiang":"zhenjiang","chinmen":"kinmen",
  "chinnampo":"nampo","chinnan":"jinnan",
  "chinning":"jinning","chinsha":"jinsha",
  "chinshan":"jinshan","chinyuan":"jinyuan",
  "chiohmui":"shimen","chiong hua":"changhua",
  "chionghua":"changhua","chipre":"cyprus",
  "chipubetsu":"chippubetsu","chipyong":"jipyeong",
  "chirakchi":"chiroqchi","chirchik":"chirchiq",
  "chirisan":"jirisan","chishan":"qishan",
  "chishima":"kuril","chisimaio":"kismayo",
  "chisimayu":"kismayo","chitown":"chicago",
  "chitre panama":"chitre","chittagong":"chattogram",
  "chitu":"qidu","chiu fen":"jiufen",
  "chiuchuan":"jiuquan","chiufen":"jiufen",
  "chiuju":"jiuru","chiunglin":"qionglin",
  "chiungshan":"qiongshan","chkalov":"orenburg",
  "chlorakas":"chloraka","cho":"charlottesville",
  "choachukang":"choa chu kang","chochon":"jocheon",
  "chohfu":"chofu","chohshi":"choshi",
  "chohsi":"zhuoxi","chohu":"chofu",
  "choihung":"choi hung","choin":"cheoin",
  "choingu":"cheoin","choksong":"jeokseong",
  "cholan":"zhuolan","cholburi":"chon buri",
  "chollabuk":"jeollabuk","chollabukdo":"jeollabuk",
  "chollanam":"jeollanam","chollanamdo":"jeollanam",
  "cholo":"thyolo","cholollan":"saint pedro cholula",
  "choloma honduras":"choloma","cholon":"cho lon",
  "cholponata":"cholpon ata","cholula puebla":"saint pedro cholula",
  "choluteca honduras":"choluteca","chomchon":"jeomchon",
  "chomdong":"jeomdong","chomolungma":"mount everest",
  "chonan":"cheonan","chonansi":"cheonan",
  "chonburi":"chon buri","chongbuk":"cheongbuk",
  "chongdam":"cheongdam","chongdo":"cheongdo",
  "chongdogun":"cheongdo","chongfa":"changhua",
  "chonggwan":"jeonggwan","chongju":"cheongju",
  "chongjusi":"cheongju","chongna":"cheongna",
  "chongno":"jongno","chongnogu":"jongno",
  "chongnyong":"cheongnyong","chongok":"jeongok",
  "chongpyong":"cheongpyeong","chongsan":"cheongsan",
  "chongsando":"cheongsan","chongson":"jeongseon",
  "chongsong":"cheongsong","chongsonggun":"cheongsong",
  "chongsongun":"jeongseon","chongun":"cheongun",
  "chongup":"jeongeup","chongupsi":"jeongeup",
  "chongwon":"cheongwon","chongwongu":"cheongwon",
  "chongyang":"cheongyang","chongyanggun":"cheongyang",
  "chonho":"cheonho","chonju":"jeonju",
  "chonjusi":"jeonju","chonnong":"jeonnong",
  "choofu":"chofu","choorechillum":"mount bartle frere",
  "chooshi":"choshi","chora sfakion":"sfakia",
  "chorwon":"cheorwon","chorwongun":"cheorwon",
  "chos malal neuquen":"chos malal","chosebus":"cottbus",
  "chosebuz":"cottbus","chosi":"choshi",
  "chosica peru":"chosica","choson":"north korea",
  "choufu":"chofu","choukou":"zhoukou",
  "choumen":"shumen","choushi":"choshi",
  "chowkit":"chow kit","chozebuz":"cottbus",
  "christiania":"oslo","christiansburgh":"christiansburg",
  "christianshaab":"qasigiannguit","christianshab":"qasigiannguit",
  "christianssand":"kristiansand","christinenstadt":"krisztinavaros",
  "christopolis":"monrovia","chrouy changvar":"chroy changvar",
  "chs":"charleston","cht":"chatham",
  "chu kuang":"juguang","chuangwei":"zhuangwei",
  "chuchi":"zhuqi","chucktown":"charleston",
  "chuguchak":"tacheng","chuhai":"zhuhai",
  "chui":"chuy","chujado":"chuja",
  "chuk shon":"tucson","chukarica":"cukarica",
  "chuksan":"juksan","chukson":"tucson",
  "chukuang":"juguang","chumporn":"chumphon",
  "chunan":"zhunan","chuncheonsi":"chuncheon",
  "chunchon":"chuncheon","chunchonsi":"chuncheon",
  "chung cheng":"zhongzheng","chung ho":"zhonghe",
  "chung hsi":"zhongxi","chung li":"zhongli",
  "chung shan":"zhongshan","chungbuk":"chungcheongbuk",
  "chungbukdo":"chungcheongbuk","chungcheng":"zhongzheng",
  "chungcheongbuk do":"chungcheongbuk","chungcheongbukdo":"chungcheongbuk",
  "chungcheongnam do":"chungcheongnam","chungcheongnamdo":"chungcheongnam",
  "chungchongbuk":"chungcheongbuk","chungchongbukdo":"chungcheongbuk",
  "chungchongnam":"chungcheongnam","chungchongnamdo":"chungcheongnam",
  "chungchou":"chongzhou","chungdong":"jungdong",
  "chungho":"zhonghe","chunghsi":"zhongxi",
  "chunghwa":"junghwa","chungjusi":"chungju",
  "chungking":"chongqing","chungli":"zhongli",
  "chungliak":"zhongli","chungliao":"zhongliao",
  "chungmu":"tongyeong","chungmun":"jungmun",
  "chungnam":"chungcheongnam","chungnamdo":"chungcheongnam",
  "chungnang":"jungnang","chungnanggu":"jungnang",
  "chungpu":"zhongpu","chungpyong":"jeungpyeong",
  "chungpyonggun":"jeungpyeong","chungshan":"zhongshan",
  "chungtien":"shangri la","chungwon":"jungwon",
  "chungwongu":"jungwon","chunjih":"chunri",
  "chunrih":"chunri","chuolan":"zhuolan",
  "chupei":"zhubei","chuquiago":"la paz",
  "chuquisaca":"sucre","churye":"jurye",
  "chusan":"zhoushan","chuseihokudo":"chungcheongbuk",
  "chuseinando":"chungcheongnam","chushan":"zhushan",
  "chutang":"zhutang","chutien":"zhutian",
  "chutung":"zhudong","chuubu":"chubu",
  "chuugoku":"chugoku","chuvashiya":"chuvashia",
  "chwachon":"jwagcheon","chwadong":"jwadong",
  "chx":"changuinola","chypre":"cyprus",
  "chyuhoi":"zhuhai","cianjhen":"qianzhen",
  "cianjin":"qianjin","ciaotou":"qiaotou",
  "ciarrai":"kerry","cid":"cedar rapids",
  "cidade da bahia":"salvador","cidade da praia":"praia",
  "cidade das acacias":"joao pessoa","cidade das mangueiras":"belem",
  "cidade do cabo":"cape","cidade do maio":"vila do maio",
  "cidade do natal":"natal","cidade dos reis magos":"natal",
  "cidade maravilhosa":"rio de janeiro","cidade morena":"campo grande",
  "cidna":"cedar isles dean","cidu":"qidu",
  "cienfuegos cuba":"cienfuegos","cifalu":"cefalu",
  "cigu":"qigu","cihtong":"citong",
  "ciingik":"golovin","cijin":"qijin",
  "cil y coed":"caldicot","cill airne":"killarney",
  "cill chainnigh":"kilkenny","cill dara":"kildare",
  "cill droichid":"celbridge","cill mhaighneann":"kilmainham",
  "cill mhantain":"wicklow","cill mhearnaig":"kilmarnock",
  "cill rimhinn":"saint andrews","cille bhrighde an ear":"east kilbride",
  "cille mhearnaig":"kilmarnock","cilli":"celje",
  "cillium":"kasserine","cimauca":"kitimat",
  "cimei":"qimei","cincinnati oh":"cincinnati",
  "cincy":"cincinnati","cincy ohio":"cincinnati ohio",
  "cingshuei":"qingshui","cionn tsaile":"kinsale",
  "cipolletti rio negro":"cipolletti","cipro":"cyprus",
  "cipru":"cyprus","circle":"indianapolis",
  "circus city usa":"hugo","cirenaica":"cyrenaica",
  "ciribeas":"kiribati","cirque de cilaos":"cilaos",
  "cirque de mafate":"mafate","cirta":"constantine",
  "cis":"kanton","cishan":"qishan",
  "cisingtan":"qixingtan","cisjordanie":"west bank",
  "cisplatina":"uruguay","citta beland":"zejtun",
  "citta cospicua":"bormla","citta ferdinand":"siggiewi",
  "citta invicta":"senglea","citta notabile":"mdina",
  "citta pinto":"qormi","citta south capo":"cape",
  "citta south vaticano":"vatican","citta vittoriosa":"birgu",
  "cittanova istria":"novigrad","city beautiful":"orlando",
  "city different":"saint fe","city heights":"saint diego",
  "ciudad autonoma de buenos aires":"buenos aires","ciudad bonita":"bucaramanga",
  "ciudad de guatemala":"guatemala","ciudad de la paz de ayacucho":"la paz",
  "ciudad de las columnas":"havana","ciudad de las diagonales":"la plata",
  "ciudad de las lomas":"saint german","ciudad de los angeles":"los angeles",
  "ciudad de los anillos":"saint cruz de la sierra","ciudad de los crepusculos":"barquisimeto",
  "ciudad de los proceres":"cabo rojo","ciudad de los reyes":"lima",
  "ciudad de mexico":"mexico city","ciudad de panama":"panama",
  "ciudad de saint felipe y santiago de montevideo":"montevideo","ciudad de santiago de los caballeros":"antigua guatemala",
  "ciudad de todos los saint de la nueva rioja":"la rioja","ciudad guayana venezuela":"ciudad guayana",
  "ciudad juarez chihuahua":"ciudad juarez","ciudad neza":"nezahualcoyotl",
  "ciudad nezahualcoyotl":"nezahualcoyotl","ciudad obregon sonora":"ciudad obregon",
  "ciudad primada":"baracoa","ciudad quesada costa rica":"ciudad quesada",
  "ciudad senorial":"ponce","ciudad south cabo":"cape",
  "ciudad south cafe":"yauco","ciudad south carmen campeche":"ciudad south carmen",
  "ciudad south east paraguay":"ciudad south east","ciudad south fin south mundo":"ushuaia",
  "ciudad trujillo":"saint domingo","ciudad vieja barcelona":"ciutat vella",
  "ciudadela":"ciutadella","ciudadela menorca":"ciutadella",
  "cix":"chiclayo","cjj":"cheongju",
  "cjs":"ciudad juarez","cju":"jeju",
  "ckb":"clarksburg","ckg":"chongqing",
  "ckv":"clarksville","cky":"conakry",
  "clackamas oregon":"clackamas","clairemont":"saint diego",
  "clare":"clare valley","clarksvegas":"clarksville",
  "clarmont":"clermont ferrand","claverack landing":"hudson ny",
  "clay creek":"ashland","cle":"cleveland",
  "clear water":"clearwater","clearwaterbay":"clear water bay",
  "cleaveland":"cleveland","cleveland oh":"cleveland",
  "cliff cannon":"spokane","clinton district manhattan":"hells kitchen",
  "clipperton france":"clipperton","cll":"college station",
  "clochar":"clogher","clorinda formosa":"clorinda",
  "clos salembier":"el madania","clq":"colima",
  "clt":"charlotte","cluain meala":"clonmel",
  "cluainin":"manorhamilton","cluan dolcain":"clondalkin",
  "clupea":"kelibia","cma":"cunnamulla",
  "cme":"ciudad south carmen","cmh":"columbus",
  "cmi":"champaign","cmj":"qimei",
  "cmn":"casablanca","cmx":"hancock",
  "cnc":"coconut","cnj":"cloncurry",
  "cnm":"carlsbad","cnmi":"northern mariana",
  "cns":"cairns","cnx":"chiang mai",
  "cny":"central new york","coacalco de berriozabal":"coacalco",
  "coahuila de zaragoza":"coahuila","coaquannock":"philadelphia",
  "coatzacoalcos veracruz":"coatzacoalcos","coban guatemala":"coban",
  "coblence":"koblenz","cocanada":"kakinada",
  "cochabamba bolivia":"cochabamba","cochin":"kochi",
  "cochise arizona":"cochise","cochise co":"cochise",
  "cocklebiddy wa":"cocklebiddy","cocoanut grove":"coconut grove",
  "coconino arizona":"coconino","coconino co":"coconino",
  "cod":"cody",
  "coe":"coeur dalene","coed duon":"blackwood",
  "coffey park":"saint rosa","coffs":"coffs harbour",
  "coihaique":"coyhaique","coille an easbaig":"bishopbriggs",
  "coira":"chur","coire":"chur",
  "coit drochaid":"coatbridge","coker butte":"medford",
  "colima mexico":"colima","colina chile":"colina",
  "collectivite de saint martin":"saint martin","college terrace":"palo alto",
  "colo springs":"colorado springs","colomb bechar":"bechar",
  "colombie":"colombia","colombie britannique":"british columbia",
  "colon panama":"colon","colonia do sacramento":"colonia south sacramento",
  "colonia sacramento uruguay":"colonia south sacramento","colorado river reservation az":"colorado river indian",
  "colpetty":"kollupitiya","columbia britanica":"british columbia",
  "columbus oh":"columbus","colusi":"colusa",
  "colvile":"nanaimo","comar nan allt":"cumbernauld",
  "comayagua honduras":"comayagua","comayaguela":"tegucigalpa",
  "comeau bay":"baie comeau","comilla":"cumilla",
  "commencement":"tacoma","commonwealth of puerto rico":"puerto rico",
  "communication hill":"saint jose","comoras":"comoros",
  "comores":"comoros","comunidad valenciana":"valencian community",
  "comunitat valenciana":"valencian community","conacri":"conakry",
  "conce":"concepcion","concepcion chile":"concepcion",
  "concepcion tucuman":"concepcion","concord nh":"concord",
  "concordia entre rios":"concordia","condado de bexar":"bexar",
  "condado de dallas":"dallas","condado de dupage":"dupage",
  "condado de harris":"harris","condado de los angeles":"los angeles",
  "condado de maricopa":"maricopa","condado de saint diego":"saint diego",
  "condado de tarrant":"tarrant","condado de travis":"travis",
  "condao":"con dao","confluencia":"neuquen",
  "congo brazzaville":"congo","congo kinshasa":"democratic republic of the congo",
  "congonhas do campo":"congonhas","conhac":"cognac",
  "conjeevaram":"kanchipuram","constable pt":"nerlerit inaat",
  "constance":"konstanz","constantina":"constantine",
  "constantinople":"istanbul","constanza":"constanta",
  "contagem mg":"contagem","coochie":"coochiemudlo",
  "cookville":"adventure bay","cool springs":"franklin",
  "cooly":"coolangatta","coomassie":"kumasi",
  "coonanglebah":"dunk","cooper young":"memphis",
  "coorg":"kodagu","coos head":"coos bay",
  "copan ruinas honduras":"copan ruinas","copenaghen":"copenhagen",
  "copenhaga":"copenhagen","copenhague":"copenhagen",
  "copiapo chile":"copiapo","copper alley bay":"lymington",
  "coppermine":"kugluktuk","coquilhatville":"mbandaka",
  "coquitlam bc":"coquitlam","coquun":"hunter river",
  "coral queen":"starbuck","corcaigh":"cork",
  "cordoba argentina":"cordoba","corea":"korea",
  "coree":"korea","coritiba":"curitiba",
  "coriza":"korce","corner brook newfoundland":"corner brook",
  "cornhusker":"nebraska","corniche abu dhabi":"abu dhabi corniche",
  "corniche doha":"doha corniche","cornwall park":"bellingham",
  "cornwall pei":"cornwall","corozal belize":"corozal",
  "corpus christi texas":"corpus christi","corrientes argentina":"corrientes",
  "corriverton guyana":"corriverton","corse":"corsica",
  "corsou":"curacao","corti":"corte",
  "cortland ny":"cortland","corunha":"a coruna",
  "cos":"colorado springs","cospicua":"bormla",
  "cosprings":"colorado springs","costa de marfil":"ivory coast",
  "costa do marfim":"ivory coast","costermansville":"bukavu",
  "cotaco":"morgan","cote d ivoire":"ivory coast",
  "cote divoire":"ivory coast","cote dor":"cote d or",
  "cotlliure":"collioure","cott":"cottesloe",
  "cougar mountain":"bellevue","coulson":"billings",
  "council bluff":"council bluffs","courland":"kurzeme",
  "couva trinidad":"couva","coventry rhode":"coventry",
  "cow hollow":"saint francisco","cowboy capital of nebraska":"ogallala",
  "cowford":"jacksonville","cowlitz washington":"cowlitz",
  "cows colleges and contentment":"northfield","cowtown":"fort worth",
  "cox bazar":"coxs bazar","coxen hole roatan":"coxen hole",
  "coxsbazar":"coxs bazar","coyatoc":"tuxtla gutierrez",
  "coyohuacan":"coyoacan","cpd":"coober pedy",
  "cpr":"casper","cracovia":"krakow",
  "cracovie":"krakow","cracow":"krakow",
  "cradle of liberty":"philadelphia","craighead arkansas":"craighead",
  "cranny":"cranbourne","cranston rhode":"cranston",
  "cranz":"zelenogradsk","creag abhann":"craigavon",
  "cream":"milwaukee","creative capital":"providence",
  "creekbridge":"salinas","crenshaw":"los angeles",
  "crescent park":"palo alto","crescent valley":"corvallis",
  "creston kenilworth":"portland","criciuma sc":"criciuma",
  "crk":"angeles","crna gora":"montenegro",
  "croacia":"croatia","croatie":"croatia",
  "croazia":"croatia","croesoswallt":"oswestry",
  "croia":"kruje","croimghlinn":"crumlin",
  "cromghlinn":"hillsborough","crossroads of the blues":"clarksdale",
  "crossroads of the pacific":"honolulu","crossroads of the west":"salt lake",
  "crp":"corpus christi","crushuva":"krusevo",
  "crw":"charleston","crz":"turkmenabat",
  "csg":"columbus","csikszereda":"miercurea ciuc",
  "cstat":"college station","csx":"changsha",
  "ctg":"chattogram","ctl":"charleville",
  "cts":"sapporo","cuanza north":"north cuanza",
  "cuanza south":"south cuanza","cuartu":"quartu saint elena",
  "cuauhnahuac":"cuernavaca","cuauhtlan":"cuautla",
  "cuautitlan de romero rubio":"cuautitlan","cuc":"cucuta",
  "cuchi":"cu chi","cucuta colombia":"cucuta",
  "cuddapah":"kadapa","cuenca ecuador":"cuenca",
  "cuernavaca morelos":"cuernavaca","cuiaba mount":"cuiaba",
  "cuideiru":"cudillero","cuil raithin":"coleraine",
  "cuira":"chur","cuk son":"tucson",
  "cul":"culiacan","culfa":"julfa",
  "culiacan sinaloa":"culiacan","culiat":"angeles",
  "culpepper galapagos":"darwin","cumana venezuela":"cumana",
  "cumberland rhode":"cumberland","cuna de la bandera":"rosario",
  "cunaris sound":"kanaris sound","curazao":"curacao",
  "curitiba pr":"curitiba","curitibanos sc":"curitibanos",
  "curityba":"curitiba","curral south rei":"belo horizonte",
  "curramba":"barranquilla","curtis park":"sacramento",
  "curyung":"dillingham","curzola":"korcula",
  "cusco peru":"cusco","cushnoc":"augusta",
  "custrin":"kostrzyn nad odra","cutral co neuquen":"cutral co",
  "cutting horse capital of the world":"weatherford","cuu":"chihuahua",
  "cuvette west":"west cuvette","cuyaba":"cuiaba",
  "cuzco":"cusco","cuzco peru":"cusco",
  "cvg":"cincinnati","cville":"charlottesville",
  "cvj":"cuernavaca","cvn":"clovis",
  "cvo":"corvallis","cwa":"wausau",
  "cxi":"christmas island","cyangugu":"rusizi",
  "cyclopolis":"christchurch","cydweli":"kidwelly",
  "cyi":"chiayi","cymru":"wales",
  "cyonglin":"qionglin","cyp":"calbayog",
  "cypress park":"los angeles","cyrene":"shahat",
  "cys":"cheyenne","czernihow":"chernihiv",
  "czernowitz":"chernivtsi","czyta":"chita",
  "da an":"daan","da burgh":"pittsburgh",
  "da dao cheng":"dadaocheng","da du":"dadu",
  "da jia":"dajia","da li":"dali",
  "da liao":"daliao","da nei":"danei",
  "da she":"dashe","da shu":"dashu",
  "da tong":"datong","da xi":"daxi",
  "da ya":"daya","da yuan":"dayuan",
  "daawin":"darwin","dab":"daytona beach",
  "dabaw":"davao","dablitz":"dablice",
  "dabuukji":"green island","dac":"dhaka",
  "daca":"dhaka","dacar":"dakar",
  "dacca":"dhaka","dacope":"dakop",
  "dadiangas":"general saint","daecheongdo":"daecheong",
  "daecheonsi":"daecheon","daedeokgu":"daedeok",
  "daegusi":"daegu","daehan minguk":"south korea",
  "daehanminguk":"south korea","daejeonsi":"daejeon",
  "daerwen":"darwin","dagden":"hiiumaa",
  "dagelet":"ulleung","dago":"hiiumaa",
  "dairen":"dalian","daitotei":"datong",
  "daklak":"dak lak","daknong":"dak nong",
  "dakota du north":"north dakota","dakota du south":"south dakota",
  "dakota south north":"north dakota","dakota south south":"south dakota",
  "dakovica":"gjakova","dakwakada":"haines junction",
  "dal":"dallas","dalarnas":"dalarna",
  "dalat":"da lat","dalecarlia":"dalarna",
  "dalles":"the dalles","dalseogu":"dalseo",
  "dalseonggun":"dalseong","daltonganj":"medininagar",
  "damagaram":"zinder","damanhour":"damanhur",
  "damas":"damascus","damasco":"damascus",
  "damazin":"ed damazin","damiette":"damietta",
  "damonte ranch":"reno","damyanggun":"damyang",
  "danang":"da nang","danawan":"dumaguete",
  "dandrea ranch":"sparks","dandy":"dandenong",
  "danebo":"eugene","danemark":"denmark",
  "dangara":"danghara","danger rock":"kingman reef",
  "dangjinsi":"dangjin","dangriga belize":"dangriga",
  "danimarca":"denmark","danmark":"denmark",
  "danshuei":"tamsui","danshui":"tamsui",
  "danwongu":"danwon","danyanggun":"danyang",
  "danzica":"gdansk","danzig":"gdansk",
  "daoudiat":"daoudiate","dar al bayda":"casablanca",
  "dar el beida":"casablanca","dar es salam":"dar es salaam",
  "dara":"daraa","dardanelles":"canakkale",
  "daressalaam":"dar es salaam","daressalam":"dar es salaam",
  "darhan":"darkhan","darlo":"darlinghurst",
  "darnah":"derna","darnitsa":"darnytsia",
  "dartmouth nova scotia":"dartmouth","darvaz":"darvoz",
  "dash pt":"federal way","dashhovuz":"dasoguz",
  "dashhowuz":"dasoguz","dasi":"daxi",
  "dassasgo":"dassasgho","date land":"dateland",
  "datuk keramat penang":"dato keramat","daugpils":"daugavpils",
  "daun penh":"doun penh","davangere":"davanagere",
  "david panama":"david","davvesiida":"lebesby",
  "dawadmi":"ad dawadmi","dawin":"darwin",
  "dayas":"day as","dayr az zawr":"deir ez zor",
  "dayrut":"dairout","dazaihu":"dazaifu",
  "dbn":"dalbandin","dbo":"dubbo",
  "dbq":"dubuque","dc":"district of columbia",
  "dca":"arlington","dcheira el jihadia":"dcheira",
  "ddc":"dodge","de cymru newydd":"new south wales",
  "de jouwer":"joure","de kalb":"dekalb",
  "de quincy":"dequincy","de ridder":"deridder",
  "de soto parish la":"desoto","de witt":"dewitt",
  "dea":"dera ghazi khan","dearmans landing":"irvington ny",
  "deatnu":"tana","deba":"deva",
  "debe trinidad":"debe","debre zeit":"bishoftu",
  "debre zeyit":"bishoftu","debrecin":"debrecen",
  "debreczin":"debrecen","debub":"southern",
  "debubawi keih bahri":"southern red sea","decamere":"dekemhare",
  "decani":"decan","decoto":"union",
  "dedeagac":"alexandroupoli","dedidu":"dededo",
  "dedugu":"dedougou","deenaalee":"denali",
  "deep ellum":"dallas","deepwaterbay":"deep water bay",
  "deerubbin":"hawkesbury river","defencecolony":"defence colony",
  "deh gah gotie":"fort providence","dehiwala":"dehiwala mount lavinia",
  "dehli":"delhi","dehra dun":"dehradun",
  "deifferdeng":"differdange","deilginis":"dalkey",
  "deir az zor":"deir ez zor","deir az zur":"deir ez zor",
  "deishu":"haines","deislin":"teslin",
  "dejope":"madison","delake":"lincoln",
  "delaustralia":"south australia","delgado el salvador":"delgado",
  "delhi central":"central delhi","delhi east":"east delhi",
  "delhi north":"north delhi","delhi south":"south delhi",
  "delhi west":"west delhi","delmar loop":"saint louis",
  "delmarva":"delmarva peninsula","delta bc":"delta",
  "demeevka":"demiivka","demersville":"kalispell",
  "den":"denver","den bosch":"south hertogenbosch",
  "den haag":"the hague","denau":"denov",
  "denemarken":"denmark","denenchoufu":"denenchofu",
  "denig":"denigomodu","deninu kue":"fort resolution",
  "denny":"deniliquin","denpasarselatan":"denpasar south",
  "denpasartimur":"denpasar east","denpasarutara":"denpasar north",
  "deogyanggu":"deogyang","deokjeokdo":"deokjeok",
  "deokjingu":"deokjin","depere":"de pere",
  "dequeen":"de queen","deraa":"daraa",
  "derbarl yerrigan":"swan river","derby":"louisville",
  "derby city louisville":"louisville","derik":"al malikiyah",
  "dersim":"tunceli","derthona":"tortona",
  "des moines iowa":"des moines","descartes algeria":"ben badis",
  "deschutes oregon":"deschutes","dese":"dessie",
  "desie":"dessie","desmoines":"des moines",
  "desnyansky":"desnianskyi","desplaines":"des plaines",
  "desterro":"florianopolis","desuq":"desouk",
  "detroit mi":"detroit","deustu":"deusto",
  "deutsch athen wisconsin":"milwaukee wisconsin","deutsch brod":"havlickuv brod",
  "deutsch eylau":"ilawa","deutsch krone":"walcz",
  "deutsch piekar":"piekary slaskie","deutschbrod":"havlickuv brod",
  "deutschland":"germany","deveny":"devin",
  "devenyujfalu":"devinska nova ves","devil lake":"devils lake",
  "dewan hat":"dewanhat","dewitz":"dejvice",
  "deynile":"daynile","dfw":"dallas fort worth",
  "dg khan":"dera ghazi khan","dge":"mudgee",
  "dghayitnu":"anchorage","dgheyaytnu":"anchorage",
  "dgo":"durango","dgt":"dumaguete",
  "dhale":"ad dali","dhan mondi":"dhanmondi",
  "dhanakuta":"dhankuta","dhangadi":"dhangadhi",
  "dhangarhi":"dhangadhi","dhanmandi":"dhanmondi",
  "dharamsala":"dharamshala","dhi":"dhangadhi",
  "dhivehi raajje":"maldives","dhn":"dothan",
  "dht":"dalhart","dhufar":"dhofar",
  "dhuusamarreeb":"dhusamareb","di khan":"dera ismail khan",
  "diadema sp":"diadema","diakovar":"djakovo",
  "diamond head hawaii":"diamond head","diamondhead":"diamond head",
  "diani":"diani beach","dibra":"debar",
  "dickeln":"dikli","dickursby":"tikkurila",
  "diddeleng":"dudelange","die bougou":"diebougou",
  "diedenhofen":"thionville","diego suarez":"antsiranana",
  "dielddanuorri":"tjeldsund","diemrich":"deva",
  "dienbien":"dien bien","dienbienphu":"dien bien phu",
  "dieppe new brunswick":"dieppe","dieprivier":"diep river",
  "digione":"dijon","digomi":"dighomi",
  "dihua":"urumqi","dijao":"dijon",
  "dik":"dickinson","dikrech":"diekirch",
  "dilao":"paco","dilizhan":"dilijan",
  "dilli":"delhi","dilli bazar":"dillibazar",
  "dimashq":"damascus","dimond":"oakland",
  "din din":"barron falls","din tagell":"tintagel",
  "dinajpoor":"dinajpur","dinamarca":"denmark",
  "dinapore":"danapur","dinbych":"denbigh",
  "dinbych y pysgod":"tenby","dindaeng":"din daeng",
  "dine bikeyah":"navajo nation","dinh":"digne les bains",
  "dinkytown":"minneapolis","dinsor":"diinsoor",
  "dire daoua":"dire dawa","diriyah":"ad diriyah",
  "dirschau":"tczew",
  "disuq":"desouk","diura":"jura",
  "diyarbekir":"diyarbakir","djagakarsa":"jagakarsa",
  "djakarta":"jakarta","djakovica":"gjakova",
  "djalang":"geelong","djambi":"jambi",
  "djarlgarra":"canning river","djatinegara":"jatinegara",
  "djawa":"java","djeddah":"jeddah",
  "djemaa el fna":"jamaa el fna","djember":"jember",
  "djibouti ville":"djibouti","djiddah":"jeddah",
  "djidjelli":"jijel","djilang":"geelong",
  "djogjakarta":"yogyakarta","djohar baroe":"johar baru",
  "djokjakarta":"yogyakarta","djombang":"jombang",
  "djouba":"juba","dki jakarta":"jakarta",
  "dla":"douala","dlg":"dillingham",
  "dlh":"duluth","dli":"da lat",
  "dmb":"taraz","dmu":"dimapur",
  "dnepr":"dnipro","dnepropetrovsk":"dnipro",
  "dneprovsky kyiv":"dniprovskyi","dniprodzerzhynsk":"kamianske",
  "dnipropetrovska":"dnipro","dnl":"deniliquin",
  "doa":"doha","doblen":"dobele",
  "dobonggu":"dobong","dobrogea":"dobruja",
  "dobytown":"kearney","dochodo":"docho",
  "doebling":"dobling","dog river":"hood river",
  "dogon doutchi":"dogondoutchi","dogpatch":"saint francisco",
  "doh":"doha","dohuk":"duhok",
  "doire":"derry","dolenjska":"lower carniola",
  "dolina":"saint dorligo della valle","dolisi":"dolisie",
  "dolnoslaskie":"lower silesian","dolny slask":"lower silesia",
  "dolores heights":"saint francisco","dominikanische republik":"dominican",
  "dommeldeng":"dommeldange","dommeldingen":"dommeldange",
  "don fernando de taos":"taos","don muang":"don mueang",
  "dona ana co":"dona ana","donetska":"donetsk",
  "doneztebe":"santesteban","dong sha":"dongsha",
  "dong shan":"dongshan","dong yin":"dongyin",
  "dongangu":"dongan","dongda":"dong da",
  "dongdaemungu":"dongdaemun","dongducheonsi":"dongducheon",
  "dongha":"dong ha","donghaesi":"donghae",
  "donghoi":"dong hoi","dongjakgu":"dongjak",
  "dongnaegu":"dongnae","dongnai":"dong nai",
  "dongnamgu":"dongnam","dongshih":"dongshi",
  "dongxoai":"dong xoai","donibane garazi":"saint jean pied de pt",
  "donibane lohizune":"saint jean de luz","donostia":"saint sebastian",
  "doodah":"wichita","doolish":"douglas",
  "doornik":"tournai","dorn":"neosho",
  "dornach":"dornoch","dornkappel":"trnavka",
  "dorpat":"tartu","dos vientos":"thousand oaks",
  "dot boston":"dorchester boston","dotombori":"dotonbori",
  "douchanbe":"dushanbe","douliou":"douliu",
  "dourados ms":"dourados","doutchi":"dogondoutchi",
  "doutonbori":"dotonbori","douvilino":"dublin",
  "dover barbados":"dover","dover delaware":"dover",
  "down under manhattan bridge overpass":"dumbo brooklyn","dpo":"devonport",
  "dps":"denpasar","dragalevci":"dragalevtsi",
  "dragogna":"dragonja","draguinhan":"draguignan",
  "drazdany":"dresden","drc":"democratic republic of the congo",
  "dreka":"drenchia","dresda":"dresden",
  "dresde":"dresden","dresdi":"dresden",
  "dristra":"silistra","drjezdzany":"dresden",
  "dro":"durango","droichead atha":"drogheda",
  "droichead na banna":"banbridge","droichead na dothra":"ballsbridge",
  "droichead nua":"newbridge","drokiya":"drochia",
  "drousia":"drouseia","druk yul":"bhutan",
  "drukyul":"bhutan","drummondville quebec":"drummondville",
  "drumso":"lauttasaari","druskieniki":"druskinin kai",
  "drw":"darwin","drylts":"ijlst",
  "dschibuti":"djibouti","dschidda":"jeddah",
  "dsm":"des moines","dss":"dakar",
  "dsx":"dongsha","dt abq":"downtown albuquerque",
  "dt billings":"downtown billings","dt boise":"downtown boise",
  "dt colorado springs":"downtown colorado springs","dt denver":"downtown denver",
  "dt el paso":"downtown el paso","dt phoenix":"downtown phoenix",
  "dt slc":"downtown salt lake","dt tucson":"downtown tucson",
  "dtc":"denver tech central","dtla":"downtown los angeles",
  "dtphx":"downtown phoenix","dtsf":"saint francisco",
  "dtw":"detroit","duala":"douala",
  "dublim":"dublin","dublino":"dublin",
  "dubossary":"dubasari","dubrovacko neretvanska":"dubrovnik neretva",
  "dubs":"dubbo","duck capital of america":"gueydan",
  "dud":"delap uliga djarrit","dudelingen":"dudelange",
  "duesseldorf":"dusseldorf","duinkerke":"dunkirk",
  "duinkerken":"dunkirk","duirninis":"durness",
  "duitsland":"germany","dujal":"ad dujail",
  "duke city new mexico":"albuquerque new mexico","dulcigno":"ulcinj",
  "dulyn":"dublin","duma":"douma",
  "dumas bay":"federal way","dumbleton":"beverly hills",
  "dumdum":"dum dum","dumfriesshire":"dumfries and galloway",
  "dumhach thra":"sandymount","dumyat":"damietta",
  "dun bheagan":"dunvegan","dun bhlathain":"dunblane",
  "dun breatainn":"dumbarton","dun chailleann":"dunkeld",
  "dun deagh":"dundee","dun dealgan":"dundalk",
  "dun eideann":"edinburgh","dun garbhan":"dungarvan",
  "dun geanainn":"dungannon","dun na ngall":"donegal",
  "dun omhain":"dunoon","dun padraig":"downpatrick",
  "dun pharlain":"dunfermline","dun phris":"dumfries",
  "dunaburg":"daugavpils","dunacsun":"cunovo",
  "dunan":"yonaguni","dunapentele":"dunaujvaros",
  "dunaszerdahely":"dunajska streda","dunkerque":"dunkirk",
  "dunleary":"dun laoghaire","dunmore":"shenandoah",
  "dunners":"dunedin","dunqulah":"dongola",
  "dupage illinois":"dupage","duque de caxias rj":"duque de caxias",
  "dur":"durban","duran ecuador":"duran",
  "durango mexico":"durango","durazzo":"durres",
  "durbarmarg":"durbar marg","durlas":"thurles",
  "durrgoy":"tarnogaj","dusamareb":"dhuusamareeb",
  "dusseldorfe":"dusseldorf","dut":"dutch harbour",
  "dutch guiana":"suriname","dutch harbor":"dutch harbour",
  "dutigalla":"melbourne","duveneck saint francis":"palo alto",
  "duvno":"tomislavgrad","duwamps":"seattle",
  "dvinsk":"daugavpils","dvo":"davao",
  "dxb":"dubai","dya":"dysart",
  "dyiigurra":"lizard","dytiki ellada":"western greece",
  "dytiki makedonia":"western macedonia","dyu":"dushanbe",
  "dyushambe":"dushanbe","dza":"mamoudzou",
  "dzantik i heeni":"juneau","dzantiki heeni":"juneau",
  "dzaudzhikau":"vladikavkaz","dzhabrail":"jabrayil",
  "dzhalal abad":"jalal abad","dzhambul":"taraz",
  "dzhezkazgan":"zhezkazgan","dzhizak":"jizzakh",
  "dzidzilalich":"seattle","dzivaresekwa":"dzivarasekwa",
  "dzuba":"juba","eadan doire":"edenderry",
  "eagle rock":"idaho falls","eagle station":"carson",
  "eanodat":"enontekio","ear":"kearney",
  "earlington":"renton","earra ghaidheal":"argyll and bute",
  "east agatsuma":"higashiagatsuma",
  "east amager":"amager east","east amazon":"eugene",
  "east amsterdam":"amsterdam east","east andheri":"andheri east",
  "east burwood":"burwood east","east chichibu":"higashichichibu",
  "east cranbourne":"cranbourne east","east doncaster":"doncaster east",
  "east equatoria":"eastern equatoria","east glacier":"east glacier park",
  "east hawthorn":"hawthorn east","east hiroshima":"higashihiroshima",
  "east hollywood":"los angeles","east izu":"higashiizu",
  "east kagawa":"higashikagawa","east kagura":"higashikagura",
  "east kavango":"kavango east","east kawa":"higashikawa",
  "east kurume":"higashikurume","east malvern":"malvern east",
  "east matsushima":"higashimatsushima","east matsuyama":"higashimatsuyama",
  "east mount gravatt":"mount gravatt east","east murayama":"higashimurayama",
  "east naruse":"higashinaruse","east novi zagreb":"novi zagreb east",
  "east oakleigh":"oakleigh east","east osaka":"higashiosaka",
  "east providence rhode":"east providence","east rand":"ekurhuleni",
  "east riding":"east riding of yorkshire","east ringwood":"ringwood east",
  "east samoa":"american samoa","east sarajevo":"istocno sarajevo",
  "east sea":"sea of japan","east shirakawa":"higashishirakawa",
  "east sonogi":"higashisonogi","east sumiyoshi":"higashisumiyoshi",
  "east vlaanderen":"east flanders","east yamato":"higashiyamato",
  "east yodogawa":"higashiyodogawa","east yoshino":"higashiyoshino",
  "eastern pyrenees":"pyrenees orientales","eastern samoa":"american samoa",
  "eastern transvaal":"mpumalanga","easterwalde":"oosterwolde",
  "eastie":"east boston","eat":"wenatchee",
  "eau":"eau claire","ebenrode":"nesterov",
  "ebetu":"ebetsu","ebl":"erbil",
  "ebute meta":"ebute metta","ecatepec de morelos":"ecatepec",
  "ecatepec mexico":"ecatepec","ecbatana":"hamadan",
  "ecchu":"toyama","echaot l koe":"fort liard",
  "echigo":"nii street","echmiadzin":"vagharshapat",
  "echo park":"los angeles","echu":"toyama",
  "ecola":"cannon beach","ecosse":"scotland",
  "ecp":"panama city beach","ed daein":"el daein",
  "edenvale":"saint jose","ederbury":"enderbury",
  "edessa":"sanliurfa","edimbourg":"edinburgh",
  "edimburgo":"edinburgh","edimvourgo":"edinburgh",
  "edina":"elmina","edina mills":"elmina",
  "edinburg":"edinburgh","edinburgh of the south":"dunedin",
  "edinburgh seven seas":"edinburgh of the seven seas","edingen":"enghien",
  "edintsy":"edinet","edison nj":"edison",
  "edixi":"shageluk","edmonton alberta":"edmonton",
  "edmundston new brunswick":"edmundston","edo":"tokyo",
  "edubiase":"new edubiase","education hill":"redmond",
  "edwinton":"bismarck","edynburg":"edinburgh",
  "edzo":"behchoko","eerduosi":"ordos",
  "eerste rivier":"eersterivier","eesti":"estonia",
  "efrog":"york","ege":"eagle",
  "egedesminde":"aasiaat","egentliga finland":"southwest finland",
  "egentliga tavastland":"kanta hame",
  "egipto":"egypt","eglosvelyan":"mullion",
  "egmont":"mount taranaki","egoli":"johannesburg",
  "egri dere":"ardino","egypte":"egypt",
  "ehrlin":"erlin","ehrlun":"erlun",
  "eigenbrakel":"braine l alleud","eiheizi":"eiheiji",
  "eilginn":"elgin","eimeo":"moorea",
  "einsein":"insein","eire":"ireland",
  "eivissa":"ibiza","ejmiatsin":"vagharshapat",
  "ekaterimburgo":"yekaterinburg","ekaterinburg":"yekaterinburg",
  "ekaterinodar":"krasnodar","ekb":"yekaterinburg",
  "ekenas":"tammisaari","eko":"lagos",
  "el aaiun":"laayoune","el agami":"agami",
  "el agustino peru":"el agustino","el alto bolivia":"el alto",
  "el araich":"larache","el araiche":"larache",
  "el arish":"arish","el asnam":"chlef",
  "el barrio":"east harlem","el beida":"bayda",
  "el cairo":"cairo","el chuco":"el paso",
  "el dilling":"dilling","el geneina":"geneina",
  "el giza":"giza","el golea":"el menia",
  "el haouaria":"haouaria","el kef":"kef",
  "el kelaa":"kelaa des sraghna","el kelaa des sraghna":"kelaa sraghna",
  "el kelaa mgouna":"kelaat mgouna","el maamoura":"maamoura",
  "el mansoura":"mansoura","el montaza":"montaza",
  "el paso de robles":"paso robles","el paso south north":"el paso",
  "el peten":"peten","el progreso honduras":"el progreso",
  "el pueblo de nuestra senora de los angeles":"los angeles","el qantara":"qantara",
  "el quseir":"quseir","el sereno":"los angeles",
  "el shatby":"shatby","elbing":"elblag",
  "elc":"elcho island","eldorado misiones":"eldorado",
  "eldorado springs":"el dorado springs","elez han":"hani i elezit",
  "elfenbeinkuste":"ivory coast","elisabethpol":"ganja",
  "elisabethville":"lubumbashi","elizabeth nj":"elizabeth",
  "elizabeth park":"bellingham","elizovo":"yelizovo",
  "ellada":"greece","ellice":"tuvalu",
  "ellisras":"lephalale","elm city connecticut":"new haven",
  "elmwood":"berkeley","elna":"elne",
  "elp":"el paso","elsass":"alsace",
  "elsene":"ixelles","elsiesrivier":"elsies river",
  "elsinki":"helsinki","elsinore":"helsingor",
  "elx":"elche","elyton":"birmingham",
  "embaba":"imbaba","emerald":"seattle",
  "emerald heights":"astoria","emerita augusta":"merida",
  "emerson garfield":"spokane","emiratos arabes unidos":"united arab emirates",
  "emirats arabes unis":"united arab emirates","emonti":"east london",
  "empire":"new york","ena":"kenai",
  "enbetu":"enbetsu","ench":"hinche",
  "encinal de temescal":"oakland","encino":"los angeles",
  "endeh":"ende","enenkio":"wake island",
  "energy capital of the nation":"gillette","enez eusa":"ouessant",
  "engeland":"england","engelsburg":"kalbar",
  "engerau":"petrzalka","engho":"yonghe",
  "engko":"yingge","english bay":"nanwalek",
  "english harbor":"english harbour","engoleime":"angouleme",
  "engolesme":"angouleme","eni":"el nido",
  "eniwetok":"enewetak","enkeldoorn":"chivhu",
  "ennedi east":"east ennedi","ennedi west":"west ennedi",
  "enotayevka":"enotaevka","ensanche barcelona":"eixample",
  "enshih":"enshi","enshu":"shizuoka",
  "enuamanu":"atiu","enugwu":"enugu",
  "env":"wendover","eochail":"youghal",
  "eochaill":"youghal","eooa":"eua",
  "eperjes":"presov","epkwitk":"prince edward island",
  "eppan":"appiano","epr":"esperance",
  "epz chattogram":"chattogram epz","equality":"wyoming",
  "equateur":"ecuador","erevan":"yerevan",
  "erhchi":"erqi","erhlin":"erlin",
  "erhlun":"erlun","erhshui":"ershui",
  "eri":"erie","erivan":"yerevan",
  "erko":"erskineville","errenteria":"renteria",
  "erriberri":"olite","erromanga":"erromango",
  "ersekujvar":"nove zamky","ershuei":"ershui",
  "erub":"darnley","eryri":"snowdonia",
  "erythree":"eritrea","erzerum":"erzurum",
  "esasi":"esashi","esb":"ankara",
  "esbo":"espoo","esc":"escanaba",
  "esch uelzecht":"esch south alzette","escobedo nuevo leon":"general escobedo",
  "escocia":"scotland","escopia":"skopje",
  "escuitla guatemala":"escuintla","esfahan":"isfahan",
  "eski dzhumaya":"targovishte","eskimo pt":"arviat",
  "eslamshahr":"islamshahr","eslovaquia":"slovakia",
  "eslovenia":"slovenia","esm":"esmeraldas",
  "esmeraldas ecuador":"esmeraldas","esmirna":"izmir",
  "esopus ny":"kingston ny","espagne":"spain",
  "espana":"spain","espargos cape verde":"espargos",
  "essa":"saltash","esseck":"osijek",
  "essexvale":"esigodini","estado de mexico":"state of mexico",
  "estados unidos":"united states","estados unidos mexicanos":"mexico",
  "estambul":"istanbul","esteli nicaragua":"esteli",
  "esther short":"vancouver","estl":"east saint louis",
  "estland":"estonia","estocolmo":"stockholm",
  "estonie":"estonia","estucarda":"stuttgart",
  "estugarda":"stuttgart","esuatini":"eswatini",
  "esutoru":"uglegorsk","eszaki terulet":"northern territory",
  "eszek":"osijek","etang sale":"l etang sale",
  "etats unis":"united states","etazima":"etajima",
  "etchmiadzin":"vagharshapat","etchu":"toyama",
  "ethekwini":"durban","ethiopie":"ethiopia",
  "etiopia":"ethiopia","etizen":"echizen",
  "etizencho":"echizencho","etizentyo":"echizencho",
  "etkul":"yetkul","etorofu":"iturup",
  "ettelbreck":"ettelbruck","etxarri aranatz":"echarri aranaz",
  "eucla wa":"eucla","eug":"eugene",
  "euhesperides":"benghazi","euiryeong":"uiryeong",
  "euiseong":"uiseong","euiwang":"uiwang",
  "euiwangsi":"uiwang","eumilli":"fantome",
  "eumseonggun":"eumseong","eunpyeonggu":"eunpyeong",
  "eureka valley sf":"castro district saint francisco","eusebio ayala paraguay":"eusebio ayala",
  "eusebio ce":"eusebio","euskadi":"basque country",
  "eutan tarawa":"north tarawa","evansville in":"evansville",
  "evergreen hill":"kirkland",
  "evlakh":"yevlakh","evpatoria":"yevpatoria",
  "evreyskaya":"jewish","evv":"evansville",
  "evvoia":"euboea","evw":"evanston",
  "ewn":"new bern","ewr":"newark",
  "exarchia":"exarcheia","excelsior sf":"excelsior district saint francisco",
  "extreme north":"far north","eyre":"eyre peninsula",
  "eyup":"eyupsultan","eyw":"key west",
  "ez zawia":"zawiya","eze":"buenos aires",
  "ezo":"hokkaido","ezpeleta":"espelette",
  "fa lien":"hualien","faaa tahiti":"faaa",
  "fabianiszki":"fabijoniskes","factoria":"bellevue",
  "faeroe":"faroe","faesulae":"fiesole",
  "faga alu":"fagaalu","faga itua":"fagaitua",
  "fai":"fairbanks","faifo":"hoi an",
  "fairbanks alaska":"fairbanks","fairhaven":"bellingham",
  "fakaofu":"fakaofo",
  "falesao":"faleasao","falien":"hualien",
  "falkenau":"sokolov","falklandinseln":"falkland islands",
  "falling spring pennsylvania":"chambersburg pennsylvania","falls of saint anthony minnesota":"minneapolis minnesota",
  "falls of the ohio":"louisville","falluja":"fallujah",
  "fan lu":"fanlu","fang liao":"fangliao",
  "fang shan":"fangshan","fang yuan":"fangyuan",
  "fantsby":"vanttila","far":"fargo",
  "farallon de pajaros":"uracas","farallon de paxaros":"uracas",
  "farallones":"farallon","farewell bend":"bend",
  "farfar":"forfar","fargo north dakota":"fargo",
  "fargona":"fergana","fas":"fes",
  "fasher":"el fasher","fashoda":"kodok",
  "fatikchari":"fatikchhari","fatshan":"foshan",
  "fatuhiva":"fatu hiva","fav":"fakarava",
  "faya":"faya largeau","fayal":"faial",
  "fayettechill":"fayetteville arkansas","faylakah":"failaka",
  "fayum":"fayoum","fayyum":"fayoum",
  "fazzan":"fezzan","fc road":"fergusson college road",
  "fca":"kalispell","fct":"federal capital",
  "feanwalden":"veenwouden","fear manach":"fermanagh",
  "fedala":"mohammedia","federacija bosne i hercegovine":"federation of bosnia and herzegovina",
  "federated states of micronesia":"micronesia","feira de santana ba":"feira de santana",
  "feitung":"feidong","felger":"fougeres",
  "fellin":"viljandi","felsoor":"oberwart",
  "felsopulya":"oberpullendorf","fen yuan":"fenyuan",
  "fenchuganj":"fencuganj","fenerive east":"fenoarivo atsinanana",
  "feng lin":"fenglin","feng shan":"fengshan",
  "feng yuan":"fengyuan","fengpin":"fengbin",
  "ferghana":"fergana","ferke":"ferkessedougou",
  "fern hill":"tacoma","fern tree gully":"ferntree gully",
  "fernandez de taos":"taos","fernandina de jagua":"cienfuegos",
  "fernando de noronha brazil":"fernando de noronha","fernando noronha":"fernando de noronha",
  "fernando po":"bioko","fernando poo":"bioko",
  "ferrerias":"ferreries","ferryville":"menzel bourguiba",
  "festos":"phaistos","festung budapest":"varnegyed",
  "fet":"fremont","fez":"fes",
  "fez el bali":"fes el bali","fez el jedid":"fes el jedid",
  "fgi":"apia","fhu":"sierra vista",
  "fidi":"financial","fidji":"fiji",
  "fidschi":"fiji","fiesso slovenia":"fiesa",
  "fifteenth of may":"15th of may","fig garden":"fresno",
  "figueras":"figueres","fih":"kinshasa",
  "filibe":"plovdiv","filipinas":"philippines",
  "finfinne":"addis ababa","finkenwalde":"zdroje",
  "finlande":"finland","finlandia":"finland",
  "finn hill":"kirkland","finnland":"finland",
  "fintas":"al fintas","fiobh":"fife",
  "firdavsi":"firdausi","firenze":"florence",
  "firoozabad":"firuzabad","firozpur":"ferozepur",
  "first":"delaware","first city on the mississippi":"bemidji",
  "firuzkuh":"firouzkouh","fishers landing":"vancouver",
  "fishkill landing":"beacon ny","fiskenaesset":"qeqertarsuatsiaat",
  "fisterra":"finisterre","fiti uta":"fitiuta",
  "fiume":"rijeka","five mile prairie":"spokane",
  "five points south":"birmingham","fiyi":"fiji",
  "fizuli":"fuzuli","fjr":"fujairah",
  "fks":"fukushima","flacq":"central de flacq",
  "flag staff":"flagstaff","flathead montana":"flathead",
  "flatow":"zlotow","flensborg":"flensburg",
  "fleurieu":"fleurieu peninsula","fleurissant":"florissant",
  "flg":"flagstaff","fll":"fort lauderdale",
  "fln":"florianopolis","flooding creek":"sale",
  "floral park":"saint ana","floransa":"florence",
  "floreana galapagos":"floreana","florence yall":"florence",
  "florencia":"florence","florentia":"florence",
  "florenz":"florence","flores peten":"flores",
  "floreshty":"floresti","florianopolis sc":"florianopolis",
  "floripa":"florianopolis","flower city new york":"rochester new york",
  "fls":"flinders island","flw":"saint cruz das flores",
  "flx":"finger lakes","fmn":"farmington",
  "fnl":"fort collins","fnq":"far north queensland",
  "fnt":"flint","foco":"fort collins",
  "fogaras":"fagaras","fogarty creek":"newport",
  "fokvaros":"cape","fond du lac reservation mn":"fond du lac indian",
  "fongbin":"fengbin","fonglin":"fenglin",
  "fongshan":"fengshan","fongyuan":"fengyuan",
  "foochow":"fuzhou","foots cray":"footscray",
  "fore cariah":"forecariah","formosa":"taiwan",
  "formose":"taiwan","foroyar":"faroe",
  "fort ap hill":"fort walker","fort archambault":"sarh",
  "fort armstrong":"rock","fort benning":"fort moore",
  "fort bragg":"fort liberty","fort calgary":"calgary",
  "fort charlet":"djanet","fort chimo":"kuujjuaq",
  "fort christina":"wilmington","fort conde":"mobile",
  "fort crevecoeur illinois":"peoria illinois","fort dauphin":"taolagnaro",
  "fort de france martinique":"fort de france","fort de kock":"bukittinggi",
  "fort dearborn":"chicago","fort des moines":"des moines",
  "fort edmonton":"edmonton","fort florence":"kisumu",
  "fort franklin":"deline","fort garry":"winnipeg",
  "fort george":"prince george","fort gordon":"fort eisenhower",
  "fort grounds":"coeur dalene","fort hood":"fort cavazos",
  "fort jameson":"chipata","fort johnston":"mangochi",
  "fort kamloops":"kamloops","fort lamy":"ndjamena",
  "fort lee nj":"fort lee","fort louis de la mobile":"mobile",
  "fort maurepas":"ocean springs","fort mcmurray alberta":"fort mcmurray",
  "fort nashborough":"nashville","fort national":"larbaa nath irathen",
  "fort norman":"tulita","fort orange":"albany",
  "fort pickett":"fort barfoot","fort pitt":"pittsburgh",
  "fort polk":"fort johnson","fort pontchartrain du detroit":"detroit michigan",
  "fort provintia":"chihkan","fort rae":"behchoko",
  "fort rosalie":"natchez","fort rosebery":"mansa",
  "fort rouge":"winnipeg","fort rousset":"owando",
  "fort sackville":"vincennes","fort sherman":"coeur dalene",
  "fort street john":"fort saint john","fort tecumseh":"fort pierre",
  "fort utah":"provo",
  "fort wayne in":"fort wayne","fort winnebago":"portage",
  "fort wrangell":"wrangell","fort zeelandia":"anping",
  "fort zumwalt":"ofallon","fortaleza ce":"fortaleza",
  "fortaleza protectora argentina":"bahia blanca","forty mile creek":"grimsby",
  "forum livii":"forli","foster powell":"portland",
  "founding city of veterans day":"emporia","fountaingrove":"saint rosa",
  "fowydh":"fowey","fox bay falkland":"fox bay",
  "fpo":"freeport","franca":"france",
  "francfort":"frankfurt","francia":"france",
  "francoforte":"frankfurt","franga":"frankston",
  "frankfurt nad odra":"frankfurt oder","frankokastello":"frangokastello",
  "frankreich":"france","frankrijk":"france",
  "frans guyana":"french guiana","fransch hoek":"franschhoek",
  "franzensbad":"frantiskovy lazne","franzstadt budapest":"ferencvaros",
  "fraserville":"riviere du loup","frauenbach":"baia mare",
  "frauenburg":"saldus","frb":"forbes",
  "frederick md":"frederick","fredericksburgh":"fredericksburg",
  "frederickstown":"albany","fredericton new brunswick":"fredericton",
  "frederiksdal":"narsarmijit","frederikshaab":"paamiut",
  "frederikshab":"paamiut","fredo":"frederickton",
  "freeport bahamas":"freeport","freiburg im breisgau":"freiburg",
  "freiburg im uechtland":"fribourg","fremantle east":"east fremantle",
  "fremantle north":"north fremantle","fremantle south":"south fremantle",
  "fremont east":"las vegas","fremont street":"las vegas",
  "french court":"saint ana","french park":"saint ana",
  "french quarter":"new orleans","freo":"fremantle",
  "fresyes":"fresno","freudenthal":"bruntal",
  "fribourg en brisgau":"freiburg","friedek":"frydek mistek",
  "friedrichsburg texas":"fredericksburg texas","friedrichswalde":"tarnma",
  "friendliest small town in america":"murray","friendly":"tonga",
  "friendly isle hawaii":"molo kai","fritong":"freetown",
  "fritztown":"fredericksburg","frjentsjer":"franeker",
  "frobisher bay":"iqaluit","frog capital of the world":"rayne",
  "frogtown":"thomas dale","frs":"flores",
  "fruitcake capital of the world":"corsicana","fruitdale":"grants pass",
  "fruitvale":"oakland","frunze":"bishkek",
  "fryburg":"freiburg","fryslan":"friesland","frisia":"friesland",
  "fsd":"sioux falls","fsm":"micronesia",
  "fst":"fort stockton","fsz":"shizuoka",
  "fti":"fitiuta","fu hsing":"fuxing",
  "fu li":"fuli","fu xing":"fuxing",
  "fuchuu":"fuchu","fuenterrabia":"hondarribia",
  "fuerte independencia":"tandil","fuglefjord":"fuglafjordur",
  "fuhsin":"fuxin","fuhsing":"fuxing",
  "fuk":"fukuoka","fukien":"fujian",
  "fukuoca":"fukuoka","fulelli":"folelli",
  "fulton market chicago":"fulton market district chicago","fumban":"foumban",
  "funai":"oita","funfkirchen":"pecs",
  "funk zone":"saint barbara","furnes":"veurne",
  "fusan":"busan","fusanfu":"busan",
  "fusing":"fuxing","futa jallon":"fouta djallon",
  "futak":"futog","futakotamagawa":"futako tamagawa",
  "fuwah":"fuwwah","fwa":"fort wayne",
  "fyn":"funen","g ho philadelphia":"graduate hospital philadelphia",
  "gaalkacyo":"galkacyo","gaalla":"galle",
  "gabba":"woolloongabba","gaberones":"gaborone",
  "gablonz":"jablonec nad nisou","gabou":"gabu",
  "gabs":"gaborone","gabun":"gabon",
  "gacchibowli":"gachibowli","gaddvik":"haukilahti",
  "gades":"cadiz","gagauz yeri":"gagauzia",
  "gaillimh":"galway","gainesville fl":"gainesville",
  "gaj":"yama street","gakaabikaang":"minneapolis",
  "galapagos ecuador":"galapagos","galatz":"galati",
  "galdakao":"galdacano","gales":"wales",
  "galilea":"galilee","galiwinku":"elcho",
  "galiza":"galicia","gallaibh":"caithness",
  "gallatin montana":"gallatin","galles":"wales",
  "gambella":"gambela","gambie":"gambia",
  "gamlakarleby":"kokkola","ganca":"ganja",
  "gand":"ghent","gander newfoundland":"gander",
  "gandja":"ganja","gang shan":"gangshan",
  "ganga":"ganges","ganganagar":"sri ganganagar",
  "gangbukgu":"gangbuk","gangdonggu":"gangdong",
  "ganghwado":"ganghwa","ganghwagun":"ganghwa",
  "gangjingun":"gangjin","gangnamgu":"gangnam",
  "gangneungsi":"gangneung","gangseogu":"gangseo",
  "gangwon do":"gangwon","gangwondo":"gangwon",
  "gani":"northern islands","gansett":"narragansett",
  "gante":"ghent","gao syong":"kaohsiung",
  "gao xiong":"kaohsiung","gaosyong":"kaohsiung",
  "gaoth dobhair":"gweedore","gaoxiong":"kaohsiung",
  "gapyeonggun":"gapyeong","garagum":"karakum",
  "garankuwa":"ga rankuwa","garbahaarey":"garbaharey",
  "garden":"new jersey","garden isle hawaii":"kauai",
  "garden tract":"redding","gardesstaden":"kaartinkaupunki",
  "gardho":"qardho","gares":"puente la reina",
  "gargaresh":"gargarish","gargazon":"gargazzone",
  "garian":"gharyan","gariwerd":"grampians",
  "garlic capital":"gilroy","garmak":"grimacco",
  "garoet":"garut","garoowe":"garowe",
  "garramilla":"darwin","garrmalang":"darwin",
  "garua":"garoua","gaspesie":"gaspe peninsula",
  "gasteiz":"vitoria","gateway":"saint louis",
  "gateway to big bend":"alpine","gateway to the americas":"miami",
  "gateway to the black hills":"rapid","gateway to the boundary waters":"ely",
  "gateway to the north":"north bay","gateway to the pineries":"stevens pt",
  "gateway to the west":"saint louis","gatineau quebec":"gatineau",
  "gatooma":"kadoma","gaubea":"valdegovia",
  "gauhati":"guwahati","gavleborgs":"gavleborg",
  "gaw tlagee":"masset","gazanjyk":"bereket",
  "gazimagusa":"famagusta","gbd":"great bend",
  "gbe":"gaborone","gbr":"great barrier reef",
  "gbz":"great barrier","gcc":"gillette",
  "gck":"new jersey","gdl":"guadalajara",
  "gdx":"magadan","gebweiler":"guebwiller",
  "gedabey":"gadabay","gedarif":"gedaref",
  "gedda":"jeddah","gedong tengen":"gedongtengen",
  "geermu":"golmud","geg":"spokane",
  "geldenaken":"jodoigne","gelibolu":"gallipoli",
  "geliz":"gueliz","gem":"idaho",
  "gem city of the plains":"laramie","genebra":"geneva",
  "geneve":"geneva","genf":"geneva",
  "genova":"genoa","gensan":"general saint",
  "gent":"ghent","genua":"genoa",
  "genzan":"wonsan","geochanggun":"geochang",
  "geojedo":"geoje","geojesi":"geoje",
  "geokchay":"goychay","geomdandong":"geomdan",
  "geomundo":"geomun","george town bahamas":"george",
  "georgenburg":"jurbarkas","georgetown guyana":"georgetown",
  "georgia do south":"south georgia","georgia south south":"south georgia",
  "gerasa":"jerash","gerdauen":"zheleznodorozhny",
  "german athens wisconsin":"milwaukee wisconsin","german samoa":"samoa",
  "germania":"germany","germanton":"holbrook",
  "gero":"geraldton","gerolakkos":"alaykoy",
  "gerro":"geraldton","gerusalemme":"jerusalem",
  "geryville":"el bayadh","get":"geraldton",
  "gettysburgh":"gettysburg","gettystown pennsylvania":"gettysburg pennsylvania",
  "getxo":"guecho","getynga":"gottingen",
  "geumcheongu":"geumcheon","geumjeonggu":"geumjeong",
  "geumsangun":"geumsan","gevgeli":"gevgelija",
  "gex":"geelong","geyzing":"gyalshing",
  "gff":"griffith","gfk":"grand forks",
  "gfn":"grafton","ggg":"longview",
  "ghadames":"ghadamis","ghalas at":"saint nicolas",
  "ghalizan":"relizane","ghardaqa":"hurghada",
  "ghardayah":"ghardaia","gharian":"gharyan",
  "gharrafa":"al gharrafa","ghawdex":"gozo",
  "ghazna":"ghazni","ghazvin":"qazvin",
  "ghazzah":"gaza","ghisunaccia":"ghisonaccia",
  "ghom":"qom","ghulja":"yining",
  "giacarta":"jakarta","gialai":"gia lai",
  "gianjar":"gianyar","giannena":"ioannina",
  "giappone":"japan","gibilterra":"gibraltar",
  "gibuti":"djibouti","gig":"rio de janeiro",
  "giheunggu":"giheung","gihu":"gifu",
  "gijanggun":"gijang","gijao":"gijon",
  "gikongoro":"nyamagabe","gilbertinseln":"gilbert",
  "gilette":"gillette","gilolo":"halmahera",
  "gimcheonsi":"gimcheon","gimhaesi":"gimhae",
  "gimjesi":"gimje","gimposi":"gimpo",
  "gimuy":"cairns","ginebra":"geneva",
  "ginevra":"geneva","gingerland saint kitts":"gingerland",
  "giohar":"jowhar","gipuzkoa":"guipuzcoa",
  "giran":"yilan","girgenti":"agrigento",
  "girit":"crete","girkonjarga":"kirkenes",
  "girne":"kyrenia","giron":"kiruna",
  "girona":"gerona","girubato":"gilbert",
  "gis":"gisborne","gisenyi":"rubavu",
  "gissar":"hisar","gissy":"gisborne",
  "git anmaaks":"hazelton","gitarama":"muhanga",
  "gitringith chagg":"anvik","gizeh":"giza",
  "gizzy":"gisborne","gjt":"grand junction",
  "gka":"goroka","gkl":"great keppel",
  "glace bay nova scotia":"glace bay","glacier np":"glacier national park",
  "glacier view":"everett","gladdy":"gladstone",
  "glaris":"glarus","glaschu":"glasgow",
  "glassell park":"los angeles","glatz":"klodzko",
  "glaud":"pt glaud","gld":"goodland",
  "gleann comhann":"glencoe","gleann rathais":"glenrothes",
  "gleiwitz":"gliwice","glenelg east":"east glenelg",
  "glenelg north":"north glenelg","glenelg south":"south glenelg",
  "glenhazel":"glen hazel","glenhuntly":"glen huntly",
  "glenny":"glen waverley","glenullin":"glen ullin",
  "glewe":"ouidah","glifada":"glyfada",
  "glitter gulch":"las vegas","gloet":"kluuvi",
  "glogau":"glogow","glogovac":"drenas",
  "glt":"gladstone","glubokoye":"hlybokaye",
  "glynebwy":"ebbw vale","gmn":"greymouth",
  "gmp":"seoul","gmr":"mangareva",
  "gnesen":"gniezno","gni":"ludao",
  "gnjilane":"gjilan","gnv":"gainesville",
  "gochanggun":"gochang","godhavn":"qeqertarsuaq",
  "godthaab":"nuuk","godthab":"nuuk",
  "goesangun":"goesan","goeteborg":"gothenburg",
  "goh":"nuuk","goheunggun":"goheung",
  "goiania go":"goiania","goias velho":"goias",
  "goillspidh":"golspie","goko":"wugu",
  "gokseonggun":"gokseong",
  "golden hill":"saint diego","goldingen":"kuldiga",
  "goldsborough":"goldsboro","goldy":"gold coast",
  "goletta":"la goulette","gollel":"lavumisa",
  "golog":"guoluo","goloseevo":"holosiiv",
  "goloseevsky":"holosiivskyi","gombroon":"bandar abbas",
  "gomelskaya":"gomel","gonayiv":"gonaives",
  "gonder":"gondar","gong liao":"gongliao",
  "gongjusi":"gongju","good neighbors":"buffalo",
  "goolboddi":"orpheus","goomburrup":"bunbury",
  "goordnada":"pt augusta","goose bay":"happy valley goose bay",
  "goose green falkland":"goose green","goose hollow":"portland",
  "gopher":"minnesota","gordonsbaai":"gordons bay",
  "gorenjska":"upper carniola","goriska":"gorizia",
  "goritia":"gorizia","gorky":"nizhny novgorod",
  "gorlovka":"horlivka","gorna bania":"gorna banya",
  "gorna dzhumaya":"blagoevgrad","gorna dzumaya":"blagoevgrad",
  "goryeonggun":"goryeong","gorzhdy":"gargzdai",
  "goseonggun":"goseong","goshu":"shiga",
  "gostivari":"gostivar","gosyogawara":"goshogawara",
  "goteborg":"gothenburg","gotemburgo":"gothenburg",
  "gotham":"new york","gotlands":"gotland",
  "gotoh":"goto","gotoo":"goto",
  "gotou":"goto","gottschee":"kocevje",
  "gottwaldov":"zlin","goulimine":"guelmim",
  "gourmet ghetto":"berkeley","gouyave grenada":"gouyave",
  "gov":"nhulunbuy","govap":"go vap",
  "governors harbor":"governors harbour","goyangsi":"goyang",
  "goyania":"goiania","goyaz":"goias",
  "goycay":"goychay","gozyome":"gojome",
  "gps":"baltra","gpt":"gulfport",
  "grabischen":"grabiszyn","grad zagreb":"zagreb",
  "gradec":"graz","grahamstown":"makhanda",
  "gran":"esztergom","gran bretana":"great britain",
  "gran gwav":"grand goave","granada nicaragua":"granada",
  "granby quebec":"granby","grand canyon":"arizona",
  "grand canyon np":"grand canyon national park","grand falls windsor newfoundland":"grand falls windsor",
  "grand jct":"grand junction","grand lake":"oakland",
  "grand rapids mi":"grand rapids","grand sault":"grand falls",
  "grand teton np":"grand teton national park","grande bretagne":"great britain",
  "grandes antilles":"greater antilles","granite":"new hampshire",
  "grankulla":"kauniainen","granoble":"grenoble",
  "grantville":"saint diego","grass lawn":"redmond",
  "graubunden":"grisons","graudenz":"grudziadz",
  "gravelly bay":"pt colborne","grb":"green bay",
  "great bend of the arkansas":"great bend","great sand dunes national monument":"great sand dunes national park",
  "great sand dunes np":"great sand dunes national park","great whale river":"kuujjuarapik",
  "greaterkailash":"greater kailash","greatfalls":"great falls",
  "grece":"greece","grecia":"greece",
  "green gables":"palo alto","green lake":"seattle",
  "green mountain":"vermont","green valley":"henderson",
  "greensboro nc":"greensboro","greensy":"greensborough",
  "greenville nc":"greenville","greiwemaacher":"grevenmacher",
  "grenobla":"grenoble","grenville grenada":"grenville",
  "greylynn":"grey lynn","gri":"grand island",
  "grianag":"greenock","grianaig":"greenock",
  "griechenland":"greece","griekenland":"greece",
  "griffin creek":"medford","grigioni":"grisons",
  "grisignana":"groznjan","grodk":"spremberg",
  "grodnenskaya":"grodno","groenland":"greenland",
  "groenlandia":"greenland","grogolpetamburan":"grogol petamburan",
  "gronland":"greenland","gronlandia":"greenland",
  "groot brakrivier":"great brak river","gros islet saint lucia":"gros islet",
  "gross nowgorod":"veliky novgorod","grossbetschkerek":"zrenjanin",
  "grossbritannien":"great britain","grosskanizsa":"nagykanizsa",
  "grosswardein":"oradea","grr":"grand rapids",
  "gru":"saint paulo","grunberg":"zielona gora",
  "grune texas":"gruene texas","grunerloekka":"grunerlokka",
  "grunthal":"verdun","grytviken south georgia":"grytviken",
  "gsm":"qeshm","gso":"greensboro",
  "gsp":"greenville","gst":"gustavus",
  "gte":"groote eylandt","gtf":"great falls",
  "gtn":"glentanner","gto":"gorontalo",
  "gu shan":"gushan","gua":"guatemala",
  "guadalajara jalisco":"guadalajara","guadalaxara":"guadalajara",
  "guadalupe mountains np":"guadalupe mountains national park","guadalupe nuevo leon":"guadalupe",
  "guahan":"guam","guan miao":"guanmiao",
  "guan tian":"guantian","guan yin":"guanyin",
  "guananico dominican":"guananico","guansi":"guanxi",
  "guantanamo cuba":"guantanamo","guapondelig":"cuenca",
  "guaranda ecuador":"guaranda","guarulhos sp":"guarulhos",
  "guayana britanica":"guyana","guayana francesa":"french guiana",
  "guayana holandesa":"suriname","guayangareo":"morelia",
  "guayaquil ecuador":"guayaquil","guaynabo puerto rico":"guaynabo",
  "guba":"quba","guc":"gunnison",
  "gueiren":"guiren","gueishan":"guishan",
  "guelders":"gelderland","guelph ontario":"guelph",
  "gui ren":"guiren","gui shan":"guishan",
  "guiana francesa":"french guiana","guilan":"gilan",
  "guine bissau":"guinea bissau","guinea ecuatorial":"equatorial guinea",
  "guinee":"guinea","guinee equatoriale":"equatorial guinea",
  "guiza":"giza","gulbarga":"kalaburagi",
  "guliston":"gulistan","gulumerrdgen":"darwin",
  "gulumoerrgin":"darwin","gum pond":"tupelo",
  "gumarkaaj":"saint cruz south quiche","gumbinnen":"gusev",
  "gumisi":"gumi","gumma":"gunma",
  "gundy":"goondiwindi","gunposi":"gunpo",
  "gunsansi":"gunsan","gunung kidul":"gunungkidul",
  "gunung pati":"gunungpati","gunwigun":"gunwi",
  "guosing":"guoxing","guovdageaidnu":"kautokeino",
  "gup":"gallup","gurambilbarra":"townsville",
  "gurgaon":"gurugram","guriceel":"guriel",
  "gurisi":"guri","gurogu":"guro",
  "guruk":"pt macquarie","guryegun":"gurye",
  "guryev":"atyrau","gushgy":"serhetabat",
  "gusinoozersk":"gusinoozyorsk","gustavia saint barthelemy":"gustavia",
  "guts i tsu":"calgary","guw":"atyrau",
  "guyane":"french guiana","guyane francaise":"french guiana",
  "guzelyurt":"morphou","guzor":"guzar",
  "guzyo":"gujo","gwacheonsi":"gwacheon",
  "gwader":"gwadar","gwadloup":"guadeloupe",
  "gwaien":"audierne esquibien","gwanakgu":"gwanak",
  "gwangjingu":"gwangjin","gwangjusi":"gwangju",
  "gwangmyeongsi":"gwangmyeong","gwangsangu":"gwangsan",
  "gwangyangsi":"gwangyang","gwasalis":"pt hardy",
  "gwd":"gwadar","gwelo":"gweru",
  "gwened":"vannes","gwengamp":"guingamp",
  "gwenrann":"guerande","gwichyaa zhee":"fort yukon",
  "gwidel":"guidel","gwig":"gweek",
  "gwiten":"vitre","gwitreg":"vitre",
  "gwizien":"guichen","gwonseongu":"gwonseon",
  "gyalu":"gilau","gyandzha":"ganja",
  "gyd":"baku","gye":"guayaquil",
  "gyeongbuk":"gyeongsangbuk","gyeongbukdo":"gyeongsangbuk",
  "gyeonggi do":"gyeonggi","gyeonggido":"gyeonggi",
  "gyeongjusi":"gyeongju","gyeongnam":"gyeongsangnam",
  "gyeongnamdo":"gyeongsangnam","gyeongsangbuk do":"gyeongsangbuk",
  "gyeongsangbukdo":"gyeongsangbuk","gyeongsangnam do":"gyeongsangnam",
  "gyeongsangnamdo":"gyeongsangnam","gyeongsansi":"gyeongsan",
  "gyeongseong":"seoul","gyeongseongbu":"seoul",
  "gyergyoalfalu":"joseni","gyergyoditro":"ditrau",
  "gyergyoremete":"remetea","gyergyoszentmiklos":"gheorgheni",
  "gyeryongsi":"gyeryong","gyetva":"detva",
  "gyeyanggu":"gyeyang","gyn":"goiania",
  "gyulafehervar":"alba iulia","gzw":"qazvin",
  "h":"houston","ha noi":"hanoi",
  "haad yai":"hat yai","haaparanta":"haparanda",
  "habana south east":"east havana","habana vieja":"old havana",
  "habarovsk":"khabarovsk","habarovszk":"khabarovsk",
  "habmer":"hamaroy","hac":"hachijojima",
  "hacari colombia":"hacari","had dingli":"dingli",
  "hadaiq al qubba":"hadayek el kobba","hadersleben":"haderslev",
  "hadikliget":"veternik","hadonggun":"hadong",
  "hadramaut":"hadramawt","hadrumetum":"sousse",
  "haegersten":"hagersten","haehaeata":"leaning rock",
  "haenamgun":"haenam","haerbin":"harbin",
  "haesselby":"hasselby","haeundaegu":"haeundae",
  "haewai":"houghton bay","hafar al batin":"hafr al batin",
  "hafnarfjoerdur":"hafnarfjordur","hagalund":"tapiola",
  "hagat":"agat","hagen":"mount hagen",
  "hagenau":"haguenau","haggin oaks":"bakersfield",
  "hagiang":"ha giang","hagnas":"hakaniemi",
  "hahazima":"hahajima","hai phong":"haiphong",
  "haibatrung":"hai ba trung","haidarabad":"hyderabad",
  "haiduong":"hai street","haight ashbury":"saint francisco",
  "haishenwai":"vladivostok","haituan":"haiduan",
  "hakatere":"ashburton","hakodadi":"hakodate",
  "halab":"aleppo","halandri":"chalandri",
  "hale a ka la":"haleakala","hale iwa":"haleiwa",
  "halfa":"wadi halfa","halfa al jadida":"new halfa",
  "halfmoon bay":"oban","halicarnassus":"bodrum",
  "halifax nova scotia":"halifax","halishohor":"halishahar",
  "halkida":"chalkida","hall beach":"sanirajak",
  "hallands":"halland","halletts cove":"astoria queens",
  "halmahera east":"east halmahera","halmahera north":"north halmahera",
  "halmahera south":"south halmahera","halona idiwan a":"zuni",
  "halong":"ha long","halq al wadi":"la goulette",
  "halsingborg":"helsingborg","halychyna":"ukrainian galicia",
  "hamah":"hama","hamamatu":"hamamatsu",
  "hamangun":"haman","hamar weyne":"xamar weyne",
  "hamatonbetu":"hamatonbetsu","hambourg":"hamburg",
  "hamburg central":"hamburg mitte","hamburgo":"hamburg",
  "hamden connecticut":"hamden","hamdok":"hamdeok",
  "hamedan":"hamadan","hamilton ontario":"hamilton",
  "hamiltron":"hamilton","hammam al anf":"hammam lif",
  "hammarfeasta":"hammerfest","hammerfeasta":"hammerfest",
  "hammie hill":"hamilton hill","hampyeonggun":"hampyeong",
  "hampyong":"hampyeong","hampyonggun":"hampyeong",
  "hamutana":"hamilton","hamyanggun":"hamyang",
  "hanalei hawaii":"hanalei","hanam":"ha south",
  "hananui":"mount anglem","hanchung":"hanzhong",
  "hancock park":"los angeles","hanga roa easter":"hanga roa",
  "hanga roa rapa nui":"hanga roa","hangatahua":"stony river",
  "hangchow":"hangzhou","hango":"hanko",
  "hangtown":"placerville","hanguk":"south korea",
  "hania":"chania","hankow":"wuhan",
  "hanmer":"hanmer springs","hannover":"hanover",
  "hannuit":"hannut","hanovre":"hanover",
  "hanower":"hanover","hansando":"hansan",
  "hanseong":"seoul","hanseongbu":"seoul",
  "hantan":"handan","hants":"hampshire",
  "hanyang":"seoul","haora":"howrah",
  "hapai":"haapai","hapcheongun":"hapcheon",
  "hapchon":"hapcheon","hapchongun":"hapcheon",
  "hapjong":"hapjeong","happy valley pennsylvania":"college pennsylvania",
  "hapsal":"haapsalu","hapsburg":"kowbi",
  "harat":"herat","harborview seahurst":"everett",
  "harbour grace newfoundland":"harbour grace","harbourland":"harborland",
  "hards scrabble ny":"auburn ny","hardwar":"haridwar",
  "harer":"harar","hargeysa":"hargeisa",
  "harhorin":"kharkhorin","hariq":"al hariq",
  "harlan drive":"redding","harney peak":"black elk peak",
  "harns":"harlingen","harricana":"amos",
  "harrisburgh":"harrisburg","harriss ferry pennsylvania":"harrisburg pennsylvania",
  "hartford connecticut":"hartford","hartley":"chegutu",
  "hartum":"khartoum","hasenpoth":"aizpute",
  "hashtpar":"talesh","hasikami":"hashikami",
  "hasima":"hashima","hasimoto":"hashimoto",
  "haskoy":"haskovo","hatien":"ha tien",
  "hatijozima":"hachijojima","hatimantai":"hachimantai",
  "hatinh":"ha tinh","hatinohe":"hachinohe",
  "hatiozi":"hachioji","hatiro street":"hachiro street",
  "hatirpul":"hatirpool","hatizyozima":"hachijojima",
  "hatties cove":"gander","hatukaiti":"hatsukaichi",
  "hatxaifong":"hadxayfong","hatyai":"hat yai",
  "hau ula":"hauula","hauido":"haui",
  "haukapua":"torpedo bay","haukawakawa":"madsen",
  "haupapa":"tasman glacier","haut canada":"upper canada",
  "haut katanga":"upper katanga","haut lomami":"upper lomami",
  "haut mbomou":"upper mbomou","haut ogooue":"upper ogooue",
  "haut uele":"upper uele","haute kotto":"upper kotto",
  "haute matsiatra":"upper matsiatra","haute savoie":"upper savoy",
  "hautere":"solander","hauts bassins":"upper basins",
  "hauturu":"little barrier","hav":"havana",
  "havaii":"raiatea","havana cuba":"havana",
  "havane":"havana","havanna":"havana",
  "havannah harbor":"havannah harbour","hawally":"hawalli",
  "hawke bay":"hawkes bay","hawkeye":"iowa",
  "hawler":"erbil","hawmat as suq":"houmt souk",
  "hay camp":"rapid","hayasima":"hayashima",
  "hayastan":"armenia","hayden ferry":"tempe",
  "hayes valley":"saint francisco","hayesville":"salem",
  "hayfa":"haifa","haynies corner":"evansville",
  "hazaribag":"hazaribagh","hazparne":"hasparren",
  "hazy view":"hazyview","hba":"hobart",
  "hcmc":"ho chi minh","hdn":"hayden",
  "he ping":"heping","hea":"herat",
  "head of the lake":"hamilton","hearrenfean":"heerenveen",
  "heart of acadiana":"lafayette","heart of georgia":"macon",
  "heart of the commonwealth":"worcester","heart of the valley oregon":"corvallis oregon",
  "hebron heights":"salinas","hegewisch":"chicago",
  "hegoaldeko gales berria":"new south wales","heian":"kyoto",
  "heian kyo":"kyoto","heiho":"heihe",
  "heijo":"pyongyang","heijokyo":"nara",
  "heijoukyou":"nara","heiligenbeil":"mamonovo",
  "heilsberg":"lidzbark warminski","heilungkiang":"heilongjiang",
  "heito":"pingtung","heligoland":"helgoland",
  "hellas":"greece","hellbourg":"hell bourg",
  "hellys":"helston","helsingfors":"helsinki",
  "helsinquia":"helsinki","helvetia illinois":"highland illinois",
  "hemokawa":"mount diffenbach","henbont":"hennebont",
  "hendaia":"hendaye","henderson central":"eureka",
  "henderville":"aranuka","hendy gwyn":"whitland",
  "henegouwen":"hainaut","henffordd":"hereford",
  "heng chun":"hengchun","heng shan":"hengshan",
  "hengfachuen":"heng fa chuen","hennepin minnesota":"hennepin",
  "henrique de carvalho":"saurimo","hens and chickens harbour":"collingwood",
  "hentiesbaai":"henties bay","henua enana":"marquesas",
  "henzada":"hinthada","heraclion":"heraklion",
  "herbertshohe":"kokopo","heredia costa rica":"heredia",
  "heretaunga":"hastings","hermannstadt":"sibiu",
  "hermosillo sonora":"hermosillo","hermoupoli":"ermoupoli",
  "hermoupolis":"ermoupoli","herndon va":"herndon",
  "heroica ciudad de tlaxiaco":"tlaxiaco","heroica guaymas":"guaymas",
  "heroica huajuapan de leon":"huajuapan","heroica matamoros":"matamoros",
  "heroica nogales":"nogales","heroica puebla de zaragoza":"puebla",
  "heroica zitacuaro":"zitacuaro","hertonas":"herttoniemi",
  "herts":"hertfordshire","herzliyya":"herzliya",
  "hessen":"hesse","hetian":"hotan",
  "hetounda":"hetauda","heubude":"stogi",
  "heuksando":"heuksan","heungdeokgu":"heungdeok",
  "heungshan":"zhongshan","hewler":"erbil",
  "heydekrug":"silute","heyl":"hayle",
  "hfe":"hefei","hhh":"hilton head",
  "hib":"hibbing","hickorytown pennsylvania":"lancaster pennsylvania",
  "hid":"horn","hierapetra":"ierapetra",
  "higashinippori":"east nippori","higasiagatuma":"higashiagatsuma",
  "higasidori":"higashidori","higasihirosima":"higashihiroshima",
  "higasiizu":"higashiizu","higasikagawa":"higashikagawa",
  "higasikagura":"higashikagura","higasikawa":"higashikawa",
  "higasikurume":"higashikurume","higasikusira":"higashikushira",
  "higasimatusima":"higashimatsushima","higasimatuyama":"higashimatsuyama",
  "higasimiyosi":"higashimiyoshi","higasimurayama":"higashimurayama",
  "higasinada":"higashinada","higasinari":"higashinari",
  "higasinaruse":"higashinaruse","higasine":"higashine",
  "higasiomi":"higashiomi","higasiosaka":"higashiosaka",
  "higasisirakawa":"higashishirakawa","higasisonogi":"higashisonogi",
  "higasisumiyosi":"higashisumiyoshi","higasititibu":"higashichichibu",
  "higasiura":"higashiura","higasiyama":"higashiyama",
  "higasiyamato":"higashiyamato","higasiyodogawa":"higashiyodogawa",
  "higasiyosino":"higashiyoshino","highland denver":"highlands denver",
  "higo":"kumamoto","higuey dominican":"higuey",
  "hii":"lake havasu","hij":"hiroshima",
  "hijaz":"hejaz","hikaroroa":"mount watkin",
  "hilagang ilocos":"ilocos north","hilagang kamarines":"camarines north",
  "hillman":"seattle","hillyard":"spokane",
  "hilo hawaii":"hilo","himalaya":"himalayas",
  "himalos":"guimaras","himesima":"himeshima",
  "himezi":"himeji","hims":"homs",
  "hin":"sacheon","hinche haiti":"hinche",
  "hindenburg":"zabrze","hindukush":"hindu kush",
  "hinemoatu":"howard river","hinenui":"nancy sound",
  "hinghwa":"putian","hinkeng":"hin keng",
  "hios":"chios","hippone":"annaba",
  "hirath":"herat","hiratuka":"hiratsuka",
  "hiroh":"hiroo","hiroschima":"hiroshima",
  "hirosima":"hiroshima","hirou":"hiroo",
  "hiroxima":"hiroshima","hirschberg":"jelenia gora",
  "hissar":"hisar","hitati":"hitachi",
  "hitatinaka":"hitachinaka","hitatiomiya":"hitachiomiya",
  "hitiso":"hichiso","hitoyosi":"hitoyoshi",
  "hivaoa":"hiva oa","hjaltland":"shetland",
  "hk":"hong kong","hkd":"hakodate",
  "hkg":"hong kong","hkk":"hokitika",
  "hkt":"phuket","hlaing thar yar":"hlaingtharya",
  "hle":"jamestown","hln":"helena",
  "hlohlolwane":"clocolan","hlz":"hamilton",
  "hmo":"hermosillo","hna":"hanamaki",
  "hnd":"tokyo","hnh":"hoonah",
  "hnl":"honolulu","hnm":"hana",
  "hns":"haines","ho ping":"heping",
  "hoa lian":"hualien","hoabinh":"hoa binh",
  "hoalian":"hualien","hob":"hobbs",
  "hobart north":"north hobart","hobart south":"south hobart",
  "hobart west":"west hobart","hobateu":"hobart",
  "hobocan new jersey":"hoboken new jersey","hochelaga":"montreal",
  "hocmon":"hoc mon","hodatusimizu":"hodatsushimizu",
  "hoechon":"hoecheon","hoei":"huy",
  "hoengseonggun":"hoengseong","hoengsong":"hoengseong",
  "hoengsonggun":"hoengseong","hofei":"hefei",
  "hofudborgarsvaedid":"capital","hog heaven":"moscow",
  "hogbonou":"pt novo","hogfors":"karkkila",
  "hogtown":"toronto","hogtown florida":"gainesville florida",
  "hohenelbe":"vrchlabi","hohensalza":"inowroclaw",
  "hohenstein":"olsztynek","hohuanshan":"hehuanshan",
  "hoian":"hoi an","hoihow":"haikou",
  "hoiping":"kaiping","hoju":"australia",
  "hokaido":"hokkaido","hokang":"hegang",
  "hoki":"hokitika","hokkaidoh":"hokkaido",
  "hokkaidoo":"hokkaido","hokkaidou":"hokkaido",
  "hoko":"penghu","hokonui":"greenstone river",
  "hoktemberyan":"armavir","hokuto":"beitou",
  "holeschowitz":"holesovice","holetown barbados":"holetown",
  "holguin cuba":"holguin","holikachuk":"grayling",
  "hollandia":"jayapura","hollywood beach":"oxnard",
  "hollywood hills":"los angeles","hollywood los angeles":"hollywood",
  "holman":"ulukhaktok","holoikauaua":"pearl and hermes",
  "holsteinsborg":"sisimiut","holy see":"vatican",
  "holy spirit florence":"saint spirito","hom":"homer",
  "hombetsu":"honbetsu","home of sliced bread":"chillicothe",
  "home of superman":"metropolis","home of the blues":"memphis",
  "home of the corvette":"bowling green","home of the white squirrels":"olney",
  "homei":"hemei","homel":"gomel",
  "homelskaja":"gomel","homer alaska":"homer",
  "homonna":"humenne","homyel":"gomel",
  "honan":"henan","honbetu":"honbetsu",
  "hongarije":"hungary","hongcheongun":"hongcheon",
  "hongchon":"hongcheon","hongchongun":"hongcheon",
  "hongkong":"hong kong","hongrie":"hungary",
  "hongseonggun":"hongseong","hongsong":"hongseong",
  "hongsonggun":"hongseong","hongtouyu":"lanyu",
  "honolulu hawaii":"honolulu","honshuu":"honshu",
  "honsyu":"honshu","honsyuu":"honshu",
  "honto":"nevelsk","honzyo":"honjo",
  "hoobato":"hobart","hood galapagos":"espanola",
  "hoosier":"indiana","hooville virginia":"charlottesville virginia",
  "hoozdo":"phoenix","hopeh":"hebei",
  "hopei":"hebei","hopi nation":"hopi",
  "hoping":"heping","hoptown":"hopkinsville",
  "hopukiore":"mount drury","hor":"horta",
  "hormuzgan":"hormozgan","hornets nest":"charlotte",
  "horoirangi":"drumduan","horoiwi":"cone rock",
  "horomamae":"owen","horse capital":"lexington",
  "horseradish capital of the world":"collinsville","horta azores":"horta",
  "horta faial":"horta","hosaina":"hosaena",
  "hosh essa":"hawsh isa","hoshangabad":"narmadapuram",
  "hospet":"hosapete","hostiwar":"hostivar",
  "hot springs new mexico":"truth or consequences","hotat bani tamim":"hawtat bani tamim",
  "hotlanta":"atlanta","hotse":"heze",
  "hou":"houston","hou bi":"houbi",
  "hou li":"houli","hou pi":"houbi",
  "houad":"houat","houei sai":"houayxay",
  "houlung":"houlong","houpi":"houbi",
  "houtbaai":"hout bay","hovd":"khovd",
  "hovedstaden":"capital","howard falkland":"pt howard",
  "howland united states":"howland island","hoyun":"heyuan",
  "hozan":"fengshan","hpaan":"hpa an",
  "hrb":"harbin","hre":"harare",
  "hrg":"hurghada","hri":"hambantota",
  "hrl":"harlingen","hrodna":"grodno",
  "hrodzienskaja":"grodno","hrvatska":"croatia",
  "hrvatski jandrof":"jarovce","hsg":"saga",
  "hsi chih":"xizhi","hsi kang":"xigang",
  "hsi men ting":"ximending","hsi tun":"xitun",
  "hsi yu":"xiyu","hsia ying":"xiaying",
  "hsiang shan":"xiangshan","hsiangfang":"xiangfang",
  "hsiangshan":"xiangshan","hsiangtan":"xiangtan",
  "hsiangyang":"xiangyang","hsiao chin men":"lieyu",
  "hsiao kang":"xiaogang","hsiao liu chiu":"liuqiu",
  "hsiaochinmen":"lieyu","hsiaokang":"xiaogang",
  "hsiaoliuchiu":"liuqiu","hsiaotien":"xiaodian",
  "hsiaying":"xiaying","hsichang":"xichang",
  "hsichih":"xizhi","hsichou":"xizhou",
  "hsienhsi":"xianxi","hsienyang":"xianyang",
  "hsihu":"xihu","hsikang":"xigang",
  "hsikou":"xikou","hsiku":"xigu",
  "hsilo":"xiluo","hsiluo":"xiluo",
  "hsimenting":"ximending","hsin chu":"hsinchu",
  "hsin chuang":"xinzhuang","hsin hsing":"xinxing",
  "hsin hua":"xinhua","hsin i":"xinyi",
  "hsin pei":"new taipei","hsin she":"xinshe",
  "hsin shih":"xinshi","hsin tien":"xindian",
  "hsin wu":"xinwu","hsin ying":"xinying",
  "hsincheng":"xincheng","hsinchien":"xinjian",
  "hsinchin":"xinjin","hsinchuang":"xinzhuang",
  "hsinfeng":"xinfeng","hsingtai":"xingtai",
  "hsinhsiang":"xinxiang","hsinhsing":"xinxing",
  "hsinhua":"xinhua","hsini":"xinyi",
  "hsining":"xining","hsinkang":"xingang",
  "hsinking":"changchun","hsinkow":"xinzhou",
  "hsinpei":"new taipei","hsinpi":"xinpi",
  "hsinpu":"xinpu","hsinshe":"xinshe",
  "hsinshih":"xinshi","hsintai":"xingtai",
  "hsintien":"xindian","hsintu":"xindu",
  "hsinwu":"xinwu","hsinyang":"xinyang",
  "hsinyi":"xinyi","hsinying":"xinying",
  "hsinyu":"xinyu","hsinyuan":"xinyuan",
  "hsitun":"xitun","hsiulin":"xiulin",
  "hsiushui":"xiushui","hsiyu":"xiyu",
  "hsm":"horsham","hsuanwu":"xuanwu",
  "hsuchang":"xuchang","hsuchow":"xuzhou",
  "hsueh chia":"xuejia","hsuehchia":"xuejia",
  "hsuehshan":"xueshan","hsuhui":"xuhui",
  "hsuntien":"xundian","hsv":"huntsville",
  "hsz":"hsinchu","hta":"chita",
  "hti":"hamilton island","htown":"houston",
  "htr":"hateruma","hts":"huntington",
  "hu hsi":"huxi","hu kou":"hukou",
  "hu nei":"hunei","hu wei":"huwei",
  "hu xi":"huxi","hua lian":"hualien",
  "hua lien":"hualien","hua phan":"houaphanh",
  "hua tan":"huatan","huaco":"waco",
  "huahin":"hua hin","huaikwang":"huai khwang",
  "hualian":"hualien","huamanga":"ayacucho",
  "huancayo peru":"huancayo","huanuco peru":"huanuco",
  "huaphanh":"houaphanh","huaraz peru":"huaraz",
  "huatekerekere":"little mount peel","huatu":"huadu",
  "huatulco oaxaca":"saint maria huatulco","huaxyacac":"oaxaca",
  "huay kwang":"huai khwang","hub city texas":"lubbock texas",
  "hubli":"hubballi","huchiu":"huqiu",
  "huchow":"huzhou","huchu":"fuchu",
  "hudai":"fudai","hudaydah":"hodeidah",
  "huehuetenango guatemala":"huehuetenango","huehuki":"fuefuki",
  "huey colhuacan":"culiacan","huf":"terre haute",
  "huffaker":"reno","hugli":"hooghly",
  "huhehot":"hohhot","huhsi":"huxi",
  "huichow":"huizhou","huixquilucan de degollado":"huixquilucan",
  "hukagawa":"fukagawa","hukaya":"fukaya",
  "huksan":"heuksan","huksando":"heuksan",
  "huksok":"heukseok","hukui":"fukui",
  "hukuoka":"fukuoka","hukuroi":"fukuroi",
  "hukusaki":"fukusaki","hukusima":"fukushima",
  "hukuti":"fukuchi","hukutiyama":"fukuchiyama",
  "hukutu":"fukutsu","hukuyama":"fukuyama",
  "hulhu male":"hulhumale","hulutao":"huludao",
  "hulwan":"helwan","humacao puerto rico":"humacao",
  "humatak":"umatac","hummock hill":"whyalla",
  "humpybong":"redcliffe","hun":"hualien",
  "huna street":"funa street","hunabasi":"funabashi",
  "hunahasi":"funahashi","hundsfeld":"psie pole",
  "hungchiao":"hongqiao","hungchon":"heungcheon",
  "hungdok":"heungdeok","hungdokgu":"heungdeok",
  "hungerburg":"narva joesuu","hungho":"honghe",
  "hunghom":"hung hom","hungkou":"hongkou",
  "hungria":"hungary","hungry hollow":"georgetown",
  "hungyen":"hung yen","huningen":"huningue",
  "huntingdonshire":"cambridgeshire","huntington wv":"huntington",
  "hunza":"tunja","huobate":"hobart",
  "hupeh":"hubei","hupei":"hubei",
  "hupenui":"greytown","hurano":"furano",
  "huraymala":"huraymila","hurgada":"hurghada",
  "huria":"judea","huriwaa":"heliwa",
  "hurubira":"furubira","hurudono":"furudono",
  "husi":"huxi","husimi":"fushimi",
  "husowitz":"husovice","hussa":"fussa",
  "husvik south georgia":"husvik","huszt":"khust",
  "hutaba":"futaba","hutch":"hutchinson",
  "huttu":"futtsu","hutyu":"fuchu",
  "hutyuu":"fuchu","hux":"saint maria huatulco",
  "huzieda":"fujieda","huziidera":"fujiidera",
  "huzikawa":"fujikawa","huzikawagutiko":"fujikawaguchiko",
  "huzimi":"fujimi","huzimino":"fujimino",
  "huzioka":"fujioka","huzisato":"fujisato",
  "huzisawa":"fujisawa","huziyosida":"fujiyoshida",
  "hvalynsk":"khvalynsk","hvb":"hervey bay",
  "hvd":"khovd","hvn":"new haven",
  "hwacheongun":"hwacheon","hwachon":"hwacheon",
  "hwachongun":"hwacheon","hwahyon":"hwahyeon",
  "hwaian":"huaian","hwainan":"huainan",
  "hwalien":"hualien","hwamyong":"hwamyeong",
  "hwangshan":"huangshan","hwaseongsi":"hwaseong",
  "hwasong":"hwaseong","hwasongsi":"hwaseong",
  "hwasungun":"hwasun","hwlffordd":"haverfordwest",
  "hyatts mills":"sherbrooke","hylpen":"hindeloopen",
  "hyohgo":"hyogo","hyonpung":"hyeonpung",
  "hyoogo":"hyogo","hyougo":"hyogo",
  "hys":"hays","hyuuga":"hyuga",
  "iad":"dulles","iah":"houston",
  "iakoutsk":"yakutsk","iakutsk":"yakutsk",
  "iama":"yam","iaunde":"yaounde",
  "ibabao":"samar","ibague colombia":"ibague",
  "ibarra ecuador":"ibarra","ibhayi":"gqeberha",
  "ibin":"yibin","ibrail":"braila",
  "ibry":"ibri","ica peru":"ica",
  "icebox of the nation":"international falls","icel":"mersin",
  "ichang":"yichang","ichcaanziho":"merida",
  "icheonsi":"icheon","ichon":"icheon",
  "ichonsi":"icheon","ichu":"yizhu",
  "icn":"incheon","iconium":"konya",
  "ict":"wichita","idensalmi":"iisalmi",
  "idfu":"edfu","idku":"edku",
  "idlughet":"eklutna","idria":"idrija",
  "iechternach":"echternach","iej":"iejima",
  "iemen":"yemen","ieper":"ypres",
  "ieramugadu":"roebourne","ierevan":"yerevan",
  "ierland":"ireland","ife":"ile ife",
  "ifni":"saint ifni","ifp":"bullhead",
  "igaliq":"little diomede","igiagik":"egegik",
  "igilgili":"jijel","iglau":"jihlava",
  "iglo slovakia":"spisska nova ves","igluligaarjuk":"chesterfield inlet",
  "igluolik":"igloolik","igm":"kingman",
  "ignalino":"ignalina","igyuaraq":"igiugig",
  "ihutai":"avon heathcote estuary","iik":"eek",
  "iizima":"iijima","ijdabiya":"ajdabiya",
  "ijo":"ii","ijsland":"iceland",
  "ikahuak":"sachs harbour","ikaluktutiak":"cambridge bay",
  "ikara":"wilpena pound","ikhmim":"akhmim",
  "ikpiarjuk":"arctic bay","ikryanoye":"ikryanoe",
  "iksansi":"iksan","ikt":"irkutsk",
  "ikuntji":"haasts bluff","ikutizima":"ikuchijima",
  "il belt":"valletta","il ha gwilen":"ille et vilaine",
  "ilahabad":"prayagraj","ilan":"yilan",
  "ile aldabra":"aldabra","ile alphonse":"alphonse",
  "ile aride":"aride","ile bourbon":"reunion",
  "ile christmas":"christmas island","ile clipperton":"clipperton",
  "ile curieuse":"curieuse","ile de la jamaique":"jamaica",
  "ile de la passion":"clipperton","ile de la reunion":"reunion",
  "ile dellesmere":"ellesmere","ile des pins":"isle of pines",
  "ile des tortues":"christmas island","ile desroches":"desroches",
  "ile du cap breton":"cape breton","ile du north":"north island",
  "ile du prince edouard":"prince edward island","ile felicite":"felicite",
  "ile hispaniola":"hispaniola","ile jesus":"laval",
  "ile la digue":"la digue","ile mahe":"mahe",
  "ile marianne":"marianne","ile maurice":"mauritius",
  "ile praslin":"praslin","ile rodrigues":"rodrigues",
  "ile silhouette":"silhouette","iles acores":"azores",
  "iles aleoutiennes":"aleutian","iles australes":"austral",
  "iles bahamas":"bahamas","iles chatham":"chatham",
  "iles cook":"cook islands","iles de la ligne":"line",
  "iles de la madeleine":"magdalen","iles de la reine charlotte":"haida gwaii",
  "iles de la societe":"society","iles du vent":"windward",
  "iles gambier":"gambier","iles loyaute":"loyalty",
  "iles malouines":"falkland islands","iles marquises":"marquesas",
  "iles tuamotu":"tuamotu","ilesha":"ilesa",
  "ilg":"wilmington","ilha bela":"ilhabela",
  "ilha boa vista":"boa vista","ilha brava":"brava",
  "ilha da brava":"brava","ilha da magia":"florianopolis",
  "ilha das flores":"flores island","ilha de bolama":"bolama",
  "ilha de bubaque":"bubaque","ilha de fernando de noronha":"fernando de noronha",
  "ilha de marajo":"marajo","ilha de mocambique":"island of mozambique",
  "ilha de orango":"orango","ilha de saint antao":"saint antao",
  "ilha de saint jorge":"saint jorge","ilha de saint luzia":"saint luzia",
  "ilha de saint maria":"saint maria island","ilha de saint miguel":"saint miguel",
  "ilha de saint nicolau":"saint nicolau","ilha de saint tome":"saint tome",
  "ilha de saint vicente":"saint vicente","ilha de santiago":"santiago",
  "ilha do cabo":"ilha de luanda","ilha do corvo":"corvo",
  "ilha do faial":"faial","ilha do fogo":"fogo",
  "ilha do maio":"maio","ilha do pico":"pico",
  "ilha do principe":"principe","ilha do sal":"sal",
  "ilha formosa":"taiwan","ilha graciosa":"graciosa",
  "ilha mocambique":"island of mozambique","ilha saint antao":"saint antao",
  "ilha saint luzia":"saint luzia","ilha saint nicolau":"saint nicolau",
  "ilha saint vicente":"saint vicente","ilha terceira":"terceira",
  "ilhas bermudas":"bermuda","ilhas bijagos":"bijagos",
  "ilhas dos acores":"azores","ilhas malvinas":"falkland islands",
  "ilirbarat":"ilir west","ilirtimur":"ilir east",
  "illes balears":"balearic islands","illes du cap vert":"cape verde",
  "illinoistown":"east saint louis","illmic":"illmitz",
  "ilm":"wilmington","ilsan east":"ilsandong",
  "ilsan west":"ilsanseo","ilsandonggu":"ilsandong",
  "ilsanseogu":"ilsanseo","ilsanso":"ilsanseo",
  "ilsansogu":"ilsanseo","ilulissat greenland":"ilulissat",
  "iluulux":"unalaska","iman primorsky":"dalnerechensk",
  "imangaq":"emmonak","imaqliq":"big diomede",
  "imjado":"imja","imniza ska":"saint paul",
  "imnizaska":"saint paul","imperatriz ma":"imperatriz",
  "imsilgun":"imsil","imt":"iron mountain",
  "imtarfa":"mtarfa","inaba":"tottori",
  "inagua bahamas":"inagua","inainatu":"pile bay",
  "inalahan":"inarajan","inalik":"little diomede",
  "inaliq":"little diomede","inasiki":"inashiki",
  "inawasiro":"inawashiro","inbaba":"imbaba",
  "inbhir air":"ayr","inbhir aora":"inveraray",
  "inbhir narann":"nairn","inbhir nis":"inverness",
  "inbhir pheofharain":"dingwall","inbhir theorsa":"thurso",
  "inbhir uige":"wick","incheonsi":"incheon",
  "inchon":"incheon","ind":"indianapolis",
  "inde":"india","indefatigable galapagos":"saint cruz",
  "indiana colony":"pasadena","indianapolis in":"indianapolis",
  "indien":"india","indonesie":"indonesia",
  "indonesien":"indonesia","indra chowk":"indrachowk",
  "indreabhan":"inverin","indro":"indooroopilly",
  "indy":"indianapolis","inga":"inkoo",
  "inghilterra":"england","ingirraller":"holy cross",
  "inglaterra":"england","ingricuar":"twin hills",
  "ingushetiya":"ingushetia","inis":"ennis",
  "inis ceithleann":"enniskillen","inis corthaidh":"enniscorthy",
  "iniscorthaidh":"enniscorthy","inishli":"imishli",
  "injegun":"inje","inkermann":"oued rhiou",
  "inn sein":"insein","inner sunset":"saint francisco",
  "innere stadt":"inner","innichen":"saint candido",
  "innse gall":"western isles","inokuchi":"gifu",
  "inshiri":"inchiri","inspirada":"henderson",
  "insterburg":"chernyakhovsk","insurance capital":"hartford",
  "inuvik northwest territories":"inuvik","inverness shire":"highland",
  "invers":"invercargill","inyanga":"nyanga",
  "iocoama":"yokohama","iolotan":"yoloten",
  "ionia nisia":"ionian islands","ionioi nisoi":"ionian islands",
  "ipc":"hanga roa","ipeiros":"epirus",
  "iph":"ipoh","ipira ba":"ipira",
  "ipnaq":"dee ring","ipolysag":"sahy",
  "ipsonas":"ypsonas","iqaluit nunavut":"iqaluit",
  "iqaluktuuttiaq":"cambridge bay","iqt":"iquitos",
  "iquique chile":"iquique","iquitos peru":"iquitos",
  "iquk":"ekuk","iqurmuit":"russian mission",
  "iraclio":"heraklion","iracoubo french guiana":"iracoubo",
  "irak":"iraq","irakleio":"heraklion",
  "iraklio":"heraklion","iraklion":"heraklion",
  "irbhinn":"irvine","irg":"lockhart river",
  "iri":"iksan","irian jaya":"papua",
  "irkoutsk":"irkutsk","irkuck":"irkutsk",
  "irland":"ireland","irlanda":"ireland",
  "irlande":"ireland","irong irong":"iloilo",
  "irrawaddy":"ayeyarwady","iruna":"pamplona",
  "irunea":"pamplona","irvington":"fremont",
  "isa":"mount isa",
  "isabela galapagos":"isabela","isafjord":"isafjordur",
  "isb":"islamabad","isg":"ishigaki",
  "ishigakijima":"ishigaki","isigaki":"ishigaki",
  "isikari":"ishikari","isikawa":"ishikawa",
  "isinnaq":"shungnak","isinomaki":"ishinomaki",
  "isioka":"ishioka","iskandariya":"alexandria",
  "iskece":"xanthi","iskenderiye":"alexandria",
  "iskur":"iskar","isla":"senglea",
  "isla blanca texas":"south padre","isla de chiloe":"chiloe",
  "isla de culebra":"culebra","isla de curazao":"curacao",
  "isla de galvez":"galveston","isla de la juventud":"isle of youth",
  "isla de la pasion":"clipperton","isla de los angeles california":"angel island california",
  "isla de panamao":"biliran","isla de pascua":"easter",
  "isla de pascua chile":"easter","isla de pinos":"isle of youth",
  "isla de puerto rico":"puerto rico","isla de saint cristobal":"saint kitts",
  "isla de vieques":"vieques","isla formosa":"taiwan",
  "isla grande south maiz":"big corn","isla pequena south maiz":"little corn",
  "isla south encanto":"puerto rico","islan dano":"cocos keeling",
  "islanda":"iceland","islande":"iceland",
  "islandia":"iceland","islas baleares":"balearic islands",
  "islas caiman":"cayman islands","islas canarias":"canary islands",
  "islas galapagos":"galapagos","islas galapagos ecuador":"galapagos",
  "islas granadinas":"grenadines","islas juan fernandez":"juan fernandez",
  "islas malvinas":"falkland islands","islas marianas":"mariana islands",
  "islas turcas y caicos":"turks and caicos","islas virgenes":"virgin islands",
  "islas virgenes britanicas":"british virgin islands","isle dauphine":"dauphin",
  "islimiye":"sliven","ismail somoni":"ismoili somoni",
  "ismailiya":"ismailia","ismailiyah":"ismailia",
  "isn":"williston","isna":"esna",
  "isola":"izola","isola d istria":"izola",
  "isp":"islip","ispahan":"isfahan",
  "issy":"issy les moulineaux","istambul":"istanbul",
  "istanboel":"istanbul","istankoy":"kos",
  "istarska":"istria","isthmus slough":"coos bay",
  "isti uma":"baton rouge","istrouma":"baton rouge",
  "istruma":"baton rouge","it amelan":"ameland",
  "it hearrenfean":"heerenveen","itabasi":"itabashi",
  "itacoatiara am":"itacoatiara","itaewondong":"itaewon",
  "itajai sc":"itajai","italia":"italy",
  "italie":"italy","italien":"italy",
  "itapema sc":"itapema","itay el barud":"itay al barud",
  "ith":"ithaca","itihara":"ichihara",
  "itikawa":"ichikawa","itikawamisato":"ichikawamisato",
  "itikikusikino":"ichikikushikino","itinohe":"ichinohe",
  "itinomiya":"ichinomiya","itinoseki":"ichinoseki",
  "itm":"osaka","ito":"hilo",
  "itosima":"itoshima","itu aba":"taiping",
  "ituaba":"taiping","itukusima":"itsukushima",
  "itzcuintlan":"escuintla","iue":"alofi",
  "iuzhno sakhalinsk":"yuzhno sakhalinsk","iv california":"isla vista california",
  "ivangrad":"berane","ivano frankivska":"ivano frankivsk",
  "ivano frankovsk":"ivano frankivsk","ivanovskaya":"ivanovo",
  "ivc":"invercargill","ivggu":"skjervoy",
  "ivigtut":"ivittuut","ivisaappaat":"ambler",
  "ivoorkust":"ivory coast","iwantja":"indulkana",
  "iwashiro":"fukushima","iwatuki":"iwatsuki",
  "iwikatea":"balclutha","iwk":"iwakuni",
  "ixc":"chandigarh","iximche":"tecpan guatemala",
  "izmit":"kocaeli","izo":"izumo",
  "iztapalapan":"iztapalapa","izucar de matamoros":"izucar",
  "izumiotu":"izumiotsu","jabal ali":"jebel ali",
  "jaboatao dos guararapes pe":"jaboatao dos guararapes","jac":"jackson",
  "jacarta":"jakarta","jack london square":"oakland",
  "jackson creek":"medford","jackson hole":"jackson",
  "jackson mississippi":"jackson","jackson tn":"jackson",
  "jacksonville fl":"jacksonville","jacmel haiti":"jacmel",
  "jacobstadt":"jekabpils","jadotville":"likasi",
  "jaeundo":"jaeun","jagerndorf":"krnov",
  "jahkamahkke":"jokkmokk","jakarta central":"central jakarta",
  "jakarta east":"east jakarta","jakarta north":"north jakarta",
  "jakarta pusat":"central jakarta","jakarta south":"south jakarta",
  "jakarta west":"west jakarta","jakbar":"west jakarta",
  "jakmel":"jacmel","jakobshavn":"ilulissat",
  "jakobstad":"pietarsaari","jakobstadt":"jekabpils",
  "jakpus":"central jakarta","jaksel":"south jakarta",
  "jaktim":"east jakarta","jakuck":"yakutsk",
  "jakut":"north jakarta","jakutsk":"yakutsk",
  "jalapa":"xalapa","jalapa de enriquez":"xalapa",
  "jalapa veracruz":"xalapa","jaleeb":"jleeb al shuyoukh",
  "jaleswor":"jaleshwar","jamaika":"jamaica",
  "jamaique":"jamaica","jambinu":"geraldton",
  "jambol":"yambol","jamena":"ndjamena",
  "james galapagos":"santiago","jammu kashmir":"jammu and kashmir",
  "jampa":"joao pessoa","jamtlands":"jamtland",
  "jan":"jackson","jan zur":"janzour",
  "janakpurdham":"janakpur","jandubah":"jendouba",
  "jangangu":"jangan","jangheunggun":"jangheung",
  "jangseonggun":"jangseong","jangsugun":"jangsu",
  "janina":"ioannina","janiszki":"joniskis",
  "janjanbureh":"janjangbureh","janov":"genoa",
  "janzur":"janzour","japan sea":"sea of japan",
  "japao":"japan","japon":"japan",
  "jarash":"jerash","jarba":"djerba",
  "jardin de la republica":"saint miguel de tucuman","jarjis":"zarzis",
  "jartum":"khartoum","jassy":"iasi",
  "jatra bari":"jatrabari","jatujak":"chatuchak",
  "jaunde":"yaounde","jav":"ilulissat",
  "jawa":"java","jawa central":"central java",
  "jawa east":"east java","jawa west":"west java",
  "jax":"jacksonville","jayawardenapura":"sri jayawardenepura kotte",
  "jb":"johor bahru","jbail":"byblos",
  "jbeil":"byblos","jbr":"jumeirah beach residence",
  "jdh":"jodhpur","jean erette":"jeanerette",
  "jecheonsi":"jecheon","jeda":"jeddah",
  "jedda":"jeddah","jedo":"tokyo",
  "jeffreysbaai":"jeffreys bay","jehol":"chengde",
  "jeju do":"jeju","jejudo":"jeju",
  "jejusi":"jeju","jelalabad":"jalalabad",
  "jelisowo":"yelizovo","jemaa el fnaa":"jamaa el fna",
  "jemen":"yemen","jemmapes":"azzaba",
  "jemulpo":"incheon","jen ai":"renai",
  "jen te":"rende","jen wu":"renwu",
  "jenai":"renai","jencoomercha":"macleay island",
  "jenne":"djenne","jennings antigua":"jennings",
  "jente":"rende","jenwu":"renwu",
  "jeollabuk do":"jeollabuk","jeollabukdo":"jeollabuk",
  "jeollanam do":"jeollanam","jeollanamdo":"jeollanam",
  "jeomchonsi":"jeomchon","jeonbuk":"jeollabuk",
  "jeonbukdo":"jeollabuk","jeongeupsi":"jeongeup",
  "jeongseongun":"jeongseon","jeonjusi":"jeonju",
  "jeonnam":"jeollanam","jeonnamdo":"jeollanam",
  "jerba":"djerba","jeremie haiti":"jeremie",
  "jersitz":"jezyce","jerusalen":"jerusalem",
  "jeruzalem":"jerusalem","jesselton":"kota kinabalu",
  "jessore":"jashore","jeungpyeonggun":"jeungpyeong",
  "jewe":"johvi",
  "jeziorosy":"zarasai","jfk":"new york",
  "jhanghua":"changhua","jhenaidaha":"jhenaidah",
  "jhm":"kapalua","jhonghe":"zhonghe",
  "jhongjheng":"zhongzheng","jhongli":"zhongli",
  "jhongliao":"zhongliao","jhongpu":"zhongpu",
  "jhongshan":"zhongshan","jhongsi":"zhongxi",
  "jhs":"sisimiut","jhuangwei":"zhuangwei",
  "jhubei":"zhubei","jhuci":"zhuqi",
  "jhudong":"zhudong","jhunan":"zhunan",
  "jhushan":"zhushan","jhutang":"zhutang",
  "jhutian":"zhutian","ji long":"keelung",
  "jia li":"jiali","jia yi":"chiayi",
  "jiang jun":"jiangjun","jiangjyun":"jiangjun",
  "jianshih":"jianshi","jiaosi":"jiaoxi",
  "jiasian":"jiaxian","jiayi":"chiayi",
  "jibatang":"calbayog","jibuti":"djibouti",
  "jiddah":"jeddah","jiellevare":"gallivare",
  "jiellevarre":"gallivare","jigatala":"jigatola",
  "jihchao":"rizhao","jihocesky":"south bohemian",
  "jihomoravsky":"south moravian","jihyuehtan":"sun moon lake",
  "jiigurru":"lizard","jijal":"jijel",
  "jijil":"jijel","jilong":"keelung",
  "jilongpo":"kuala lumpur","jin cheng":"jincheng",
  "jin hu":"jinhu","jin men":"kinmen",
  "jin ning":"jinning","jin sha":"jinsha",
  "jin shan":"jinshan","jincheongun":"jincheon",
  "jindodo":"jindo","jindogun":"jindo",
  "jinfong":"jinfeng","jinhaegu":"jinhae",
  "jinhaesi":"jinhae","jinjusi":"jinju",
  "jinkalmu":"mossman gorge","jinmen":"kinmen",
  "jinsen":"incheon","jioufen":"jiufen",
  "jiouru":"jiuru","jirba":"djerba",
  "jirbah":"djerba","jiu fen":"jiufen",
  "jiulong":"kowloon","jiyuugaoka":"jiyugaoka",
  "jizak":"jizzakh","jizan":"jazan",
  "jizni australie":"south australia","jizzax":"jizzakh",
  "jju":"qaqortoq","jkt":"jakarta",
  "jln":"joplin","jlr":"jabalpur",
  "jm road":"jangli maharaj road","jnb":"johannesburg",
  "jnu":"juneau","joal":"joal fadiouth",
  "joanesburgo":"johannesburg","joao belo":"xai xai",
  "joao pessoa pb":"joao pessoa","joburg":"johannesburg",
  "joetu":"joetsu","jogja":"yogyakarta",
  "jogjakarta":"yogyakarta","johannesburgo":"johannesburg",
  "johannisburg":"pisz","johetsu":"joetsu",
  "johore bahru":"johor bahru","johsoh":"joso",
  "joinville sc":"joinville","jokohama":"yokohama",
  "jonckers land":"yonkers","jongnogu":"jongno",
  "jonkopings":"jonkoping","jooetsu":"joetsu",
  "joonan":"jonan","joosoo":"joso",
  "jootoo":"joto","jooyoo":"joyo",
  "joppa":"jaffa","jordania":"jordan",
  "jordanie":"jordan","jordanien":"jordan",
  "joshu":"gunma","jouetsu":"joetsu",
  "jounan":"jonan","joushuu":"gunma",
  "jousou":"joso","joutou":"joto",
  "jouyou":"joyo","jovel":"saint cristobal de las casas",
  "jozi":"johannesburg","jp boston":"jamaica plain",
  "jp nagar":"jayaprakash narayan nagar","jrh":"jorhat",
  "ju guang":"juguang","juanita":"kirkland",
  "juarez chihuahua":"juarez","juazeiro do north ce":"juazeiro do north",
  "jubada dhexe":"middle juba","jubada hoose":"lower juba",
  "jubayl":"byblos","jubbada dhexe":"middle juba",
  "jubbada hoose":"lower juba","jubbaland":"jubaland",
  "jubbulpore":"jabalpur","jubeiha":"jubaiha",
  "jubileehills":"jubilee hills","juei fang":"ruifang",
  "jueifang":"ruifang","jueisuei":"ruisui",
  "jugovzhodna slovenija":"southeast slovenia","juifang":"ruifang",
  "juisui":"ruisui","juiz de fora mg":"juiz de fora",
  "juliaca peru":"juliaca","julianehaab":"qaqortoq",
  "julianehab":"qaqortoq","julienfeld":"julianov",
  "jullundur":"jalandhar","jumna":"yamuna",
  "jumullong manglo":"mount jumullong manglo","jundiai sp":"jundiai",
  "jundubah":"jendouba","juneau alaska":"juneau",
  "jungbunzlau":"mlada boleslav","jungchang":"rongchang",
  "jungnanggu":"jungnang","jungwongu":"jungwon",
  "juniyah":"jounieh","junub as sudan":"south sudan",
  "jurbel":"diourbel","jurborg":"jurbarkas",
  "jurupa california":"riverside california","juusoh":"juso",
  "juusou":"juso","juzhno sachalinsk":"yuzhno sakhalinsk",
  "juzna australia":"south australia","jvc":"jumeirah village circle",
  "jvt":"jumeirah village triangle","jyekundo":"yushu",
  "jylland":"jutland","jyuguang":"juguang",
  "k benhavn":"copenhagen","ka aawa":"kaaawa",
  "ka gi":"chiayi","ka ngi":"chiayi",
  "ka roimata o hine hukatere":"franz josef glacier","ka tiritiri o te moana":"southern alps",
  "ka tu waewae o tu":"secretary island","kaachxana aakw":"wrangell",
  "kaachxana akw":"wrangell","kaaguasu":"caaguazu",
  "kaahda":"kahda","kaahka":"kaka",
  "kaanapali maui":"kaanapali","kaapstad":"cape",
  "kabanaki":"kabangaki","kabardino balkariya":"kabardino balkaria",
  "kabol":"kabul","kaboul":"kabul",
  "kabultur":"caboolture","kabylie":"kabylia",
  "kachan":"kashan","kachchh":"kutch",
  "kadesquit":"bangor","kadhego":"saibai",
  "kadhimiyah":"al kadhimiya","kadiak":"kodiak",
  "kadikeuy":"kadikoy","kaduqli":"kadugli",
  "kadyks":"cadiz","kaeb":"kep",
  "kaebong":"gaebong","kaegun":"gaegun",
  "kaehwa":"gaehwa","kaenbeora":"canberra",
  "kaepo":"gaepo","kaewieng":"kavieng",
  "kafagway":"baguio","kaffa":"feodosia",
  "kafr ash shaykh":"kafr el sheikh","kafr az zayyat":"kafr el zayat",
  "kagamiisi":"kagamiishi","kagay an":"cagayan de oro",
  "kagi":"chiayi","kagosima":"kagoshima",
  "kahbamitue":"colville lake","kahire":"cairo",
  "kahului hawaii":"kahului","kaihinaki":"moeraki boulders",
  "kaijo":"kaesong","kaikarae":"kaikorai",
  "kaikiekie":"bradshaw sound","kailua hawaii":"kailua",
  "kaioruru":"church bay","kairo":"cairo",
  "kaishu":"haeju","kaitans":"kaitaa",
  "kaitara":"kaaitara","kaitira":"east entry pt",
  "kajana":"kajaani","kajanaland":"kainuu",
  "kakarvitta":"kakarbhitta","kal":"kalgoorlie",
  "kalaallit nunaat":"greenland","kalaat mgouna":"kelaat mgouna",
  "kalaba":"calabar","kalama":"johnston atoll",
  "kalare":"lachlan river","kalas":"galati",
  "kalemyo":"kalay","kalgan":"zhangjiakou",
  "kalhyon":"galhyeon","kalifornien":"california",
  "kalimantan central":"central kalimantan","kalimantan east":"east kalimantan",
  "kalimantan north":"north kalimantan","kalimantan south":"south kalimantan",
  "kalimantan west":"west kalimantan","kalinin":"tver",
  "kaliningradskaya":"kaliningrad","kalisch":"kalisz",
  "kalispel":"kalispell","kalithea":"kallithea",
  "kalkandelen":"tetovo","kalkbaai":"kalk bay",
  "kalkutta":"kolkata","kalmykiya":"kalmykia",
  "kalookan":"caloocan","kalopanayiotis":"kalopanagiotis",
  "kaltern":"caldaro","kaltjiti":"fregon",
  "kaltukatjara":"docker river","kalum":"kaloum",
  "kaluzhskaya":"kaluga","kalyaninagar":"kalyani nagar",
  "kalyub":"qalyub","kamaisi":"kamaishi",
  "kamakou":"east molo kai volcano","kamanc":"sremska kamenica",
  "kamau taurua":"quarantine","kamay":"botany bay",
  "kamberra":"canberra","kamberri":"canberra",
  "kambodscha":"cambodia","kamchatskiy":"kamchatka",
  "kamchon":"gamcheon","kamerun":"cameroon",
  "kami furano":"kamifurano","kami kitayama":"kamikitayama",
  "kami shihoro":"kamishihoro","kamieniec podolski":"kamianets podilskyi",
  "kamigyoo":"kamigyo","kamigyou":"kamigyo",
  "kamihurano":"kamifurano","kamiiti":"kamiichi",
  "kamikatu":"kamikatsu","kamikosiki":"kamikoshiki",
  "kaminaljuyu":"guatemala","kamishli":"qamishli",
  "kamisihoro":"kamishihoro","kamizima":"kamijima",
  "kamjenica":"chemnitz","kamjon":"gamjeon",
  "kamloops bc":"kamloops","kampen helsinki":"kamppi",
  "kampong baru":"kampung baru","kampong som":"sihanoukville",
  "kampsbaai":"camps bay","kampung admiralty":"kampong admiralty",
  "kampung bahru":"kampong bahru","kampung bharu":"kampung baru",
  "kampung glam":"kampong glam","kampung ubi":"kampong ubi",
  "kamuela":"waimea","kamuela hawaii":"waimea",
  "kamuriwai":"arrowtown","kanadesaga":"geneva ny",
  "kanaky":"new caledonia","kanam":"ganam",
  "kanamaluka":"launceston","kanberra":"canberra",
  "kanburi":"kanchanaburi","kanchow":"ganzhou",
  "kandavu":"kadavu","kane ohe":"kaneohe",
  "kanemilohai":"french fri street shoals","kaneohe hawaii":"kaneohe",
  "kanesville":"council bluffs","kaneville":"council bluffs",
  "kang shan":"gangshan","kangbuk":"gangbuk",
  "kangbukgu":"gangbuk","kangchon":"gangcheon",
  "kangdong":"gangdong","kangdonggu":"gangdong",
  "kangerdlugssuaq":"kangerlussuaq","kanghwa":"ganghwa",
  "kanghwado":"ganghwa","kanghwagun":"ganghwa",
  "kangi":"chiayi","kangiqliniq":"rankin inlet",
  "kangiqtugaapik":"clyde river","kangirliniq":"rankin inlet",
  "kangirnaq":"kongiganak","kangjin":"gangjin",
  "kangjingun":"gangjin","kangkar":"sengkang",
  "kangnam":"gangnam","kangnamgu":"gangnam",
  "kangneung":"gangneung","kangnung":"gangneung",
  "kangnungsi":"gangneung","kangshan":"gangshan",
  "kangso":"gangseo","kangsogu":"gangseo",
  "kangting":"kangding","kangwon":"gangwon",
  "kangwon do":"gangwon","kangwondo":"gangwon",
  "kanibadam":"konibodom","kanikeli":"kani keli",
  "kaniq":"buckland","kankabatok":"tacloban",
  "kanko":"hamhung","kanlurang mindoro":"occidental mindoro",
  "kanonzi":"kanonji","kanpeila":"canberra",
  "kanpezu":"campezo","kansas missouri":"kansas",
  "kansu":"gansu","kanting":"kanding",
  "kantipur":"kathmandu","kantoh":"kanto",
  "kantoo":"kanto",
  "kantou":"kanto","kantze":"garze",
  "kao hsiung":"kaohsiung","kaolan":"gaolan",
  "kaoshu":"gaoshu","kaoshung":"kaohsiung",
  "kap dan":"kulusuk","kap verde":"cape verde",
  "kapadokya":"cappadocia","kapanga":"coromandel",
  "kapara te hau":"lake grassmere","kapchagay":"qonaev",
  "kapinga":"kapingamarangi","kapiri":"kapiri mposhi",
  "kapolei hawaii":"kapolei","kapstadt":"cape",
  "kapsukas":"marijampole","kapsztad":"cape",
  "kapverdische inseln":"cape verde","kapyong":"gapyeong",
  "kapyonggun":"gapyeong","karabalta":"kara balta",
  "karachayevo cherkesiya":"karachay cherkessia","karaez":"carhaix",
  "karaferye":"veria","karagandy":"karaganda",
  "karakorum":"kharkhorin","karanema":"havelock north",
  "karang pilang":"karangpilang","karangtengah":"karang central",
  "karasjohka":"karasjok","karatu":"karatsu",
  "kareliya":"karelia","karen":"kayin",
  "karenko":"hualien","karenni":"kayah",
  "karewa":"gannet","karfreit":"kobarid",
  "karjaa":"karis","karl marx stadt":"chemnitz",
  "karleby":"kokkola","karlkurla":"kalgoorlie",
  "karlovacka":"karlovac","karlovarsky":"carlsbad",
  "karlovy vary":"carlsbad","karlsbad":"carlsbad",
  "karlsburg":"alba iulia","karlstadt":"karlovac",
  "karlu karlu":"devils marbles","karmuz":"karmooz",
  "karnag":"carnac","karnten":"carinthia",
  "karolinenthal":"karlin","karolinki vilnius":"karoliniskes",
  "karolyfalu":"karlova ves","karpfen":"krupina",
  "karrawirra pari":"river torrens","karshi":"qarshi",
  "karta":"kangaroo","karta pintingga":"kangaroo",
  "karwin":"karvina","kasai central":"central kasai",
  "kasai oriental":"east kasai","kasala":"kassala",
  "kasamatu":"kasamatsu","kasan":"kazan",
  "kaschau":"kosice","kaschmir":"kashmir",
  "kashing":"jiaxing",
  "kasihara":"kashihara","kasima":"kashima",
  "kasiwa":"kashiwa","kasiwara":"kashiwara",
  "kasiwazaki":"kashiwazaki",
  "kasko":"kaskinen",
  "kassa":"kosice","kassigluq":"kasigluk",
  "kastamuni":"kastamonu","kastelbell tschars":"castelbello ciardes",
  "kastell briant":"chateaubriant","kastellin":"chateaulin",
  "kastelruth":"castelrotto","kat":"kaitaia",
  "kataka":"cuttack","katar":"qatar",
  "katasina":"katashina","katerine":"katerini",
  "katherine gorge":"nitmiluk","kathiawar":"saurashtra",
  "katima":"katima mulilo","katimugang kamarines":"camarines south",
  "katmandou":"kathmandu","katmandu":"kathmandu",
  "kattaqorgon":"kattakurgan","kattowitz":"katowice",
  "katuragi":"katsuragi","katurao":"katsurao",
  "katusika":"katsushika","katuura":"katsuura",
  "katuyama":"katsuyama","katyaak":"kiana",
  "kauamwmwe":"kauamwemwe","kaulung":"kowloon",
  "kaumira":"mount nimrod","kauno":"kaunas",
  "kauo":"laysan","kaustby":"kaustinen",
  "kavalla":"kavala","kavre":"kavrepalanchok",
  "kaw ka reik":"kawkareik","kawaguti":"kawaguchi",
  "kawanisi":"kawanishi","kawati":"kawachi",
  "kawatinagano":"kawachinagano","kawatiri":"westport",
  "kawauti":"kawauchi","kawazima":"kawajima",
  "kawerak":"seward peninsula","kawhitu":"stanley",
  "kawlax":"kaolack","kawran bazar":"karwan bazar",
  "kawsmouth":"kansas","kawthoung":"kawthaung",
  "kayang":"gayang","kayasan":"gayasan",
  "kaying":"meizhou","kaysone phomvihane":"savannakhet",
  "kazajistan":"kazakhstan","kazbegi":"stepantsminda",
  "kazhakuttam":"kazhakkoottam","kazlowa ruda":"kazlu ruda",
  "kazusa":"chiba","kazvin":"qazvin",
  "kbr":"kota bharu","kbv":"krabi",
  "kbz":"kaikoura","kck":"kansas",
  "kcmo":"kansas","kcz":"kochi",
  "kdalkitnu":"talkeetna","kdi":"kendari",
  "kdu":"skardu","ke lang":"keelung",
  "kealakekua hawaii":"kealakekua","keamari":"kemari",
  "kearny mesa":"saint diego","kebajoran baroe":"kebayoran baru",
  "kebajoran lama":"kebayoran lama","kebec":"quebec",
  "kebondjeruk":"kebon jeruk","kecoughtan":"hampton",
  "kedumba":"katoomba","kee lung":"keelung",
  "keeling":"cocos keeling","keex":"kake",
  "kefallonia":"kefalonia","kefamenanoe":"kefamenanu",
  "keflavik":"reykjanesbaer","keijo":"seoul",
  "keikido":"gyeonggi","keishohokudo":"gyeongsangbuk",
  "keishonando":"gyeongsangnam","keix":"kake",
  "keizan":"hyesan","kekionga":"fort wayne",
  "kekionga indiana":"fort wayne indiana","kelaat sraghna":"kelaa sraghna",
  "kelamayi":"karamay","kelang":"klang",
  "kelapagading":"kelapa gading","kella":"kellerberrin",
  "kelliwik":"callington","kelmy":"kelmscott",
  "kelowna bc":"kelowna","kelowna british columbia":"kelowna",
  "kelung":"keelung","kemajoran":"kemayoran",
  "kemerovskaya":"kemerovo","kemins":"nikumaroro",
  "kemkemelay":"vancouver","kempenfeldt":"barrie",
  "kemper":"quimper","kemperle":"quimperle",
  "kemptonpark":"kempton park","kemureti":"cambridge",
  "ken ding":"kenting","ken ting":"kenting",
  "kenai alaska":"kenai","kenai peninsula alaska":"kenai peninsula",
  "kenbuti":"kenbuchi","kending":"kenting",
  "kendujhar":"keonjhar","kenduskeag":"bangor",
  "kenia":"kenya","kennydale":"renton",
  "kent valley":"kent","kentriki makedonia":"central macedonia",
  "kepa kurl":"esperance","kephissia":"kifisia",
  "kepulauan cocos":"cocos keeling","kepulauan riau":"riau",
  "keralam":"kerala","keramikos":"kerameikos",
  "kerbala":"karbala","kerbela":"karbala",
  "kercova":"kicevo","keriri":"hammond",
  "kerkyra":"corfu","kern island california":"bakersfield california",
  "kernow":"cornwall","kervo":"kerava",
  "keryneia":"kyrenia","kerynia":"kyrenia",
  "keryong":"gyeryong","keryongsan":"gyeryongsan",
  "keryongsi":"gyeryong","keski suomi":"central finland",
  "kesmark":"kezmarok","keson":"quezon",
  "ketchikan alaska":"ketchikan","ketchikan gateway alaska":"ketchikan gateway",
  "keulen":"cologne","keystone":"pennsylvania",
  "kezdivasarhely":"targu secuiesc","kgari":"fraser",
  "kgc":"kingscote","kgf":"karaganda",
  "kgi":"kalgoorlie","khabarovskiy":"khabarovsk",
  "khafji":"al khafji","khagrachari":"khagrachhari",
  "khairan":"al khairan","khakasiya":"khakassia",
  "khamis mushayt":"khamis mushait","khammuan":"khammouane",
  "khammuane":"khammouane","khan younis":"khan yunis",
  "khanty mansiisk":"khanty mansiysk","khanuul":"khan uul",
  "khapoo":"saint clara","kharbin":"harbin",
  "kharkivska":"kharkiv","kharkov":"kharkiv",
  "kharput":"harput","khartoem":"khartoum",
  "khartum":"khartoum","khd":"khorramabad",
  "khemarak phoumin":"koh kong","khersonska":"kherson",
  "khh":"kaohsiung","khi":"karachi",
  "khilgao":"khilgaon","khios":"chios",
  "khmelnitsky":"khmelnytskyi","khmelnytska":"khmelnytskyi",
  "khn":"nanchang","khodjent":"khujand",
  "khojand":"khujand","khokand":"kokand",
  "khonkaen":"khon kaen","khorasan north":"north khorasan",
  "khorasan south":"south khorasan","khorat":"nakhon ratchasima",
  "khorfakkan":"khor fakkan","khorog":"khorugh",
  "khotan":"hotan","khowst":"khost",
  "khunayfirah":"khenifra","khuree":"ulaanbaatar",
  "khuribga":"khouribga","khurmah":"al khurmah",
  "khuzistan":"khuzestan","khv":"khabarovsk",
  "khwopa":"bhaktapur","khyrdalan":"khirdalan",
  "kiachta":"kyakhta","kiakhta":"kyakhta",
  "kiamusi":"jiamusi","kiangsi":"jiangxi",
  "kiangsu":"jiangsu","kiayi":"chiayi",
  "kiberen":"quiberon","kibityuo":"kibichuo",
  "kibris":"cyprus","kibungo":"ngoma",
  "kibuye":"karongi","kibuye rwanda":"karongi",
  "kichxaan":"ketchikan","kidimagha":"guidimaka",
  "kidugawa":"kizugawa","kiejdany":"kedainiai",
  "kielau gdynia":"chylonia","kielen":"kehlen",
  "kiev":"kyiv","kiew":"kyiv",
  "kihei hawaii":"kihei","kihung":"giheung",
  "kihunggu":"giheung","kiirun":"keelung",
  "kijang":"gijang","kijanggun":"gijang",
  "kijev":"kyiv","kijow":"kyiv",
  "kikiktagruk":"kotzebue","kikuti":"kikuchi",
  "kilani cyprus":"koilani","kilauea hawaii":"kilauea",
  "kildong":"gildong","kiley ranch":"sparks",
  "kilimandjaro":"kilimanjaro","kilipasi":"kiribati",
  "kim mng":"kinmen","kimchon":"gimcheon",
  "kimchonsi":"gimcheon","kimhae":"gimhae",
  "kimhaesi":"gimhae","kimins":"nikumaroro",
  "kimitu":"kimitsu","kimje":"gimje",
  "kimjesi":"gimje","kimmng":"kinmen",
  "kimmun":"kinmen","kimobetu":"kimobetsu",
  "kimotuki":"kimotsuki","kimpo":"gimpo",
  "kimposi":"gimpo","kimsan":"jinshan",
  "kin":"kingston","kin men":"kinmen",
  "kinchafoonee":"webster","kinderhook":"camden",
  "king maryut":"king mariout","king mountain":"bellingham",
  "king williams":"qonce","kingegan":"wales",
  "kingmen":"jingmen","kings canyon":"watarrka",
  "kings highway":"medford","kings mill":"gilbert",
  "kingsmill":"gilbert","kingsmills":"gilbert",
  "kingston jamaica":"kingston","kingston ontario":"kingston",
  "kingston upon hull":"hull","kingstown dublin":"dun laoghaire",
  "kingstown saint vincent":"kingstown","kinigin":"wales",
  "kinjarling":"albany","kinlani":"flagstaff",
  "kinmon":"kinmen","kinosao sipi":"norway house",
  "kinosoo":"cold lake","kinshichou":"kinshicho",
  "kinszasa":"kinshasa","kiondroghad":"onchan",
  "kione droghad":"onchan","kiongliau":"gongliao",
  "kioto":"kyoto","kipsbergen":"rhinebeck",
  "kipseli":"kypseli","kipukkak":"postville",
  "kir sehir":"kirsehir","kircaali":"kardzhali",
  "kirchholm":"salaspils","kirghizia":"kyrgyzstan",
  "kirgizia":"kyrgyzstan","kiribas":"kiribati",
  "kiribasi":"kiribati","kiribass":"kiribati",
  "kiribat":"kiribati","kiribato":"kiribati",
  "kirikirikatata":"mount cook range","kirikiriroa":"hamilton",
  "kirin":"jilin","kirisima":"kirishima",
  "kirisimasi":"christmas island","kiritimati":"christmas island",
  "kirk kilise":"kirklareli","kirovabad":"ganja",
  "kirovakan":"vanadzor","kirovograd":"kropyvnytskyi",
  "kirovohradska":"kropyvnytskyi","kirovskaya":"kirov",
  "kirriri":"hammond","kirun":"keelung",
  "kisalfold":"little hungarian plain","kisasi":"kisaasi",
  "kisbacs":"baciu","kishinev":"chisinau",
  "kishorganj":"kishoreganj","kishu":"wakayama",
  "kishuu":"wakayama","kisi":"jixi",
  "kisinev":"chisinau","kisinyov":"chisinau",
  "kisiwada":"kishiwada","kismaayo":"kismayo",
  "kismarton":"eisenstadt","kissi dougou":"kissidougou",
  "kissidugu":"kissidougou","kistahpinanihk":"prince albert",
  "kistapinanihk":"prince albert","kistreberzh":"questembert",
  "kiszyniow":"chisinau","kitahirosima":"kitahiroshima",
  "kitakyushuu":"kitakyushu","kitakyusyu":"kitakyushu",
  "kitakyuushuu":"kitakyushu","kitasiobara":"kitashiobara",
  "kitazima":"kitajima","kitchener ontario":"kitchener",
  "kitchxaan":"ketchikan","kitega":"gitega",
  "kitijoji":"kichijoji","kitob":"kitab",
  "kitsap washington":"kitsap","kitu":"quito",
  "kituki":"kitsuki","kityang":"jieyang",
  "kiukiang":"jiujiang","kiustendil":"kyustendil",
  "kivaliniq":"kivalina","kix":"osaka",
  "kiyosumishirakawa":"kiyosumi shirakawa","kizad":"khalifa industrial zone",
  "kizanlik":"kazanlak","kjipuktuk":"halifax",
  "kjp":"zamami","kk":"kota kinabalu",
  "kk nagar":"kalaignar karunanidhi nagar","kke":"kerikeri",
  "kkj":"kitakyushu","kko":"kaikohe",
  "kkr":"kaukura","klaipedos":"klaipeda",
  "klajpeda":"klaipeda","klaksvig":"klaksvik",
  "klamath hills":"klamath falls","klamath reservation oregon":"klamath indian",
  "klausen":"chiusa","klausenburg":"cluj napoca",
  "klein brakrivier":"little brak river","klein katz":"maly kack",
  "kleinburg wroclaw":"borek","klian pauh":"taiping",
  "klierf":"clervaux","klina":"kline",
  "kloengkoeng":"klungkung","klong toey":"khlong toei",
  "kmi":"miyazaki","kmj":"kumamoto",
  "kmq":"komatsu","knh":"kinmen",
  "knik anchorage":"anchorage","knowledge park dubai":"dubai knowledge park",
  "knox henderson":"dallas","knoxville tn":"knoxville",
  "kns":"king island","knx":"kununurra",
  "ko bulawayo":"bulawayo","ko hiong":"kaohsiung",
  "ko phangan":"phangan","ko tao":"tao",
  "koa":"kailua kona","koartak":"quaqtaq",
  "kob":"kobuk","koba":"fitzroy island",
  "kobayasi":"kobayashi","kobdo":"khovd",
  "kobenhavn":"copenhagen","kobrin":"kobryn",
  "kobylis":"kobylisy","kocani":"kochani",
  "koch bihar":"cooch behar","kochang":"gochang",
  "kochok":"gocheok","kodan":"copenhagen",
  "kodiak alaska":"kodiak","koedoes":"kudus",
  "koeln":"cologne","koepang":"kupang",
  "koesan":"goesan","koesangun":"goesan",
  "koeta":"kuta","koetaradja":"banda aceh",
  "kogendo":"gangwon","koh chang":"ko chang",
  "koh jum":"jum","koh kut":"kut",
  "koh lanta":"lanta","koh lipe":"lipe",
  "koh mak":"mak","koh muk":"muk",
  "koh phangan":"ko pha ngan","koh phi phi":"ko phi phi",
  "koh rok":"rok","koh rong":"rong",
  "koh samet":"samet","koh samui":"samui",
  "koh tao":"tao","koh tral":"phu quoc",
  "koh yao":"yao","kohaihai":"gillespies pt",
  "kohatupapa":"ranfurly bay","kohbe":"kobe",
  "kohchi":"kochi","kohelepelepe":"koko head",
  "kohemalamalama":"kahoolawe","kohfu":"kofu",
  "kohgiluyeh va boyer ahmad":"kohgiluyeh and boyer ahmad","kohiong":"kaohsiung",
  "kohiung":"kaohsiung","kohkong":"koh kong",
  "kohsai":"kosai","kohshu":"koshu",
  "kohtoh":"koto","kohu":"kofu",
  "kohung":"goheung","kohunggun":"goheung",
  "kohurau":"kurow","koindrim":"the doughboys",
  "koj":"kagoshima","koje":"geoje",
  "kojedo":"geoje","kojesi":"geoje",
  "kokchetav":"kokshetau","kokiraki":"the doughboy",
  "koklax":"kauklahti","kokowhai":"turners bay",
  "kokson":"gokseong","koksong":"gokseong",
  "koksonggun":"gokseong","kokubunzi":"kokubunji",
  "kokura north":"kokurakita","kokura south":"kokuraminami",
  "kolaka north":"north kolaka","kolamba":"colombo",
  "kolarovgrad":"shumen","kolberg":"kolobrzeg",
  "kolikata":"kolkata","kolin nad rynem":"cologne",
  "kolmar":"colmar","koln":"cologne",
  "kolozsvar":"cluj napoca","kolumbien":"colombia",
  "kom hamada":"kom hamadah","koma tou yialou":"kumyali",
  "komarom":"komarno","komasi":"kumasi",
  "komatu":"komatsu","komatusima":"komatsushima",
  "kombo saint mary":"west coast","komborn":"combourg",
  "komdan":"geomdan","komen":"comines",
  "komoren":"comoros","komori":"comoros",
  "komorn":"komarno","komotau":"chomutov",
  "komotene":"komotini","kompong cham":"kampong cham",
  "kompong chhnang":"kampong chhnang","kompong som":"sihanoukville",
  "kompong speu":"kampong speu","kompong thom":"kampong thom",
  "komrat":"comrat","komsomolsk":"komsomolsk on amur",
  "komsomolsk na amure":"komsomolsk on amur","komun":"geomun",
  "komundo":"geomun","kona hawaii":"kailua kona",
  "konakri":"conakry","konayev":"qonaev",
  "kondoz":"kunduz","konewongener":"mount horror",
  "kongdo":"gongdo","konghang":"gonghang",
  "kongju":"gongju","kongjusi":"gongju",
  "kongmoon":"jiangmen","kongnung":"gongneung",
  "kongo":"congo","koniggratz":"hradec kralove",
  "konigsaal":"zbraslav","konigsberg":"kaliningrad",
  "konigsberg in der neumark":"chojna","konigsfeld":"kralovo pole",
  "konigshutte":"chorzow","konk kerne":"concarneau",
  "konni":"birni north konni","konsi":"guanxi",
  "konstantinopel":"istanbul","konstanza":"constanta",
  "kontum":"kon tum","konye urgench":"kunya urgench",
  "konyim":"guanyin","koochi":"kochi",
  "koofu":"kofu","koohbe":"kobe",
  "koohoku":"kohoku","koojay":"coogee",
  "koosai":"kosai","kooshu":"koshu",
  "kootenai idaho":"kootenai","kootoo":"koto",
  "kootznoowoo":"admiralty island alaska","kooweerup":"koo wee rup",
  "kopcseny":"kittsee","kopeisk":"kopeysk",
  "kopengachi":"copenhagen","kopenhag":"copenhagen",
  "kopenhaga":"copenhagen","kopenhagen":"copenhagen",
  "kopetdag":"kopet dag","kopreinitz":"koprivnica",
  "koprivnicko krizevacka":"koprivnica krizevci","koputai":"pt chalmers",
  "kopuwai":"old man range","korat":"nakhon ratchasima",
  "korcha":"korce","kordoba":"cordoba",
  "koregaonpark":"koregaon park","korfoe":"corfu",
  "korfu":"corfu","korinthos":"corinth",
  "kormocbanya":"kremnica","korois":"koroinen",
  "korolyov":"korolev","koromo":"toyota",
  "kororareka":"russell","korosmezo":"yasinia",
  "korsholm":"mustasaari","korsou":"curacao",
  "kortrijk":"courtrai","koryong":"goryeong",
  "koryonggun":"goryeong","koschirz":"kosire",
  "koshukavak":"krumovgrad","koshun":"hengchun",
  "kosicky":"kosice","kosigaya":"koshigaya",
  "kosikizima":"koshikijima","kosimizu":"koshimizu",
  "koslin":"koszalin","kosong":"goseong",
  "kosovo polje":"fushe kosova","kosovska kamenica":"kamenica",
  "kosovska mitrovica":"mitrovica","kosoy":"saint diego",
  "kostendil":"kyustendil","kostromskaya":"kostroma",
  "kosugi kawasaki":"musashi kosugi","kosyu":"koshu",
  "koszedary":"kaisiadorys","kota bahru":"kota bharu",
  "kota kota":"nkhotakota","kota mobagu":"kotamobagu",
  "koteshwar":"koteshwor","koti":"kochi",
  "kotihotiho":"cave creek","kotovsk":"hincesti",
  "kottby":"kapyla","kotte":"sri jayawardenepura kotte",
  "kou":"honolulu","koube":"kobe",
  "kouchi":"kochi","kouenji":"koenji",
  "koufu":"kofu","kouhoku":"kohoku",
  "kouhu":"kofu","koukourarata":"pt levy",
  "kouli koro":"koulikoro","koumassi ghana":"kumasi",
  "kounan":"konan","kouriyama":"koriyama",
  "kourou french guiana":"kourou","kousai":"kosai",
  "koushu":"koshu","kousi":"koshi",
  "kouti":"kochi","koutou":"koto",
  "kovai":"coimbatore","kovaszna":"covasna",
  "kovno":"kaunas","kowai":"amberley",
  "koweit":"kuwait","kowloonbay":"kowloon bay",
  "kowno":"kaunas","koyang":"goyang",
  "koyangsi":"goyang","koyayke":"coyhaique",
  "koyo":"geoyeo","kozuke":"gunma",
  "kozusima":"kozushima","kpk":"khyber pakhtunkhwa",
  "kpo":"pohang","kps":"kempsey",
  "kr puram":"krishnarajapuram","kraapohke":"dorotea",
  "kracheh":"kratie","krainburg":"kranj",
  "krakau":"krakow","kralen dike bonaire":"kralen dike",
  "kralovehradecky":"hradec kralove","kramatdjati":"kramat jati",
  "krapinsko zagorska":"krapina zagorje","krasna poliana":"krasna polyana",
  "krasnoarmeysk":"pokrovsk","krasnodarskiy":"krasnodar",
  "krasnodarsky":"krasnodar","krasnovodsk":"turkmenbasy",
  "kremenchug":"kremenchuk","kremikovci":"kremikovtsi",
  "kremsier":"kromeriz","kreslau":"kraslava",
  "kreta":"crete","kretynga":"kretinga",
  "kreutz croatia":"krizevci","kristiania":"oslo",
  "kristinestad":"kristiinankaupunki","kriti":"crete",
  "kritipur":"kirtipur","krivoy rog":"kryvyi rih",
  "krkonose":"giant mountains","kroatie":"croatia",
  "kroatien":"croatia","krong battambang":"battambang",
  "krong bavet":"bavet","krong kampot":"kampot",
  "krong kep":"kep","krong kracheh":"kratie",
  "krong pailin":"pailin","krong poipet":"poipet",
  "krong siem reap":"siem reap","kronobergs":"kronoberg",
  "kronoby":"kruunupyy","kronohagen":"kruununhaka",
  "kronstadt":"brasov","krotingen":"kretinga",
  "krotoschin":"krotoszyn","krumau":"cesky krumlov",
  "krung thep":"bangkok","krung thep maha nakhon":"bangkok",
  "krungthep":"bangkok","krusenstern":"little diomede",
  "krym":"crimea","ksar es souk":"errachidia",
  "kta":"karratha","ktaqmkuk":"newfoundland",
  "ktm":"kathmandu","ktn":"ketchikan",
  "ktown la":"koreatown los angeles","ktr":"katherine",
  "ku shan":"gushan","kualalumpur":"kuala lumpur",
  "kuan miao":"guanmiao","kuan tien":"guantian",
  "kuan yin":"guanyin","kuangan":"guangan",
  "kuangfu":"guangfu","kuangsi":"guangxi",
  "kuanhsi":"guanxi","kuanmiao":"guanmiao",
  "kuanshan":"guanshan","kuanshanhu":"guanshanhu",
  "kuantien":"guantian","kuanyin":"guanyin",
  "kuba":"cuba","kubota":"akita",
  "kuc":"kuria","kucchan":"kutchan",
  "kuchan":"kutchan","kuchiao":"gujiao",
  "kuchle":"chuchle","kuckers":"kukruse",
  "kudamatu":"kudamatsu","kudugu":"koudougou",
  "kuei jen":"guiren","kuei shan":"guishan",
  "kueijen":"guiren","kueishan":"guishan",
  "kuerle":"korla","kuf":"samara",
  "kugluktuk nunavut":"kugluktuk","kuh":"kushiro",
  "kuhltal":"huvosvolgy","kuibyshev":"samara",
  "kuiggayagaq":"oscarville","kuiggluk":"kwethluk",
  "kuigilnguq":"kwigillingok","kuilsrivier":"kuils river",
  "kuinerraq":"quinhagak","kuinzurando":"queensland",
  "kuisan":"guishan","kujawsko pomorskie":"kuyavian pomeranian",
  "kujwa":"gujwa","kukeng":"gukeng",
  "kuki airani":"cook islands","kukong":"shaoguan",
  "kul":"kuala lumpur","kuli ou ou":"kuliouou",
  "kulja":"yining","kulmim":"guelmim",
  "kulmima":"goulmima","kulyab":"kulob",
  "kuma":"kuuma","kumarangk":"hindmarsh",
  "kumase":"kumasi","kumayri":"gyumri",
  "kumchon":"geumcheon","kumchongu":"geumcheon",
  "kumezima":"kumejima","kumgok":"geumgok",
  "kumgwang":"geumgwang","kumi":"gumi",
  "kumintang":"batangas","kumisi":"gumi",
  "kumjong":"geumjeong","kumjonggu":"geumjeong",
  "kumra":"koumra","kumsa":"geumsa",
  "kumsan":"geumsan","kumsangun":"geumsan",
  "kumul":"hami","kunanyi":"mount wellington",
  "kunashiri":"kunashir","kuneppu":"kunneppu",
  "kung liao":"gongliao","kungi":"gongyi",
  "kungkuan":"gongguan","kungliao":"gongliao",
  "kungshu":"gongshu","kunie":"isle of pines",
  "kunitati":"kunitachi","kunnam":"gunnam",
  "kunpo":"gunpo","kunposi":"gunpo",
  "kunsan":"gunsan","kunsansi":"gunsan",
  "kunshilan":"queensland","kunwi":"gunwi",
  "kunwigun":"gunwi","kuohsing":"guoxing",
  "kupa piti":"coober pedy","kupiszki":"kupiskis",
  "kupo":"gupo","kura te au":"tory channel",
  "kurae":"gurae","kurasiki":"kurashiki",
  "kuratawhiti":"greytown","kurayosi":"kurayoshi",
  "kurdnatta":"pt augusta","kurdufan":"kordofan",
  "kurdzhali":"kardzhali","kure":"gurye",
  "kurenovka":"kurenivka","kurgan tyube":"bokhtar",
  "kurganskaya":"kurgan","kuri":"guri",
  "kuringai":"ku ring gai","kurisi":"guri",
  "kurkul":"gorgol","kurland":"kurzeme",
  "kuro":"guro","kuro seoul":"guro",
  "kurogu":"guro","kuroisi":"kuroishi",
  "kuromatunai":"kuromatsunai","kurosima":"kuroshima",
  "kurosio":"kuroshio","kurrachee":"karachi",
  "kurskaya":"kursk","kurtatsch":"cortaccia",
  "kuru pongi":"trio","kurunagala":"kurunegala",
  "kurye":"gurye","kuryegun":"gurye",
  "kusaie":"kosrae","kusatu":"kusatsu",
  "kushan":"gushan","kushka":"serhetabat",
  "kusima":"kushima","kusimoto":"kushimoto",
  
  "kusiro":"kushiro","kuso":"guseo",
  "kustanai":"kostanay","kustanay":"kostanay",
  "kustendje":"constanta","kusti":"kosti",
  "kusur":"kushiro","kutais":"kutaisi",
  "kutaissi":"kutaisi","kutaraja":"banda aceh",
  "kutawato":"cotabato","kutiala":"koutiala",
  "kutinoerabu":"kuchinoerabu","kutonu":"cotonou",
  "kuttenberg":"kutna hora","kuttyan":"kutchan",
  "kuui":"guui","kuuyuk":"koyuk",
  "kuv":"gunsan","kuybyshev":"samara",
  "kuyuan":"guyuan","kuzi":"kuji",
  "kvevlax":"koivulahti","kvg":"kavieng",
  "kvinslend":"queensland","kvl":"kivalina",
  "kwachon":"gwacheon","kwachonsi":"gwacheon",
  "kwadabeka":"kwa dabeka","kwaejong":"gwaejeong",
  "kwahae":"gwahae","kwaichung":"kwai chung",
  "kwajok":"kuajok","kwakchi":"gwakji",
  "kwamashu":"kwa mashu","kwanak":"gwanak",
  "kwanakgu":"gwanak","kwangalli":"gwangalli",
  "kwangbok":"gwangbok","kwangchowwan":"zhanjiang",
  "kwanggyo":"gwanggyo","kwangjang":"gwangjang",
  "kwangjin":"gwangjin","kwangjingu":"gwangjin",
  "kwangjok":"gwangjeok","kwangju":"gwangju",
  "kwangjusi":"gwangju","kwangmyong":"gwangmyeong",
  "kwangmyongsi":"gwangmyeong","kwangsan":"gwangsan",
  "kwangsangu":"gwangsan","kwangsi":"guangxi",
  "kwangtan":"gwangtan","kwangtung":"guangdong",
  "kwangyang":"gwangyang","kwangyangsi":"gwangyang",
  "kwanin":"gwanin","kwanlin":"whitehorse",
  "kwansai":"kansai","kwazulu":"kwazulu natal",
  "kwe":"guiyang","kweichow":"guizhou",
  "kweihwa":"hohhot","kweilin":"guilin",
  "kweiyang":"guiyang","kwinhagak":"quinhagak",
  "kwj":"gwangju","kwomoks":"comox",
  "kwonson":"gwonseon","kwonsongu":"gwonseon",
  "kwuntong":"kwun tong","kxk":"komsomolsk on amur",
  "kya":"konya","kyaing tong":"kengtung",
  "kyaingtong":"kengtung","kyanbera":"canberra",
  "kyauktadar":"kyauktada","kyd":"lanyu",
  "kyebi":"kibi","kyeryong":"gyeryong",
  "kyeyang":"gyeyang","kyeyanggu":"gyeyang",
  "kyivska":"kyiv","kyjev":"kyiv",
  "kyklades":"cyclades","kyle canyon":"las vegas",
  "kymmenedalen":"kymenlaakso","kyohto":"kyoto",
  "kyonggi":"gyeonggi","kyonggi do":"gyeonggi",
  "kyonggido":"gyeonggi","kyongju":"gyeongju",
  "kyongjusi":"gyeongju","kyongsan":"gyeongsan",
  "kyongsangbuk":"gyeongsangbuk","kyongsangbukdo":"gyeongsangbuk",
  "kyongsangnam":"gyeongsangnam","kyongsangnamdo":"gyeongsangnam",
  "kyongsansi":"gyeongsan","kyoogoku":"kyogoku",
  "kyooto":"kyoto","kyougoku":"kyogoku",
  "kyoutanabe":"kyotanabe","kyouto":"kyoto",
  "kyoutou":"kyoto","kypros":"cyprus",
  "kyrkslatt":"kirkkonummi","kythrea":"degirmenlik",
  "kyurdamir":"kurdamir","kyushuu":"kyushu",
  "kyusyu":"kyushu","kyuushuu":"kyushu",
  "kyuusyu":"kyushu","kyzyl arvat":"serdar",
  "kyzyl kiya":"kyzyl kyya","kzn":"kazan",
  "kzoo michigan":"kalamazoo michigan","kzyl orda":"kyzylorda",
  "l ajoupa bouillon martinique":"l ajoupa bouillon","l alguer":"alghero",
  "la antigua guatemala":"antigua guatemala","la araucania":"araucania",
  "la bahia":"goliad","la bahia texas":"goliad texas",
  "la baie verte":"green bay","la barbade":"barbados",
  "la baye":"green bay","la calamine":"kelmis",
  "la canada":"la canada flintridge","la ceiba honduras":"la ceiba",
  "la ceiba venezuela":"la ceiba","la chorrera panama":"la chorrera",
  "la colonia":"oxnard","la coruna":"a coruna",
  "la costa":"carlsbad","la dominique":"dominica",
  "la espanola":"hispaniola","la feliz":"mar south plata",
  "la grenade":"grenada","la guajira":"guajira",
  "la habana":"havana","la haya":"the hague",
  "la hoyada":"la paz","la ie":"laie",
  "la isla bonita":"saint pedro","la isla south encanto":"puerto rico",
  "la jolla":"saint diego","la la land":"los angeles",
  "la la shan":"lalashan","la laguna tenerife":"saint cristobal de la laguna",
  "la libertad ecuador":"la libertad","la loma":"modesto",
  "la matanza buenos aires":"la matanza","la meca":"mecca",
  "la mesilla":"mesilla","la metropole":"montreal",
  "la nouvelle orleans":"new orleans","la novia south atlantico":"pt plata",
  "la paz baja california south":"la paz","la paz bolivia":"la paz",
  "la perla south north":"antofagasta","la perla south south":"ponce",
  "la petite roche":"little rock","la plata buenos aires":"la plata",
  "la plata co":"la plata","la ramee":"laramie",
  "la reunion":"reunion","la riviere anglaise":"english river",
  "la rochela":"la rochelle","la romana dominican":"la romana",
  "la salle":"las avenue","la serena chile":"la serena",
  "la seu d urgell":"seo de urgel","la sierra":"riverside",
  "la sultana south west":"mayaguez","la tacita south plata":"montevideo",
  "la tierra south sol amada":"maracaibo","la vega dominican":"la vega",
  "la vila joiosa":"villajoyosa","la villa real de la saint fe":"saint fe",
  "la villa south capitan correa":"arecibo","laas":"lasa",
  "laascaanood":"las anod","labiau":"polessk",
  "laboean badjo":"labuan bajo","labrador canada":"labrador",
  "labuanbajo":"labuan bajo","lac la martre":"whati",
  "laccadive":"lakshadweep","lacedaemon":"sparta",
  "lacrosse":"la crosse","ladhiqiyah":"latakia",
  "ladprao":"lat phrao","ladubacka":"latokaski",
  "lady frere":"cacadu","laeahi":"diamond head",
  "lagosta":"lastovo","lahaina hawaii":"lahaina",
  "lahj":"lahij","lahor":"lahore",
  "lahtis":"lahti","laibach":"ljubljana",
  "laichau":"lai chau","laichikok":"lai chi kok",
  "laii":"laiyi","laiking":"lai king",
  "laio":"neihu","laisholm":"jogeva",
  "lake evella":"gapuwiyak","lake fena":"fena lake",
  "lake harbour":"kimmirut","lake hills":"bellevue",
  "lake kathleen":"renton","lake las vegas":"henderson",
  "lake meridian":"kent","lake merritt":"oakland",
  "lake redding":"redding","lake rudolf":"lake turkana",
  "lakehead":"thunder bay","lakes crossing":"reno",
  "lakeview chicago":"lake view chicago","lakhnau":"lucknow",
  "laksaa":"laxey","lalbag":"lalbagh",
  "lam tau":"nantou","lamas bratislava":"lamac",
  "lamay":"liuqiu","lambaesis":"tazoult",
  "lambasa":"labasa","lamdong":"lam dong",
  "lamheyek":"mevagissey","lamkang":"nangang",
  "lamlam mountain":"mount lamlam","lampoon":"lamphun",
  "lamtau":"nantou","lamtin":"lam tin",
  "lan":"lansing","lan hsu":"lanyu",
  "lan yu":"lanyu","lanchow":"lanzhou",
  "lancs":"lancashire","land of steady habits":"connecticut",
  "land park":"sacramento","land street budapest":"orszagut",
  "landsberg":"gorzow wielkopolski","landsberg an der warthe":"gorzow wielkopolski",
  "landwarow":"lentvaris","langfuhr":"wrzeszcz",
  "langley bc":"langley","langson":"lang son",
  "lanhsu":"lanyu","lannarster":"lanester",
  "lannstevan":"launceston","lannuon":"lannion",
  "lannust":"saint just","lannwedhenek":"padstow",
  "lantien":"lantian","laocai":"lao cai",
  "lapithos":"lapta","laporte":"la porte",
  "lappi":"lapland","lappland":"lapland",
  "laquedivas":"lakshadweep","lar":"laramie",
  "laradise wyoming":"laramie wyoming","laramee":"laramie",
  "larapuna":"bay of fires","larchmont":"los angeles",
  "larimer co":"larimer","larimer colorado":"larimer",
  "larisa":"larissa","larnaka":"larnaca",
  "larresoro":"larressore","las casitas":"salinas",
  "las colinas":"irving","las cortes barcelona":"les corts",
  "las cruses":"las cruces","las marianas":"mariana islands",
  "las palmas de gran canaria":"las palmas","las tunas cuba":"las tunas",
  "las vegas new mexico":"las vegas","las vegas strip":"las vegas",
  "lasdehnen":"krasnoznamensk","lashkar gah":"lashkargah",
  "lasnamyae":"lasnamae","last chance gulch":"helena",
  "last frontier":"alaska","latacunga ecuador":"latacunga",
  "latein brno":"slatina","latgallia":"latgale",
  "latharna":"larne","latium":"lazio",
  "latkrabang":"lat krabang","latsch":"laces",
  "lattakia":"latakia","latvija":"latvia",
  "laudio":"llodio","laugviik":"kobuk",
  "lauis":"lugano","laurahutte":"siemianowice slaskie",
  "laurana":"lovran","laurel glen":"bakersfield",
  "laurel heights":"saint francisco","laurel hill valley":"eugene",
  "laurentides":"laurentians","lauru":"choiseul",
  "lausitz":"lusatia","lauterburg":"lauterbourg",
  "laval quebec":"laval","lavapura":"lopburi",
  "lavo":"laverton","lax":"los angeles",
  "laxmipur":"lakshmipur","layoune":"laayoune",
  "lb nagar":"lal bahadur nagar","lbb":"lubbock",
  "lbc":"long beach","lbf":"north platte",
  "lbj":"labuan bajo","lbl":"liberal",
  "lbv":"libreville","lce":"la ceiba",
  "lch":"lake charles","ldh":"lord howe",
  "le baton rouge":"baton rouge louisiana","le caire":"cairo",
  "le claire":"leclaire","le lamentin martinique":"le lamentin",
  "le robert martinique":"le robert","lea":"learmonth",
  "lea lea":"lealea","leaf bay":"tasiujaq",
  "leahi":"diamond head","leahi hawaii":"diamond head",
  "leamchan":"lucan","leavitts":"vostok",
  "leesburgh":"leesburg","lefke":"lefka",
  "lefkoniko":"gecitkale","lefkosa":"nicosia",
  "lefkosia":"nicosia","leger corner":"dieppe",
  "leifear":"lifford","leifers":"laives",
  "leim an bhradain":"leixlip","leim an mhadaidh":"limavady",
  "leimert park":"los angeles","leipsia":"leipzig",
  "leitir ceanainn":"letterkenny","leitmeritz":"litomerice",
  "leiyuemun":"lei yue mun","lekeitio":"lequeitio",
  "lekunberri":"lecumberri","lele":"lahaina",
  "lele hawaii":"lahaina","lelydorp suriname":"lelydorp",
  "lemberg":"lviv","lemesos":"limassol",
  "lemoges":"limoges","lemsal":"limbazi",
  "lendva":"lendava","leninabad":"khujand",
  "leninakan":"gyumri","leningori":"akhalgori",
  "leningradskaya":"leningrad","leninogorsk":"ridder",
  "lenkoran":"lankaran","lentgen":"lintgen",
  "lents":"portland","leon de los aldamas":"leon",
  "leon guanajuato":"leon","leon nicaragua":"leon",
  "leopoldville":"kinshasa","leper vanuatu":"ambae",
  "leptis minor":"lamta","ler":"leinster",
  "leribe":"hlotse","lerma de villada":"lerma",
  "les":"lower east side","les abymes guadeloupe":"les abymes",
  "les bois":"boise","les marquises":"marquesas",
  "les petites cotes missouri":"saint charles missouri","lesaka":"lesaca",
  "lesina":"hvar","leslau":"wloclawek",
  "lesoto":"lesotho","lesvos":"lesbos",
  "lethbridge alberta":"lethbridge","letland":"latvia",
  "letonia":"latvia","lettered streets":"bellingham",
  "lettgallen":"latgale","lettland":"latvia",
  "lettonia":"latvia","lettonie":"latvia",
  "letzebuerg":"luxembourg","leutschau":"levoca",
  "leuven":"louvain","leva":"levice",
  "levallois":"levallois perret","levis quebec":"levis",
  "levoberezhny":"livoberezhnyi","lewiston maine":"lewiston",
  "lex":"lexington","lexington ky":"lexington",
  "leyden":"leiden","leymosun":"limassol",
  "leyogan":"leogane","lfk":"lufkin",
  "lfk kansas":"lawrence kansas","lft":"lafayette",
  "lga":"new york","lgb":"long beach",
  "lgu":"logan","lhassa":"lhasa",
  "lhe":"lahore","lheidli tenneh":"prince george",
  "lhg":"lightning ridge","lhoka":"shannan",
  "lhw":"lanzhou","lian jiang":"lienchiang",
  "liancourt rocks":"dokdo","liangchow":"wuwei",
  "lianjiang":"lienchiang","liaochung":"liaozhong",
  "liatroim":"leitrim","liban":"lebanon",
  "liban north":"north lebanon","liban south":"south lebanon",
  "libano":"lebanon","libanon":"lebanon",
  "libau":"liepaja","liberecky":"liberec",
  "liberia costa rica":"liberia","liberta antigua":"liberta",
  "libertad buenos aires":"libertad","libia":"libya",
  "liborna":"libourne","libye":"libya",
  "libyen":"libya","lic":"long island",
  "lic queens":"long island","lichiang":"lijiang",
  "lichtenau":"alluitsup paa","licko senjska":"lika senj",
  "licoma":"likoma","lie yu":"lieyu",
  "lieben prague":"liben","liegi":"liege",
  "liegnitz":"legnica","lieh yu":"lieyu",
  "liehyu":"lieyu","lieja":"liege",
  "lien chiang":"lienchiang","lien kang":"lienchiang",
  "lienkang":"lienchiang","lienyunkang":"lianyungang",
  "lietuva":"lithuania","liger atlantel":"loire atlantique",
  "ligetfalu":"petrzalka","ligor":"nakhon si thammarat",
  "lih":"lihue","lihsia":"lixia",
  "lihue hawaii":"lihue","liidlii kue":"fort simpson",
  "liivlek":"levelock","likang":"ligang",
  "likiang":"lijiang","liksjoe":"lycksele",
  "lilac city washington":"spokane washington","lilla":"lille",
  "lillard":"lafayette","lima peru":"lima",
  "limasol":"limassol","limbourg":"limburg",
  "limestone capital of the world":"bedford","limestone station":"ipswich",
  "limni":"lemnos","limoeiro do north ce":"limoeiro do north",
  "limon costa rica":"limon","limotges":"limoges",
  "lin kou":"linkou","lin nei":"linnei",
  "lin yuan":"linyuan","linchang":"lincang",
  "lincoln heights":"los angeles","lincs":"lincolnshire",
  "linden guyana":"linden","lindfield east":"east lindfield",
  "lindus":"lindos","ling ya":"lingya",
  "linieninseln":"line","linko":"linkou",
  "linkville":"klamath falls","linlo":"linluo",
  "linn lithe":"linlithgow","linpien":"linbian",
  "lintung":"lintong","linzhi":"nyingchi",
  "lione":"lyon","lios na gcearrbhach":"lisburn",
  "lios tuathail":"listowel","liouciou":"liuqiu",
  "liouguei":"liugui","lioujia":"liujia",
  "lioujiao":"liujiao","liouying":"liuying",
  "lipcse":"leipzig","lipenetz":"lipence",
  "lipetskaya":"lipetsk","lipljan":"lipjan",
  "lipowka vilnius":"liepkalnis","lipsia":"leipzig",
  "liptau saint nikolaus":"liptovsky mikulas","liptoszentmiklos":"liptovsky mikulas",
  "lir":"liberia","lis na gcearrbhach":"lisburn",
  "lisabon":"lisbon","lisassfa":"lissasfa",
  "lisboa":"lisbon","lisbona":"lisbon",
  "lissabon":"lisbon","lisszabon":"lisbon",
  "lisula":"ile rousse","lit":"little rock",
  "litauen":"lithuania","litekyan":"ritidian pt",
  "lith":"al lith","litouwen":"lithuania",
  "little apple":"manhattan","little fort":"waukegan",
  "little kinmen":"lieyu","little london":"colorado springs",
  "little muddy":"williston","little odessa":"brighton beach",
  "little quemoy":"lieyu","little rock arkansas":"little rock",
  "little switzerland of the ozarks":"eureka springs","little thames":"stratford",
  "little tokyo":"los angeles","littleindia":"little india",
  "lituania":"lithuania","lituanie":"lithuania",
  "liu chia":"liujia","liu chiu":"liuqiu",
  "liu gui":"liugui","liu jia":"liujia",
  "liu kuei":"liugui","liu qiu":"liuqiu",
  "liu tao":"ludao","liu ying":"liuying",
  "liuan":"luan","liubliana":"ljubljana",
  "liuchia":"liujia","liuchiao":"liujiao",
  "liuchiu":"liuqiu","liuchow":"liuzhou",
  "liuho":"liuhe","liukuei":"liugui",
  "liulin":"lyulin","liungtham":"longtan",
  "liutao":"ludao","live music show capital of the world":"branson",
  "livland":"vidzeme","livo":"liverpool",
  "livonia":"vidzeme","livorno":"leghorn",
  "lizbon":"lisbon","ljouwert":"leeuwarden",
  "llajta":"cochabamba","llanbedr bridge steffan":"lampeter",
  "llandaf":"llandaff","llanelwy":"saint asaph",
  "llanfair ym muallt":"builth wells","llangreu":"langreo",
  "llansa":"llanca","llanymddyfri":"llandovery",
  "llave south golfo":"havana","lleida":"lerida",
  "lleon":"leon","llerpwl":"liverpool",
  "lloegr":"england","lluarca":"luarca",
  "llundain":"london","lmm":"los mochis",
  "lmt":"klamath falls","lnk":"lincoln",
  "lno":"leonora","lny":"lanai",
  "lo tung":"luodong","loabak":"lavangen",
  "loanda":"luanda","loch garman":"wexford",
  "lochiu":"luzhou","locse":"levoca",
  "lodainn":"lothian","lodainn an ear":"east lothian",
  "lodainn an iar":"west lothian","lodainn mheadhanach":"midlothian",
  "lodo":"lower downtown","lodsch":"lodz",
  "lodzkie":"lodz","loekseumawe":"lhokseumawe",
  "loemadjang":"lumajang","logan heights":"saint diego",
  "logan square":"chicago","logone occidental":"west logone",
  "logone oriental":"east logone","logronho":"logrono",
  "loh":"loja","loja ecuador":"loja",
  "lojo":"lohja","lokmachau":"lok ma chau",
  "lokseumawe":"lhokseumawe","loktudi":"loctudy",
  "lomanthang":"lo manthang","lomas de zamora buenos aires":"lomas de zamora",
  "lombardia":"lombardy","lomblon":"romblon",
  "londain":"london","londen":"london",
  "london ontario":"london","londonderry":"derry",
  "londra":"london","londres":"london",
  "londrina pr":"londrina","londyn":"london",
  "lone star":"texas","long jing":"longjing",
  "long qi":"longqi","long tan":"longtan",
  "longan":"long an","longbien":"long bien",
  "longci":"longqi","longueuil quebec":"longueuil",
  "longxuyen":"long xuyen","lonnie":"launceston",
  "lop buri":"lopburi","loran":"laurent",
  "lord howe insel":"lord howe","los cabos baja california south":"los cabos",
  "los feliz":"los angeles","los tulares":"tulare",
  "losanna":"lausanne","losantiville":"cincinnati",
  "loshan":"leshan","loslau":"wodzislaw slaski",
  "losonc":"lucenec","lostwydhyel":"lostwithiel",
  "lotung":"luodong","lotzen":"gizycko",
  "louang namtha":"luang namtha","louangphrabang":"luang prabang",
  "loubomo":"dolisie","loudieg":"loudeac",
  "louis gentil":"youssoufia","louis trichardt":"makhado",
  "louisiane":"louisiana","louisville ky":"louisville",
  "louqsor":"luxor","lourenco marques":"maputo",
  "louxor":"luxor","lovcse":"levoca",
  "love field":"dallas","loveliest village on the plains":"auburn alabama",
  "lovers pt":"pacific grove","lovetch":"lovech",
  "lower greenville":"dallas","lower queen anne":"seattle",
  "lower rhine":"bas rhin","lowerparel":"lower parel",
  "lowertown":"saint paul","loyang":"luoyang",
  "loyaute":"loyalty","lozenec":"lozenets",
  "lpb":"el alto","lrd":"laredo",
  "lre":"longreach","lru":"las cruces",
  "lse":"la crosse","lst":"launceston",
  "lsy":"lismore","ltyentye apurte":"saint teresa",
  "lu chou":"luzhou","lu chu":"luzhu",
  "lu dao":"ludao","lu gang":"lukang",
  "lu kang":"lukang","lu tao":"ludao",
  "lu zhu":"luzhu","luang phrabang":"luang prabang",
  "luangphabang":"luang prabang","luangprabang":"luang prabang",
  "luaniua":"ontong java","lubbock co":"lubbock",
  "lubeka":"lubeck","lubelskie":"lublin",
  "lubiana":"ljubljana","lublana":"ljubljana",
  "lublau":"stara lubovna","lubnan":"lebanon",
  "lubnjow":"luebbenau","lubuk antu":"lubok antu",
  "lubuskie":"lubusz","lucania":"basilicata",
  "luchou":"luzhou","luchow":"luzhou",
  "luchu":"luzhu","lucon":"luzon",
  "lucus augusti":"lugo","luderitzbucht":"luderitz",
  "ludsen":"ludza","luebeck":"lubeck",
  "lugang":"lukang","lugansk":"luhansk",
  "lugdunum":"lyon","lugos":"lugoj",
  "lugosch":"lugoj","luhanska":"luhansk",
  "luik":"liege","luimneach":"limerick",
  "luisiana":"louisiana","lujhou":"luzhou",
  "lujhu":"luzhu","luku":"lugu",
  "lukyanovka":"lukianivka","luliang":"lvliang",
  "lulin":"lyulin","luluabourg":"kananga",
  "lulynn":"newlyn","lun":"lusaka",
  "lunawanna allonnah":"bruny","lunawanna alonnah":"bruny",
  "lunda north":"north lunda","lunda south":"south lunda",
  "lundenburg":"breclav","lung chi":"longqi",
  "lung ching":"longjing","lung tan":"longtan",
  "lungchi":"longqi","lungching":"longjing",
  "lungchuanyi":"longquanyi","lungtalanana":"clarke",
  "lungtan":"longtan","lungyen":"longyan",
  "lunpei":"lunbei","luo dong":"luodong",
  "luqsor":"luxor","luristan":"lorestan",
  "luspie":"storuman","lussemburgo":"luxembourg",
  "lussino":"mali losinj","luta":"rota",
  "lutao":"ludao","lutruwita":"tasmania",
  "lutsao":"lucao","luttich":"liege",
  "luuga":"louga","luwero":"luweero",
  "luxemburg":"luxembourg","luxemburgo":"luxembourg",
  "luyeh":"luye","luzern":"lucerne",
  "luzk":"lutsk","lvivska":"lviv",
  "lvo":"laverton","lvov":"lviv",
  "lwn":"gyumri","lws":"lewiston",
  "lxa":"lhasa","lyallpur":"faisalabad",
  "lyck":"elk","lydda":"lod",
  "lydenburg":"mashishing","lyh":"lynchburg",
  "lynchburgh":"lynchburg","lysi":"akincilar",
  "lyskerrys":"liskeard","lyudao":"ludao",
  "lzc":"lazaro cardenas","lzn":"nangan",
  "ma dou":"madou","ma gong":"magong",
  "ma kung":"magong","ma opolskie":"lesser poland",
  "ma tou":"madou","ma tsu":"lienchiang",
  "maabilah":"al maabela","maalot":"maalot tarshiha",
  "maarianhamina":"mariehamn","mabelvale":"little rock",
  "mabuaig":"mabuiag","mabuyag":"mabuiag",
  "mabuygiw":"mabuiag","mac arthur":"macarthur",
  "mac clenny":"macclenny","macaiba rn":"macaiba",
  "macao":"macau","macapa ap":"macapa",
  "macassar":"makassar","macayo":"maceio",
  "maccarthy":"central river","macdonald ranch":"henderson",
  "macedoine du north":"north macedonia","macedonia do north":"north macedonia",
  "macedonia south north":"north macedonia","maceio al":"maceio",
  "machadodorp":"entokozweni","machala ecuador":"machala",
  "machang bubuk":"machang bubok","machells corners":"aurora",
  "machia":"majia","machigonne":"portland",
  "mackean":"mckean",
  "macouria french guiana":"macouria","macumere":"macomer",
  "madagasikara":"madagascar","madagaskar":"madagascar",
  "madain saleh":"hegra","madakalapuwa":"batticaloa",
  "madalena azores":"madalena","madanin":"medenine",
  "madiki aruba":"madiki","madinah":"medina",
  "madinat ash shaykh zayid":"sheikh zayed","madinat nasr":"nasr",
  "madinina":"martinique","madioen":"madiun",
  "madras":"chennai","madrona":"seattle",
  "madryt":"madrid","madtown":"madison",
  "madura wa":"madura","mae klong":"samut songkhram",
  "maebasi":"maebashi","maehongson":"mae hong son",
  "maekel":"central","maesot":"mae sot",
  "maestricht":"maastricht","maf":"midland",
  "mafeking":"mahikeng","magadanskaya":"magadan",
  "magallon":"moises padilla","magandjin":"brisbane",
  "maggie":"magnetic","magic city of the plains":"cheyenne",
  "magnolia":"mississippi","magugpo":"tagum",
  "magusa":"famagusta","magwe":"magway",
  "magwyr":"magor","magyarorszag":"hungary",
  "maha aung myay":"mahaaungmye","maha chai":"samut sakhon",
  "maha nuwara":"kandy","mahaanui":"mount harper",
  "mahachai":"samut sakhon","mahakhali":"mohakhali",
  "mahanuwara":"kandy","maharastra":"maharashtra",
  "mahasarakham":"maha sarakham","mahasthan garh":"mahasthangarh",
  "mahaut dominica":"mahaut","mahboula":"al mahboula",
  "mahendra pul":"mahendrapool","mahendranagar":"bhimdatta",
  "mahesana":"mehsana","maheshkhali":"moheshkhali",
  "mahilouskaja":"mogilev","mahilyow":"mogilev",
  "mahitahi":"bruce bay","mahmud i raqi":"mahmud east raqi",
  "mahnawaukee":"milwaukee","mahon menorca":"mao",
  "mahrisch ostrau":"ostrava","mahut":"mahout",
  "mai liao":"mailiao","maigh chromtha":"macroom",
  "maigh eo":"mayo","maigh nuad":"maynooth",
  "maigo faha":"forbidden","mailand":"milan",
  "mailapore":"mylapore","mainistir fhear mai":"fermoy",
  "mainistir na buille":"boyle","mainistir na corann":"midleton",
  "maio cape verde":"maio","maison carree":"el harrach",
  "maiwar":"brisbane river","maj":"majuro",
  "majmaah":"al majmaah","majunga":"mahajanga",
  "makaro":"ward","makasar":"makassar",
  "makasser":"makassar","makeevka":"makiivka",
  "makeitari":"mwakeitari","makene":"makeni",
  "makhwah":"al makhwah","makin south":"butaritari",
  "makira":"saint cristobal","makkah":"mecca",
  "mako":"magong","makong":"magong",
  "makubetu":"makubetsu","makung":"magong",
  "mala":"mallow","malabarhill":"malabar hill",
  "maladzechna":"molodechno","maladzyechna":"molodechno",
  "malaig":"mallaig","malaisie":"malaysia",
  "malakaal":"malakal","malange":"malanje",
  "malasia":"malaysia","malastred":"malestroit",
  "malax":"maalahti","malaya":"malaysia",
  "malaz":"al malaz","maldivas":"maldives",
  "malesso":"merizo","malessu":"merizo",
  "malibu of the midwest":"sheboygan","malisevo":"malisheva",
  "malleswaram":"malleshwaram","mallicollo":"malakula",
  "mallorca":"majorca","malopolska":"lesser poland",
  "malopolskie":"lesser poland","malouines":"falkland islands",
  "malqa":"al malqa","mals":"malles venosta",
  "malte":"malta","malu kiwai":"boigu",
  "malu kiyay":"boigu","maluku north":"north maluku",
  "malvinas":"falkland islands","mamanutha":"mamanuca",
  "mampangprapatan":"mampang prapatan","mamterat":"goodnews bay",
  "mamterilleq":"bethel","mamudju":"mamuju",
  "managua nicaragua":"managua","manahuna":"mackenzie pass",
  "mananara avaratra":"mananara north","manangu":"manan",
  "manaos":"manaus","manar tunis":"el manar",
  "manastir":"bitola","manastir macedonia":"bitola",
  "manaus am":"manaus","manawatawhi":"three kings",
  "manawatu wanganui":"manawatu whanganui","manbidj":"manbij",
  "manceinion":"manchester","manchester nh":"manchester",
  "manchou":"manzhou","manchouli":"manzhouli",
  "mandalgobi":"mandalgovi","mandan hidatsa arikara nation":"fort berthold indian",
  "mandaq":"al mandaag","mandeville jamaica":"mandeville",
  "mandji":"pt gentil","mandjoogoordap":"mandurah",
  "mangaf":"al mangaf","mangalore":"mangaluru",
  "mangareva gambier":"mangareva","mangaung":"bloemfontein",
  "mangistau":"mangystau","mangshih":"mangshi",
  "manhattan kansas":"manhattan","manhattan ny":"manhattan",
  "maniaiti":"benneydale","maniitsoq greenland":"maniitsoq",
  "manilla":"manila","manille":"manila",
  "maniniaro":"angelus peak","manisses":"block",
  "manito":"spokane","manitsoq":"maniitsoq",
  "manizales colombia":"manizales","manjhou":"manzhou",
  "manjie":"manjimup","manka":"wanhua",
  "manly north":"north manly","mannahatta":"manhattan",
  "mannouba":"manouba","manomin":"anoka",
  "manono samoa":"manono","manooa":"manua",
  "manosca":"manosque","manoua":"manua",
  "mansurah":"mansoura","mansuri":"mussoorie",
  "manta ecuador":"manta","manto sipi":"gods lake narrows",
  "mantova":"mantua","manu a":"manua",
  "manuherekia":"alexandra","manuku":"eten",
  "manuuqutaq":"manokotak","mao kong":"maokong",
  "mao kung":"maokong","mao lin":"maolin",
  "maoemere":"maumere","maoka":"kholmsk",
  "maokung":"maokong","maonshan":"ma on shan",
  "maore":"mayotte","mapogu":"mapo",
  "mar south plata buenos aires":"mar south plata","mar vista":"los angeles",
  "maraba pa":"maraba","maracaibo venezuela":"maracaibo",
  "maracay venezuela":"maracay","maraki":"marakei",
  "maramba":"livingstone","marandellas":"marondera",
  "marapikurrinya":"pt hedland","maras":"kahramanmaras",
  "marayaarmiut":"scammon bay","marbel":"koronadal",
  "marburg":"maribor","marburg an der drau":"maribor",
  "marches":"marche","mardakert":"aghdara",
  "mardakyany":"mardakan","mardel":"mar south plata",
  "mardelplata":"mar south plata","marghas yow":"marazion",
  "margilon":"margilan","margreid":"magre",
  "margs":"margaret river","maria theresiopel":"subotica",
  "mariampol":"marijampole","marianas":"mariana islands",
  "maricopa co":"maricopa","marienbad":"marianske lazne",
  "marienburg latvia":"aluksne",
  "marienburgh":"aluksne","marienwerder":"kwidzyn",
  "marigot dominica":"marigot","marigot saint martin":"marigot",
  "marijampoles":"marijampole","marim dos caetes":"olinda",
  "marina dubai":"dubai marina","marinabay":"marina bay",
  "marinduk":"marinduque","maringa pr":"maringa",
  "mariquina":"marikina","maritime alps":"alpes maritimes",
  "maritzburg":"pietermaritzburg","marj al hamam":"marj al hammam",
  "mark twain hometown":"hannibal","markham ontario":"markham",
  "markucie":"markuciai","marling":"marlengo",
  "marnia":"maghnia","maroc":"morocco",
  "marokko":"morocco","maroochy":"maroochydore",
  "marosludas":"ludus","marosvasarhely":"targu mures",
  "maroussi":"marousi","marquises":"marquesas",
  "marrakesch":"marrakech","marrakesh":"marrakech",
  "marrakesz":"marrakech","marrakush":"marrakech",
  "marraquech":"marrakech","marraquexe":"marrakech",
  "marruecos":"morocco","marsa al alam":"marsa alam",
  "marsa al burayqah":"brega","marsa matrouh":"marsa matruh",
  "marsa tunis":"la marsa","marseille":"marseilles",
  "marselha":"marseilles","marsh harbor":"marsh harbour",
  "marsh harbour bahamas":"marsh harbour","marshallinseln":"marshall islands",
  "marshfield":"coos bay","martakert":"aghdara",
  "martha vineyard":"marthas vineyard","marthasville":"atlanta",
  "martinica":"martinique","martins tavern":"milton",
  "martinsborough":"greenville","marua":"maroua",
  "maruawai":"gore","mary balcout":"kanton",
  "mary balcouts":"kanton","mary ballcouts":"kanton",
  "maryampol":"marijampole","marymoor":"redmond",
  "marys harbor labrador":"marys harbour","marys river":"corvallis",
  "marzuqa":"merzouga","masai mara":"maasai mara",
  "masanhappogu":"masanhappo","masanhoewongu":"masanhoewon",
  "masansi":"masan","masaussi":"masausi",
  "masaya nicaragua":"masaya","mascate":"muscat",
  "mascouche quebec":"mascouche","masenta":"macenta",
  "maserculleq":"marshall islands","maseyck":"maaseik",
  "mashad":"mashhad","masig":"yorke",
  "masike":"mashike","masiki":"mashiki",
  "masiko":"mashiko","maskat":"muscat",
  "masqat":"muscat","masr al jadidah":"heliopolis",
  "masr el gedida":"heliopolis","mass avenue":"massachusetts avenue",
  "massachusetts bay colony":"massachusetts","massacre bay":"golden bay",
  "masson angers quebec":"masson angers","mastanli":"momchilgrad",
  "masuku":"franceville","masulipatnam":"machilipatnam",
  "mata au":"clutha river","mata ki te rangi":"easter",
  "matagalpa nicaragua":"matagalpa","matahi":"lake ianthe",
  "matakaea":"shag pt","matakitaki a kupe":"cape palliser",
  "matamoros tamaulipas":"matamoros","matana":"matang",
  "matanuska susitna alaska":"matanuska susitna","matanzas cuba":"matanzas",
  "matapara":"pickersgill island","mataukok":"ma tau kok",
  "matautu":"mata utu","mathuata":"macuata",
  "mathurin":"pt mathurin","matida":"machida",
  "matiu":"somes","mato tipila":"devils tower",
  "matou":"madou","matoury french guiana":"matoury",
  "matrah":"mutrah","matruh":"marsa matruh",
  "matsu":"lienchiang","mattakkalappu":"batticaloa",
  "mattby":"matinkyla","matteawan":"beacon ny",
  "matto":"matraville","mattogrosso":"mato grosso",
  "matubara":"matsubara","matubusi":"matsubushi",
  "matuda":"matsuda","matudo":"matsudo",
  "matue":"matsue","matukawa":"matsukawa",
  "matuku takotako":"sumner","matukutureia":"mclaughlins mountain",
  "matukutururu":"wiri mountain","matumae":"matsumae",
  "matumoto":"matsumoto","matuno":"matsuno",
  "maturin venezuela":"maturin","matusaka":"matsusaka",
  "matusige":"matsushige","matusima":"matsushima",
  "matuura":"matsuura","matuyama":"matsuyama",
  "matuzaki":"matsuzaki","mau":"maupiti",
  "maua sp":"maua","mauao":"mount maunganui",
  "mauikatau":"resolution island","mauinaina":"panmure",
  "mauinui":"maui nui","mauka huka":"auckland island",
  "maukatere":"mount grey","maule":"mauleon licharre",
  "maulvi bazar":"moulvibazar","maulvibazar":"moulvibazar",
  "maumaupaki":"camels back","mauna a wakea":"mauna kea",
  "mauna kahalawai":"west maui mountains","maungakiekie":"one tree hill",
  "maunganui":"mount maunganui","maungarei":"mount wellington",
  "maungaroa":"blagdon hill","maungauika":"north head",
  "maungawhau":"mount eden","mauretanien":"mauritania",
  "maurice":"mauritius","mauricio":"mauritius",
  "mauritanie":"mauritania","mauritsstad":"recife",
  "maurua":"maupiti","mawhera":"greymouth",
  "mawheranui":"grey river","mawlamyaing":"mawlamyine",
  "maxla xaala":"metlakatla","maxlaxaala":"metlakatla",
  "maxmo":"maksamaa","maxwell park":"oakland",
  "mayagueez":"mayaguez","mayaguez puerto rico":"mayaguez",
  "mayangone":"mayangon","mayavaram":"mayiladuthurai",
  "maydan shahr":"maidan shahr","mayday hills":"beechworth",
  "mayence":"mainz","maymana":"maimana",
  "maymyo":"pyin oo lwin","maynila":"manila",
  "maynilad":"manila","mayo kebbi east":"east mayo kebbi",
  "mayo kebbi west":"west mayo kebbi","mazaca":"kayseri",
  "mazagan":"el jadida","mazama":"klamath falls",
  "mazar i sharif":"mazar east sharif","mazar sharif":"mazar east sharif",
  "mazare sharif":"mazar east sharif","mazari sharif":"mazar east sharif",
  "mazatlan sinaloa":"mazatlan","mazowieckie":"masovian",
  "mazyr":"mozyr","mbaki":"mbaiki",
  "mbakke":"mbacke","mbanza congo":"mbanza kongo",
  "mbengga":"beqa","mbj":"montego bay",
  "mbs":"saginaw","mbujimayi":"mbuji mayi",
  "mbw":"moorabbin","mc adory":"mcadory",
  "mc alester":"mcalester","mc allen":"mcallen",
  "mc calla":"mccalla","mc caysville":"mccaysville",
  "mc cloud":"mccloud","mc connellsburg":"mcconnellsburg",
  "mc cook":"mccook","mc dermitt":"mcdermitt",
  "mc donough":"mcdonough","mc farland":"mcfarland",
  "mc gregor":"mcgregor","mc henry":"mchenry",
  "mc intosh":"mcintosh","mc intyre":"mcintyre",
  "mc kees rocks":"mckees rocks","mc keesport":"mckeesport",
  "mc kinney":"mckinney","mc leansboro":"mcleansboro",
  "mc leansville":"mcleansville","mc mechen":"mcmechen",
  "mc minnville":"mcminnville","mc pherson":"mcpherson",
  "mc rae":"mcrae","mc sherrystown":"mcsherrystown",
  "mc veytown":"mcveytown","mcghee":"cherokee",
  "mci":"kansas","mck":"mccook",
  "mckinley":"denali","mckinley co":"denali",
  "mcn":"macon","mco":"orlando",
  "mct":"muscat","mcy":"sunshine coast",
  "mde":"medellin","mdi":"mount desert",
  "mdi maine":"mount desert","mdl":"mandalay",
  "mdq":"mar south plata","mdt":"harrisburg",
  "mdw":"chicago","mdy":"midway atoll",
  "me mel":"goat island","meanchey":"mean chey",
  "meanjin":"brisbane","meb":"essendon",
  "mec":"manta","mechelen":"malines",
  "mecklenburg vorpommern":"mecklenburg western pomerania","medallo":"medellin",
  "medanbaroe":"medan baru","medandjohar":"medan johor",
  "medellin colombia":"medellin","medeussky":"medeu",
  "medgyes":"medias","media capital":"burbank",
  "mediasch":"medias","medicine hat alberta":"medicine hat",
  "medimurska":"medimurje","medine":"medina",
  "mediolan":"milan","mediolanum":"milan",
  "medolino":"medulin","meeanjin":"brisbane",
  "meeka":"meekatharra","meet ghamr":"mit ghamr",
  "mehendiganj":"mehndiganj","mehtar lam":"mihtarlam",
  "mei":"meridian","mei nong":"meinong",
  "mei nung":"meinong","mei shan":"meishan",
  "meifoo":"mei foo","meinung":"meinong",
  "meitoo":"meito","meitou":"meito",
  "mejicanos el salvador":"mejicanos","mejico":"mexico",
  "mekele":"mekelle","mekka":"mecca",
  "meknas":"meknes","mel":"melbourne",
  "melaka":"malacca","melb":"melbourne",
  "melbeon":"melbourne","melbourne east":"east melbourne",
  "melbourne north":"north melbourne","melbourne south":"south melbourne",
  "melbourne west":"west melbourne","melbs":"melbourne",
  "melchor ocampo south balsas":"lazaro cardenas","meldro gungkar":"maizhokunggar",
  "melilha":"melilla","melipulli":"pt montt",
  "mellersta finland":"central finland","mellersta osterbotten":"central ostrobothnia",
  "mellungsby":"mellunmaki","memel":"klaipeda",
  "memphis tn":"memphis","menado":"manado",
  "menahkwesk":"saint john","menang kort":"king george sound",
  "mendaesde":"mentasta lake","mendoza argentina":"mendoza",
  "menen":"menin","menessetung":"goderich",
  "mengtzu":"mengzi","menhti":"minto",
  "menominee reservation wi":"menominee indian","menorca":"minorca",
  "menzah tunis":"el menzah","mequinez":"meknes",
  "mer":"murray","mer morte":"dead sea",
  "meran":"merano","merca":"marka",
  "mercadal menorca":"es mercadal","mercara":"madikeri",
  "meretoto":"ship cove","mergui":"myeik",
  "merida venezuela":"merida","merida yucatan":"merida",
  "merionethshire":"gwynedd","merrittsville":"welland",
  "mersa matruh":"marsa matruh","merthyr tudful":"merthyr tydfil",
  "meruborun":"melbourne","mesa verde np":"mesa verde national park",
  "mesa yitonia":"mesa geitonia","meshed":"mashhad",
  "meshkin dasht":"meshkindasht","mespath":"maspeth queens",
  "messines":"mesen","metaxourgio":"metaxourgeio",
  "metn":"matn","metropole da amazonia":"belem",
  "metropolitana de santiago":"santiago","meuli":"miaoli",
  "mexicali baja california":"mexicali","mexico df":"mexico",
  "mexiko":"mexico","mexiko stadt":"mexico city",
  "mexique":"mexico","meyers creek":"belleville",
  "mfe":"mcallen","mfk":"beigan",
  "mfm":"macau","mfn":"milford sound",
  "mfoa":"brazzaville","mfr":"medford",
  "mga":"managua","mgb":"mount gambier",
  "mgm":"montgomery","mgs":"mangaia",
  "mgz":"myeik","mhamid":"mhamid el ghizlane",
  "mhd":"mashhad","mhi":"manihi",
  "mhk":"manhattan","mht":"manchester",
  "mi to":"mituo","mi tuo":"mituo",
  "mia":"miami","mia milia":"haspolat",
  "miami fl":"miami","miami oklahoma":"miami",
  "miao li":"miaoli","miarritze":"biarritz",
  "miauli":"miaoli","mibale":"mirebalais",
  "michelet":"ain el hammam","michilimackinac michigan":"mackinaw city michigan",
  "michoacan de ocampo":"michoacan","michuholgu":"michuhol",
  "micronesie":"micronesia","mid wilshire":"los angeles",
  "middenburgh queens":"elmhurst queens","middleford":"medford",
  "midilli":"lesbos","midnapore":"medinipur",
  "mido":"midland","midtjylland":"central denmark",
  "midway airport":"chicago","mienyang":"mianyang",
  "migamuwa":"negombo","mihaylovgrad":"montana",
  "mihaylovka primorsky":"mikhaylovka","mihune":"mifune",
  "mikawa":"aichi","mikloshalma":"nickelsdorf",
  "miknas":"meknes","mikronesien":"micronesia",
  "mikurazima":"mikurajima","milaan":"milan",
  "milagro ecuador":"milagro","milano":"milan",
  "mile high":"denver","milestown":"miles",
  "milhau":"millau","mililani hawaii":"mililani",
  "milje":"muggia","mill plain":"vancouver",
  "mill pond":"astoria","millewa":"murray river",
  "millioke":"milwaukee","millowl":"phillip",
  "mills addition":"klamath falls","milpas":"saint barbara",
  "mim":"merimbula","minahasa north":"north minahasa",
  "minamiasigara":"minamiashigara","minamietizen":"minamiechizen",
  "minamihurano":"minamifurano","minamikyusyu":"minamikyushu",
  "minamisatuma":"minamisatsuma","minamisenju":"south senju",
  "minamisimabara":"minamishimabara","minamitita":"minamichita",
  "minamiyamasiro":"minamiyamashiro","minas de lavalleja":"minas",
  "minas geraes":"minas gerais","minburi":"min buri",
  "minching":"minqing","mindelo cape verde":"mindelo",
  "mingalar taungnyunt":"mingala taungnyunt","mingchien":"mingjian",
  "mingechaur":"mingachevir","mingechevir":"mingachevir",
  "minhsiung":"minxiong","minjerribah":"north stradbroke",
  "minnehaha south dakota":"minnehaha","minskaja":"minsk",
  "minskaya":"minsk","minsyong":"minxiong",
  "minwaking":"milwaukee","minyat an nasr":"minyet el nasr",
  "mira mesa":"saint diego","mirabad":"mirobod",
  "mirabel quebec":"mirabel","miracle mile":"los angeles",
  "miramichi new brunswick":"miramichi","mirnyj":"mirny",
  "mirpurkhas":"mirpur khas","miryangsi":"miryang",
  "mirza ulugbek":"mirzo ulugbek","misaskwatomina":"saskatoon",
  "mishawaka in":"mishawaka","misipi":"mississippi",
  "miskolcz":"miskolc","miskovec":"miskolc",
  "misr al jadida":"heliopolis","misratah":"misrata",
  "misratah libya":"misrata","missina":"messina",
  "mission beach":"saint diego","mission dolores":"saint francisco",
  "mission grove":"riverside","mission saint antonio de valero":"saint antonio",
  "mission saint jose":"fremont","mission sf":"mission district saint francisco",
  "mississauga ontario":"mississauga","misurata":"misrata",
  "misuri":"missouri","mitau":"jelgava",
  "mitchell heights":"eureka","mitilini":"mytilene",
  "mito":"mituo","mitsiwa":"massawa",
  "mittelfranken":"middle franconia","mittimatalik":"pond inlet",
  "mituke":"mitsuke","mixco guatemala":"mixco",
  "miyakezima":"miyakejima","miyakonozyo":"miyakonojo",
  "miyakonozyou":"miyakonojo","miyakozima":"miyakojima",
  "miyazima":"miyajima","miyosi":"miyoshi",
  "mizdah":"mizda","mizonokuchi kawasaki":"musashi mizonokuchi",
  "mjini west":"urban west","mke":"milwaukee",
  "mkh":"nuku hiva","mkk":"kaunaka kai",
  "mko":"muskogee","mkr":"meekatharra",
  "mky":"mackay","mlanje":"mulanje",
  "mlm":"morelia","mlu":"monroe",
  "mmb":"ozora","mmg":"mount magnet",
  "mmj":"matsumoto","mmo":"vila do maio",
  "mmy":"miyakojima","mng":"maningrida",
  "mni wakan oyate":"spirit lake indian","mnichov":"munich",
  "mnk":"maiana","mnl":"manila",
  "moana whenua pouri":"edwardson sound","moanda":"muanda",
  "moanda drc":"muanda","mobay":"montego bay",
  "mobila":"mobile alabama","mobilong":"murray bridge",
  "mobtown":"baltimore","mocambique":"mozambique",
  "mocamedes":"namibe","mocha":"mokha",
  "mocimboa praia":"mocimboa da praia","modiin":"modiin maccabim reut",
  "modjo":"mojo","modjokerto":"mojokerto",
  "moeljoredjo":"mulyorejo","moen":"weno",
  "moengo suriname":"moengo","moerben":"melbourne",
  "moeskroen":"mouscron","mogadiscio":"mogadishu",
  "mogador":"essaouira","mogilev podolsky":"mohyliv podilskyi",
  "mogilevskaya":"mogilev","moguncia":"mainz",
  "mohale hoek":"mohales hoek","mohamadpur":"mohammadpur",
  "mohammad pur":"mohammadpur","mohammareh":"khorramshahr",
  "mohammerah":"khorramshahr","mohandisin":"mohandessin",
  "moharram bey":"moharam bey","mohave co":"mohave",
  "mohkinstsis":"calgary","mohrungen":"morag",
  "mohua":"golden bay","mohuc":"mainz",
  "mohyon":"mohyeon","mointeach milic":"mountmellick",
  "moireabh":"moray","moiyen":"meizhou",
  "mokposi":"mokpo","moktong":"mokdong",
  "moku o keawe":"hawaii island","mokumanamana":"necker",
  "mokupapapa":"gurye","moldavia":"moldova",
  "moldavie":"moldova","moldawien":"moldova",
  "molenbeek saint jean":"saint jans molenbeek","molotov":"perm",
  "moluccas":"maluku","molukken":"maluku",
  "momenshahi":"mymensingh","mompeller":"montpellier",
  "mompilher":"montpellier","monachium":"munich",
  "monacho":"munich","monaco di baviera":"munich",
  "monadh rois":"montrose",
  "monbetu":"monbetsu","moncton new brunswick":"moncton",
  "mondol kiri":"mondulkiri","monga":"wanhua",
  "mongcai":"mong cai","monghyr":"munger",
  "mongkok":"mong kok","mongolei":"mongolia",
  "mongolie":"mongolia","monnerech":"mondercange",
  "monostor cluj":"manastur","mont liban":"mount lebanon",
  "montalvo":"ventura",
  "montavilla":"portland","montbelvieu":"mont belvieu",
  "montclair":"oakland","montecarlo":"monte carlo",
  "montego bay jamaica":"montego bay","montelaimar":"montelimar",
  "monteria colombia":"monteria","monterrey nuevo leon":"monterrey",
  "montes claros mg":"montes claros","montevideo uruguay":"montevideo",
  "montgomeryshire":"powys","monti":"east london",
  "montkiara":"mont kiara","montona":"motovun",
  "montpelhier":"montpellier","montpeller":"montpellier",
  "montreal quebec":"montreal","montroulez":"morlaix",
  "monty":"montmorency","monywar":"monywa",
  "monzen nakacho":"monzennakacho","mooniyang":"montreal",
  "moorea french polynesia":"moorea","moose jaw saskatchewan":"moose jaw",
  "moppo":"mokpo","mor bihan":"morbihan",
  "morair":"morar","morava":"moravia",
  "moravskoslezsky":"moravian silesian","mordoviya":"mordovia",
  "moreland portland oregon":"sellwood moreland portland","morelia michoacan":"morelia",
  "moresby":"pt moresby","morfou":"morphou",
  "morfu":"morphou","morgannwg":"glamorgan",
  "morgantown wv":"morgantown","morica":"modica",
  "moriguti":"moriguchi","mormon station":"genoa",
  "morotuka":"morotsuka","morraibh":"moray",
  "morskom":"myrskyla","mortlock":"nomoi",
  "morty":"mortdale","mosabacka":"tapanila",
  "mosambik":"mozambique","mosca":"moscow",
  "moscou":"moscow","moscovo":"moscow",
  "moscu":"moscow","moseusi":"moseushi",
  "mosi oa tunya":"victoria falls","moskau":"moscow",
  "moskou":"moscow","moskovskaya":"moscow",
  "moskva":"moscow","mossamedes":"namibe",
  "mosselbaai":"mossel bay","mossoro rn":"mossoro",
  "mossoul":"mosul","mosulpo":"moseulpo",
  "mot":"minot","mother city of the dakotas":"yankton",
  "mother of presidents":"virginia","motor":"detroit",
  "motor city detroit":"detroit","motown":"detroit",
  "motu ihupuku":"campbell","motu maha":"auckland islands",
  "motu o manu":"portland","motu piu":"dog island",
  "motuareronui":"adele","motuhara":"dog island",
  "motuhope":"star keys","motukauatiiti":"corsair bay",
  "motukauatirahi":"cass bay","motukino":"fanal",
  "motukokako":"piercy","motukorea":"browns",
  "motumanawa":"pollen","motupohue":"bluff",
  "moturata":"taieri","moturau":"lake manapouri",
  "motuwhangaikirehe":"dog island","moulmein":"mawlamyine",
  "mount cornwallis":"dauan","mount davidson":"saint francisco",
  "mount dore":"mont dore","mount eccles":"budj bim",
  "mount egmont":"mount taranaki","mount evans":"mount blue sky",
  "mount kosciusko":"mount kosciuszko","mount mckinley":"denali",
  "mount olga":"kata tjuta","mount pearl newfoundland":"mount pearl",
  "mount rubidoux":"riverside","mount rushmore":"south dakota",
  "mount vic wellington":"mount victoria","mountain":"west virginia",
  "mountains edge":"las vegas","mousul":"mosul",
  "moutayiaka":"mouttagiaka","moutere hauriri":"bounty",
  "moutere ihupuku":"campbell","moutere mahue":"antipodes",
  "moutohora":"whale island","moutsamoudou":"mutsamudu",
  "mov":"moranbah","mowee":"maui",
  "mowming":"maoming","moyen chari":"middle chari",
  "moyen ogooue":"middle ogooue","moyeni":"quthing",
  "moymonsingh":"mymensingh","moz":"moorea",
  "mparntwe":"alice springs","mph":"caticlan",
  "mpls":"minneapolis","mpm":"maputo",
  "mql":"mildura","mqt":"marquette",
  "mrauk oo":"mrauk u","mrf":"marfa",
  "mro":"masterton","mrohaung":"mrauk u",
  "mrp":"marla","mru":"pt louis",
  "mry":"monterey","mrz":"moree",
  "msheireb":"musherib","msj":"misawa",
  "msn":"madison","mso":"missoula",
  "msp":"minneapolis","msu":"maseru",
  "msy":"new orleans","mtj":"montrose",
  "mtk":"makin","mtl":"maitland",
  "mtq":"mitchell","mtr":"monteria",
  "mty":"monterrey","muangun":"muan",
  "muaskar":"mascara","mubarraz":"al mubarraz",
  "muborak":"mubarak","mudungsan":"mudeungsan",
  "mudurup":"cottesloe","mudville":"stockton",
  "mue":"waimea","mueang chiang mai":"chiang mai",
  "mueang khon kaen":"khon kaen","mueang nakhon ratchasima":"nakhon ratchasima",
  "mueang nakhon si thammarat":"nakhon si thammarat","mueang phuket":"phuket",
  "mueang rayong":"rayong","mueang songkhla":"songkhla",
  "mueang surat thani":"surat thani","mueang udon thani":"udon thani",
  "mueller":"austin","muharram bey":"moharam bek",
  "muila":"mouila","muile":"mull",
  "muileann ghaidh":"milngavie","muineachan":"monaghan",
  "muiwo":"mui wo","mujugun":"muju",
  "muka":"mukinbudin","mukden":"shenyang",
  "mukou":"muko","mukuntuweap":"zion national park",
  "mulgumpin":"moreton","mulhausen":"mulhouse",
  "mullach ide":"malahide","mullae":"munrae",
  "mullaittivu":"mullaitivu","multnomah oregon":"multnomah",
  "mulubinba":"newcastle","muminabad":"muminobod",
  "munamudanamy":"hinchinbrook","munchen":"munich",
  "mundrabilla wa":"mundrabilla","mundu":"moundou",
  "mundys bay":"midland","munga thirri":"simpson desert",
  "mungyeongsi":"mungyeong","mungyong":"mungyeong",
  "mungyongsi":"mungyeong","munique":"munich",
  "munjong":"munjeong","munkacs":"mukachevo",
  "munkatsch":"mukachevo","munknas":"munkkiniemi",
  "munksnas":"munkkiniemi","munseytown":"muncie",
  "muo":"mountain home","muoskavuotna":"masoy",
  "muqdisho":"mogadishu","muralag":"prince of wales",
  "muralug":"prince of wales","muraszombat":"murska sobota",
  "murderers bay":"golden bay","muren":"moron",
  "murfreesborough":"murfreesboro","murghab":"murgab",
  "murihiku":"southland","muritai":"eastbourne",
  "muriwhenua":"far north","murmanskaya":"murmansk",
  "murphyville":"alpine","murrakush":"marrakech",
  "murujuga":"burrup peninsula","murun":"moron",
  "murwara":"katni","musashi murayama":"musashimurayama",
  "musashikoganei":"musashi koganei","musashikosugi":"musashi kosugi",
  "musashinakahara":"musashi nakahara","musashishinjo":"musashi shinjo",
  "musasimurayama":"musashimurayama","musasino":"musashino",
  "music":"nashville","music row":"nashville",
  "mussafah":"musaffah","mustaghanim":"mostaganem",
  "mutan":"mudan","mutanchiang":"mudanjiang",
  "muttra":"mathura","muttrah":"mutrah",
  "mutu":"mutsu","mutukaroa":"hamlin hill",
  "mutuzawa":"mutsuzawa","muwaileh":"muwailih",
  "muxia":"mugia","muysenberg":"muizenberg",
  "muzahmiyah":"al muzahmiyah","muzilheg":"muzillac",
  "muzrabot":"muzrabad","mvd":"montevideo",
  "mvita":"mombasa","mwali":"moheli",
  "mwanuku":"eten","mwx":"muan",
  "mxl":"mexicali","mxs":"savaii",
  "mxv":"moron","mya":"moruya",
  "myadel":"myadzyel","myanma":"myanmar",
  "myawadi":"myawaddy","myf":"saint diego",
  "myit kyina":"myitkyina","myitkina":"myitkyina",
  "myj":"matsuyama","mykolaivska":"mykolaiv",
  "mylasa":"milas","myongdong":"myeongdong",
  "myongil":"myeongil","myongnyun":"myeongnyun",
  "myonmok":"myeonmok","myq":"mysuru",
  "myr":"myrtle beach","myra":"demre",
  "myrbacka":"myyrmaki","myrtletown":"eureka",
  "mysore":"mysuru","mytho":"my tho",
  "mytilini":"mytilene","myy":"miri",
  "mzab":"m zab","mzg":"magong",
  "mzk":"marakei","mzp":"motueka",
  "mzt":"mazatlan","na cealla beaga":"killybegs",
  "na ma hsia":"namaxia","na ma xia":"namaxia",
  "na sceiri":"skerries","naa":"narrabri",
  "naachiks":"tofino","naafa":"naha",
  "naamesje":"namsos","naarm":"melbourne",
  "naataase heeni":"carcross","nabari":"napari",
  "nabatiyeh":"nabatieh","naboomspruit":"mokgophong",
  "nabrezina":"aurisina","nabul":"nabeul",
  "nachodka":"nakhodka","nadendal":"naantali",
  "nafarroa":"navarre","nafplion":"nafplio",
  "naftah":"nefta","nagaokakyou":"nagaokakyo",
  "nagasacki":"nagasaki","nagasima":"nagashima",
  "nagybanya":"baia mare","nagybecskerek":"zrenjanin",
  "nagyenyed":"aiud","nagykaroly":"carei",
  "nagykikinda":"kikinda","nagymarton":"mattersburg",
  "nagymihaly":"michalovce","nagyszeben":"sibiu",
  "nagyszollos":"vynohradiv","nagyszolos":"vynohradiv",
  "nagyszombat":"trnava","nagyvarad":"oradea",
  "nahadehe":"nahanni butte","nahodka":"nakhodka",
  "nahr an nil":"river nile","naissus":"nis",
  "naj":"nakhchivan","najusi":"naju",
  "naka furano":"nakafurano","naka satsunai":"nakasatsunai",
  "naka shibetsu":"nakashibetsu","nakagyoo":"nakagyo",
  "nakagyou":"nakagyo","nakahurano":"nakafurano",
  "nakanozyo":"nakanojo","nakasatunai":"nakasatsunai",
  "nakasibetu":"nakashibetsu","nakatonbetu":"nakatonbetsu",
  "nakatu":"nakatsu","nakatugawa":"nakatsugawa",
  "nakhau":"linkou","nakhichevan":"nakhchivan",
  "nakhonpathom":"nakhon pathom","nakhonsithammarat":"nakhon si thammarat",
  "naki":"taranaki","nakiwood":"taranaki",
  "nakizin":"nakijin","nakorn ratchasima":"nakhon ratchasima",
  "nakorn sawan":"nakhon sawan","nakorn si thammarat":"nakhon si thammarat",
  "nalaik":"nalaikh","nalout":"nalut",
  "nalukakala":"maro reef","namahsia":"namaxia",
  "namas":"an namas","namasia":"namaxia",
  "namche":"namche bazaar","namdinh":"south dinh",
  "namdonggu":"namdong","namen":"namur",
  "namen belgium":"namur","namhaedo":"namhae",
  "namhaegun":"namhae","namibie":"namibia",
  "namning":"nanning","namporo":"nanporo",
  "namtheu":"nantou","namtuliem":"south tu liem",
  "namwonsi":"namwon","namyangchu":"namyangju",
  "namyangjusi":"namyangju","nan ao":"nanao",
  "nan aodaliya":"south australia","nan gan":"nangan",
  "nan gang":"nangang","nan hsi":"nanxi",
  "nan hua":"nanhua","nan kan":"nangan",
  "nan kang":"nangang","nan tou":"nantou",
  "nan tun":"nantun","nan tzu":"nanzi",
  "nan xi":"nanxi","nan zi":"nanzi",
  "nanaimo bc":"nanaimo","nanba":"namba",
  "nanchou":"nanzhou","nanchuang":"nanzhuang",
  "nanchung":"nanchong","nandi":"nadi",
  "nane kai":"nani kai","nangasaki":"nagasaki",
  "nanhsi":"nanxi","nania hasani":"cameron",
  "nanikaai":"nani kai","naniwa":"osaka",
  "nanizhoozhi":"gallup","nanjhou":"nanzhou",
  "nanjhuang":"nanzhuang","nankan":"nangan",
  "nankang":"nangang","nanking":"nanjing",
  "nansemond":"suffolk","nanshu":"kagoshima",
  "nansi":"nanxi","nanto":"nantou",
  "nantzu":"nanzi","nanyou":"nanyo",
  "nanzig":"nancy","nanzih":"nanzi",
  "nanzyo":"nanjo","naoero":"nauru",
  "naoned":"nantes","naosima":"naoshima",
  "napali":"napari","naparyaq":"napakiak",
  "naparyarmiut":"hooper bay","napaskiaq":"napaskiak",
  "napels":"naples","napers settlement":"naperville",
  "napia":"paelau","napoles":"naples",
  "napoli":"naples","napoly":"naples",
  "naptown":"indianapolis","naptown maryland":"annapolis maryland",
  "naqneq":"naknek","naqu":"nagqu",
  "narainganj":"narayanganj","narasino":"narashino",
  "narathivas":"narathiwat","narayanghat":"narayangarh",
  "narayangonj":"narayanganj","narbona":"narbonne",
  "narborough galapagos":"fernandina","narjis":"al narjis",
  "narnargoon":"nar nar goon","narpes":"narpio",
  "narra":"narrabeen","narrm":"melbourne",
  "narshingdi":"narsingdi","narssaq":"narsaq",
  "narssarssuaq":"narsarsuaq","narupai":"horn",
  "narupay":"horn","nas":"nassau",
  "nas na riogh":"naas","nasca":"nazca",
  "nashborough":"nashville","nashua nh":"nashua",
  "nashvegas":"nashville","nashville tn":"nashville",
  "nasik":"nashik","nassau bahamas":"nassau",
  "nasusiobara":"nasushiobara","natal rn":"natal",
  "natchez under the hill":"natchez","natikatuura":"nachikatsuura",
  "natrona wyoming":"natrona","natural":"arkansas",
  "natural gas capital of the world":"elk","naturns":"naturno",
  "natzrat":"nazareth","naucalpan de juarez":"naucalpan",
  "naucalpan mexico":"naucalpan","nauiyu":"daly river",
  "naungcho":"nawnghkio","nauplia":"nafplio",
  "nauryzbai":"nauryzbay","navajo co":"navajo",
  "navapolatsk":"novopolotsk","navarra":"navarre",
  "navaza":"navassa","navigator":"samoa",
  "navoiy":"navoi","navuona":"kvanangen",
  "nawadhibu":"nouadhibou","nawakshut":"nouakchott",
  "nawakszut":"nouakchott","nawanagar":"jamnagar",
  "nawlins":"new orleans","naxcivan":"nakhchivan",
  "nay pyi taw":"naypyidaw","naypyitaw":"naypyidaw",
  "nazareth illit":"nof hagalil","nazret":"adama",
  "ncd":"national capital","ndakaaru":"dakar",
  "ndar":"saint louis","ndende":"nendo",
  "ndg":"notre dame de grace","ndj":"ndjamena",
  "ndjindji":"pt noire","ndreketi":"dreketi",
  "ndzuani":"anjouan","ndzuwani":"anjouan",
  "nea philadelphia athens":"nea filadelfeia","nea smirni":"nea smyrni",
  "neapel":"naples","neapol":"naples",
  "neapolis tunisia":"nabeul","nebit dag":"balkanabat",
  "nederland":"netherlands","nederlands caribisch gebied":"caribbean netherlands",
  "nederlands guyana":"suriname","nee soon":"yishun",
  "neehoa":"nihoa","neehow":"niihau",
  "negapatam":"nagapattinam","negeqliq":"saint marys",
  "negros oksidental":"negros occidental","negros oryental":"negros oriental",
  "negtemiut":"nightmute","nei hu":"neihu",
  "nei men":"neimen","nei mongol":"inner mongolia",
  "nei pu":"neipu","neichiang":"neijiang",
  "neidenburg":"nidzica","neisse":"nysa",
  "neiva colombia":"neiva","nelscott":"lincoln",
  "nelspruit":"mbombela","nemetujvar":"gussing",
  "nemours algeria":"ghazaouet","nepalganj":"nepalgunj",
  "nepia":"napier","neriungri":"neryungri",
  "nerjungri":"neryungri","nertschinsk":"nerchinsk",
  "nessebar":"nesebar","nesseldorf":"koprivnice",
  "netrakona":"netrokona","neu sandez":"nowy sacz",
  "neu york":"new york","neue hebriden":"vanuatu",
  "neuenburg":"neuchatel","neuengland":"new england",
  "neufahrwasser":"nowy pt","neufundland":"newfoundland",
  "neuhausel":"nove zamky","neukuhren":"pionersky",
  "neumarkt am mieresch":"targu mures","neumexiko":"new mexico",
  "neupest":"ujpest","neuquen argentina":"neuquen",
  "neurenberg":"nuremberg","neusatz":"novi sad",
  "neuseeland":"new zealand","neusohl":"banska bystrica",
  "neustadt an der mettau":"nove mesto nad metuji","neustadt an der waag":"nove mesto nad vahom",
  "neustadt in westpreussen":"wejherowo","neustettin":"szczecinek",
  "neusudwales":"new south wales","neutitschein":"novy jicin",
  "neutra":"nitra","neviarqaurluq":"elim",
  "new amstel":"new castle","new amsterdam guyana":"new amsterdam",
  "new archangel":"sitka","new ark new jersey":"newark new jersey",
  "new baghdad":"baghdad al jadida","new berne":"new bern",
  "new bombay":"navi mumbai","new chicago":"deming",
  "new glasgow nova scotia":"new glasgow","new haven connecticut":"new haven",
  "new hebrides":"vanuatu","new helvetia":"sacramento",
  "new leinster":"stewart","new marquesas":"washington island",
  "new munster":"south island","new nantucket":"baker island",
  "new thule":"qaanaaq","new ulster":"north island",
  "new west amsterdam":"nieuw west","new york alki":"seattle",
  "newark delaware":"newark","newark nj":"newark",
  "newbern":"new bern","newbury park":"thousand oaks",
  "newcastle saint kitts":"newcastle","newchwang":"yingkou",
  "newhall":"saint clarita","newie":"newcastle",
  "newport of the west":"lake geneva","newport rhode":"newport",
  "newtown queens":"elmhurst queens","neyshabur":"nishapur",
  "nez perce idaho":"nez perce","neza":"nezahualcoyotl",
  "neza mexico":"nezahualcoyotl","nezahualcoyotl mexico":"nezahualcoyotl",
  "nezsider":"neusiedl am see","nga":"young",
  "nga atua tata":"kerr pt","nga kiore":"jag rocks",
  "nga motu":"sugar loaf","nga whatu kai ponu":"the brothers",
  "ngab":"abaiang","ngambri":"canberra",
  "ngamotu":"new plymouth","ngandjoek":"nganjuk",
  "ngangkiparringga":"onkaparinga","ngarupai":"horn",
  "ngataea":"hooper pt","ngau":"gau",
  "ngaur":"angaur","ngazidja":"grande comore",
  "ngbr":"beru","ngeaur":"angaur",
  "nghean":"nghe an","ngilan":"yilan",
  "ngkt":"kuria","ngma":"maiana",
  "ngmk":"marakei","ngmn":"makin",
  "ngnu":"nikunau","ngo":"nagoya",
  "ngolorup":"carnac","ngon":"onotoa",
  "ngs":"nagasaki","ngta":"tarawa",
  "ngtb":"abemama","ngte":"north tabiteuea",
  "ngtm":"tamana","ngto":"nonouti",
  "ngtr":"arorae","ngts":"south tabiteuea",
  "ngtu":"butaritari","nguduroo":"lamb island",
  "nguiu":"wurrumiyanga","nguk":"aranuka",
  "ngunnawal":"canberra","ngurapai":"horn",
  "ngurupai":"horn","nhabe":"nha be",
  "nhatrang":"nha trang","nhv":"nuku hiva",
  "niao song":"niaosong","niao sung":"niaosong",
  "niaosung":"niaosong","nicaea":"iznik",
  "nickel capital":"sudbury","nicosie":"nicosia",
  "nictheroy":"niteroi","nidaros":"trondheim",
  "nidderaanwen":"niederanven","niederbayern":"lower bavaria",
  "niederbronn":"niederbronn les bains","niederlande":"netherlands",
  "niederosterreich":"lower austria","niedersachsen":"lower saxony",
  "nieuport":"nieuwpoort","nieuw amersfoort":"flatlands brooklyn",
  "nieuw amsterdam":"new york","nieuw haarlem":"harlem",
  "nieuw holland michigan":"holland michigan","nieuw nickerie suriname":"nieuw nickerie",
  "nieuw pella iowa":"pella iowa","nieuw south wales":"new south wales",
  "nieuw utrecht brooklyn":"new utrecht brooklyn","nieuw zeeland":"new zealand",
  "nieves":"nevis","nig":"nikunau",
  "nigata":"nii street","nigbolu":"nikopol",
  "nihon":"japan","nihonmachi sf":"japantown saint francisco",
  "nihonmatu":"nihonmatsu","nihons":"nyons",
  "niizima":"niijima","nijgad":"nijgadh",
  "nijvel":"nivelles","nikaia":"nikea",
  "nikolaev":"mykolaiv","nikolainkaupunki":"vaasa",
  "nikolajewsk na amure":"nikolayevsk on amur","nikolayevsk na amure":"nikolaevsk na amure",
  "nikolsburg":"mikulov","nikosia":"nicosia",
  "niku":"nikumaroro","niles":"fremont",
  "nilgiri":"nilgiris","nimegue":"nijmegen",
  "nimroz":"nimruz","nimwegen":"nijmegen",
  "ninano":"nenana","ninawa":"nineveh",
  "ningho":"ninghe","ninghsia":"ningxia",
  "ningpo":"ningbo","ningsia":"ningxia",
  "ningteh":"ningde","ninosima":"ninoshima",
  "nipaluna":"hobart","nippon":"japan",
  "nisch":"nis","nischneudinsk":"nizhneudinsk",
  "nishabur":"nishapur","nishikyou":"nishikyo",
  "nishinippori":"west nippori","nishiogikubo":"west ogikubo",
  "nishon":"nishan","nisiaizu":"nishiaizu",
  "nisigo":"nishigo","nisihara":"nishihara",
  "nisiizu":"nishiizu","nisikatura":"nishikatsura",
  "nisikyo":"nishikyo","nisikyou":"nishikyo",
  "nisimera":"nishimera","nisinari":"nishinari",
  "nisinomiya":"nishinomiya","nisinoomote":"nishinoomote",
  "nisinosima":"nishinoshima","nisio":"nishio",
  "nisiokoppe":"nishiokoppe","nisitokyo":"nishitokyo",
  "nisiwaga":"nishiwaga","nisiwaki":"nishiwaki",
  "nisiyodogawa":"nishiyodogawa","nissa":"nice",
  "nissa sicily":"caltanissetta","nissin":"nisshin",
  "nistawiyaw":"fort mcmurray","niteroi rj":"niteroi",
  "nitinan":"nichinan","nitriansky":"nitra",
  "niu tireni":"new zealand","niugtaq":"newtok",
  "nivki":"nyvky","niyala":"nyala",
  "niza":"nice","nizhegorodskaya":"nizhny novgorod",
  "nizhni novgorod":"nizhny novgorod","nizza":"nice",
  "njc":"nizhnevartovsk","njf":"najaf",
  "nkc":"nouakchott","nkg":"nanjing",
  "nkhatabay":"nkhata bay","nkmaplqs":"vernon",
  "nkmip":"osoyoos","nkota kota":"nkhotakota",
  "nkran":"accra","nku":"taiohae",
  "nkuna":"brazzaville","nld":"nuevo laredo",
  "nlk":"norfolk island","nma":"namangan",
  "nmesuletkw":"missoula","noardwalde":"noordwolde",
  "nob hill abq":"nob hill albuquerque","noboribetu":"noboribetsu",
  "noe valley":"saint francisco","noemme":"nomme",
  "noia":"noya","nola":"new orleans",
  "nolibs":"northern liberties","non":"nonouti",
  "nong khiau":"nong khiaw","nongkaem":"nong khaem",
  "nonhyon":"nonhyeon","nonouki":"aranuka",
  "nonousi":"nonouti","nonsansi":"nonsan",
  "nontaburi":"nonthaburi","nonuti":"nonouti",
  "nooga":"chattanooga","noogoon":"saint helena island",
  "noord brabant":"north brabant","noord holland":"north holland",
  "noordelijk territorium":"northern territory","noordwes":"north west",
  "noorwegen":"norway","noos":"farallon de medinilla",
  "norddakota":"north dakota","nordfriesland":"north frisia",
  "nordjylland":"north denmark","nordmazedonien":"north macedonia",
  "nordproven":"kangersuatsiaq","nordrhein westfalen":"north rhine westphalia",
  "nordterritoriet":"northern territory","nordterritorium":"northern territory",
  "nordurland eystra":"northeastern","nordurland vestra":"northwestern",
  "nordwest territorien":"northwest territories","norfolk va":"norfolk",
  "norfuk ailen":"norfolk island","norge":"norway",
  "norimberga":"nuremberg","normal heights":"saint diego",
  "normal hill":"lewiston","normandie":"normandy",
  "normanton":"pt elgin","normo":"normanhurst",
  "noronha":"fernando de noronha","noronha brazil":"fernando de noronha",
  "norrbottens":"norrbotten","north akita":"kitaakita",
  "north bahr el ghazal":"northern bahr el ghazal","north bayswater":"bayswater north",
  "north bridge sydney":"northbridge","north carlton":"carlton north",
  "north chungcheong":"chungcheongbuk","north cinti bolivia":"north cinti",
  "north dandenong":"dandenong north","north de santander":"north santander",
  "north djamena":"ndjamena","north du quebec":"northern quebec",
  "north gyeongsang":"gyeongsangbuk","north hollywood":"los angeles",
  "north ibaraki":"kitaibaraki","north jeolla":"jeollabuk",
  "north kaap":"northern cape","north kamakura":"kitakamakura",
  "north karelen":"north karelia","north karjala":"north karelia",
  "north katsuragi":"kitakatsuragi","north kurdufan":"north kordofan",
  "north kyushu":"kitakyushu","north lane cove":"lane cove north",
  "north largs":"largs north","north macedonie":"north macedonia",
  "north nagoya":"kitanagoya","north noble park":"noble park north",
  "north of little italy nyc":"nolita","north osterbotten":"north ostrobothnia",
  "north philly":"north philadelphia","north pohjanmaa":"north ostrobothnia",
  "north praga":"praga north","north rhodesia":"zambia",
  "north riding":"north yorkshire","north savolax":"north savonia",
  "north senju":"kitasenju","north shiobara":"kitashiobara",
  "north sina":"north sinai","north slope alaska":"north slope",
  "north star":"minnesota","north station":"station north",
  "north tarrytown":"sleepy hollow ny","north west frontier":"khyber pakhtunkhwa",
  "north yakima":"yakima","northampton town pennsylvania":"allentown pennsylvania",
  "northbrae":"berkeley","northeast philly":"northeast philadelphia",
  "northeast pt":"north east pt","northeast valley":"north east valley",
  "northern marianas":"northern mariana","northern rhodesia":"zambia",
  "northokkalapa":"north okkalapa","northwest arctic ak":"northwest arctic",
  "northwest arctic alaska":"northwest arctic","northwest crossing":"bend",
  "northwest pt":"north west pt","northwood oh":"northwood",
  "noruega":"norway","norvege":"norway",
  "norvegia":"norway","norwegen":"norway",
  "norymberga":"nuremberg","nosiro":"noshiro",
  "nossa senhora da luz dos pinhais":"curitiba","nossa senhora de fatima":"our lady of fatima",
  "nossa senhora do desterro":"florianopolis","nossi be":"nosy be",
  "nosy boraha":"saint marie","noti raureka":"browning pass",
  "notia afstralia":"south australia","notio aigaio":"south aegean",
  "notts":"nottinghamshire","notu":"noto",
  "nouveau brunswick":"new brunswick","nouveau mexique":"new mexico",
  "nouveau palatinat":"new paltz","nouvelle angleterre":"new england",
  "nouvelle aquitaine":"new aquitaine","nouvelle caledonie":"new caledonia",
  "nouvelle ecosse":"nova scotia","nouvelle galles du south":"new south wales",
  "nouvelle iberie":"new iberia louisiana","nouvelle orleans":"new orleans",
  "nouvelle rochelle":"new rochelle","nouvelle zelande":"new zealand",
  "nouvelles hebrides":"vanuatu",
  "nova colonia do sacramento":"colonia south sacramento","nova deli":"new delhi",
  "nova freixo":"cuamba","nova gales do south":"new south wales",
  "nova iguacu rj":"nova iguacu","nova lamego":"gabu",
  "nova lisboa":"huambo","nova zeelandia":"new zealand",
  "novgorodskaya":"novgorod","novi beograd":"new belgrade",
  "novi iskur":"novi iskar","novo arkhangelsk":"sitka",
  "novo redondo":"sumbe","novogrudok":"navahrudak",
  "novonikolaevsk":"novosibirsk","novonikolayevsk":"novosibirsk",
  "novosergeevka":"novosergievka","novosibirskaya":"novosibirsk",
  "novospasskoye":"novospasskoe","novy jizni wales":"new south wales",
  "novye aneny":"anenii noi","nowa poludniowa walia":"new south wales",
  "nowa wilejka":"naujoji vilnia","nowakhali":"noakhali",
  "nowongu":"nowon","nowrangpur":"nabarangpur",
  "npe":"napier","npl":"new plymouth",
  "nqz":"astana","nra":"narrandera",
  "nrt":"narita","ns":"nova scotia",
  "nsn":"nelson","nso":"scone",
  "nsw":"new south wales","nt":"northern territory",
  "ntaria":"hermannsburg","nth adelaide":"north adelaide",
  "nth bondi":"north bondi","nth hobart":"north hobart",
  "nth manly":"north manly","nth melbourne":"north melbourne",
  "nth perth":"north perth","nth ryde":"north ryde",
  "nth strathfield":"north strathfield","nth sydney":"north sydney",
  "ntl":"newcastle","nto":"porto novo",
  "nu uanu":"nuuanu","nu uuli":"nuuuli",
  "nuadibu":"nouadhibou","nuakchot":"nouakchott",
  "nuan nuan":"nuannuan","nuaquexote":"nouakchott",
  "nuataaq":"noatak","nuatja":"notse",
  "nudelton":"nondalton","nuernberg":"nuremberg",
  "nuestra senora de la asuncion":"asuncion","nuestra senora de la asuncion de baracoa":"baracoa",
  "nuestra senora de la concepcion de comayagua":"comayagua","nuestra senora de la encarnacion de itapua":"encarnacion",
  "nuestra senora de la paz":"la paz","nuestra senora de los milagros de caacupe":"caacupe",
  "nuestra senora de los remedios de rocha":"rocha","nuestra senora de los zacatecas":"zacatecas",
  "nuestra senora south pilar":"pilar","nueva caceres":"naga",
  "nueva delhi":"new delhi","nueva escocia":"nova scotia",
  "nueva gales south south":"new south wales","nueva granada":"new granada",
  "nueva guinea":"new guinea","nueva helvetia":"sacramento",
  "nueva inglaterra":"new england","nueva jersey":"new jersey",
  "nueva orleans":"new orleans","nueva saint salvador":"saint tecla",
  "nueva valencia south rey":"valencia","nueva vergara":"davao",
  "nueva york":"new york","nueva zelanda":"new zealand",
  "nuevo hampshire":"new hampshire","nuevo laredo tamaulipas":"nuevo laredo",
  "nuevo mexico":"new mexico","nugoro":"nuoro",
  "nuk":"nukutavake","nukha":"shaki",
  "nukualofa":"nuku alofa","nukuhiva":"nuku hiva",
  "nukunau":"nikunau","nukuroa":"mitiaro",
  "nulatoh":"nulato","nulla":"cronulla",
  "nulu":"louisville","nuna":"nunawading",
  "nunakauyaq":"toksook bay","nunapicuaq":"nunapitchuk",
  "nundaltin":"nondalton","nungso":"neungseo",
  "nungu":"west pt","nunivaaq":"nunivak",
  "nuova delhi":"new delhi","nur sultan":"astana",
  "nurafshan":"nurafshon","nurek":"norak",
  "nuremberga":"nuremberg","nuri":"nuriootpa",
  "nurnberg":"nuremberg","nusa tenggara east":"east nusa tenggara",
  "nusa tenggara west":"west nusa tenggara","nusadua":"nusa dua",
  "nusajaya":"iskandar puteri","nussle":"nusle",
  "nutmeg":"connecticut","nuuk greenland":"nuuk",
  "nuuriileng":"newhalen","nuurvik":"noorvik",
  "nuwadhibu":"nouadhibou","nuwakshut":"nouakchott",
  "nuwaraeliya":"nuwara eliya","nuwayba":"nuweiba",
  "nux":"novy urengoy","nwadibu":"nouadhibou",
  "nwfp":"khyber pakhtunkhwa","nwt":"northwest territories",
  "nyasaland":"malawi","nyasvizh":"nesvizh",
  "nyaung oo":"nyaung u","nyc":"new york",
  "nye beach":"newport","nyitra":"nitra",
  "nyland":"uusimaa","nylstroom":"modimolle",
  "nyslott":"savonlinna","nystad":"uusikaupunki",
  "nyt":"naypyidaw","nyugatausztralia":"western australia",
  "nz":"new zealand","o grove":"el grove",
  "oag":"orange","oaj":"jacksonville",
  "oaktown":"oakland","oakville ontario":"oakville",
  "oam":"oamaru","oasis of nevada":"fallon",
  "oax":"oaxaca","oaxaca de juarez":"oaxaca",
  "oaxaca mexico":"oaxaca","obair bhrothaig":"arbroath",
  "obalno kraska":"coastal karst","obar dheathain":"aberdeen",
  "obbia":"hobyo","obeid":"el obeid",
  "obera misiones":"obera","oberbayern":"upper bavaria",
  "oberfranken":"upper franconia","oberosterreich":"upper austria",
  "oberpahlen":"poltsamaa","oberpfalz":"upper palatinate",
  "obhur":"abhur","oblusch":"obluze",
  "obo":"obihiro","obrowitz":"zabrdovice",
  "obx":"outer banks","occitanie":"occitania",
  "oceanlake":"lincoln",
  "ochiai":"dolinsk","ochotsk":"okhotsk",
  "ochow":"ezhou","oddot":"ordot",
  "odenburg":"sopron","odeska":"odesa",
  "odessa":"odesa","odessos":"varna",
  "odessza":"odesa","odiene":"odienne",
  "odo":"odesa","odonnell":"o donnell",
  "odupongkpehe":"kasoa","oduponkpehe":"kasoa",
  "odz":"lodz","oecussi":"oecusse",
  "oedjoeng pandang":"makassar","oekraine":"ukraine",
  "oestermalm":"ostermalm","ofk":"norfolk",
  "ofo":"ufa","oga":"ogallala",
  "ogbomosho":"ogbomoso","ogd":"ogden",
  "ogden hole":"ogden","ogg":"kahului",
  "ogha pooge":"saint fe","ogmok":"ormoc",
  "ogn":"yonaguni","oguaa":"cape coast",
  "ogum":"ogeum","oguti":"oguchi",
  "oharai":"oarai","ohare":"chicago",
  "ohbu":"obu","ohcejohka":"utsjoki",
  "ohgaki":"ogaki","ohinehou":"lyttelton",
  "ohinerau":"mount hobson","ohiso":"oiso",
  "ohita":"oita","ohkotok":"okotoks",
  "ohlau":"olawa","ohmura":"omura",
  "ohra":"orunia","ohri":"ohrid",
  "ohs":"sohar","ohsaka":"osaka",
  "ohshuu":"oshu","oht":"kohat",
  "ohtawara":"otawara","ohtsu":"otsu",
  "ohtsuki":"otsuki","ohuiarangi":"pigeon mountain",
  "ohunato":"ofunato","ohzora":"ozora",
  "oiartzun":"oyarzun","oimiakon":"oymyakon",
  "oiri mangaia":"oiri","oisida":"oishida",
  "oistins barbados":"oistins","oit":"oita",
  "ojeonggu":"ojeong","ojmjakon":"oymyakon",
  "ojong":"ojeong","ojonggu":"ojeong",
  "ojung":"ojeong","okaiha":"green island",
  "okap":"cap haitien","okaritoiti":"lake windermere",
  "okay":"les cayes","okc":"oklahoma",
  "okcheongun":"okcheon","okchon":"okcheon",
  "okchongun":"okcheon","okd":"sapporo",
  "oke":"okinoerabu","okinosima":"okinoshima",
  "okj":"okayama","okondo":"oquendo",
  "okusiri":"okushiri","olafsfjord":"olafsfjordur",
  "olars":"olari","old dominion":"virginia",
  "old economy pennsylvania":"ambridge pennsylvania","old fig garden":"fresno",
  "old fort madison":"fort madison","old harbor":"old harbour",
  "old line":"maryland","old oakland":"oakland",
  "old saint stephens":"saint stephens","old town belgrade":"stari grad",
  "old town portland oregon":"old town chinatown portland","olgas":"kata tjuta",
  "olinda pe":"olinda","olita":"alytus",
  "oliva gdansk":"oliwa","olivenhain":"carlsbad",
  "olm":"olympia","olmsted minnesota":"olmsted",
  "olmutz":"olomouc","olohega":"swains",
  "olomoucky":"olomouc","olp":"olympic dam",
  "oltinsoy":"altinsay","oly":"olympia",
  "oma":"omaha","omasvuotna":"storfjord",
  "omati":"omachi","omawete":"coopers knob",
  "ome":"nome","omei":"emei",
  "omgung":"eomgung","omh":"urmia",
  "omihatiman":"omihachiman","omisima":"omishima",
  "omodhos":"omodos","omoka penrhyn":"omoka",
  "omskaya":"omsk","onati":"onate",
  "onchon":"oncheon","one sosopo":"onesosopo",
  "oneeheow":"niihau","oneida reservation wi":"oneida indian reservation wisconsin",
  "oneill":"o neill","oneke":"oneeke",
  "onekiritea":"hobsonville","onetahua":"farewell spit",
  "onewa":"northcote pt","ongjingun":"ongjin",
  "ongola":"yaounde","onicha":"onitsha",
  "onigamiinsing":"duluth","onikszty":"anyksciai",
  "onion fried burger capital":"el reno","onisha":"onitsha",
  "onizah":"unaizah","onoatoa":"onotoa",
  "onomiti":"onomichi","onoua":"flower pot",
  "onouea":"onauea","onp":"newport",
  "ons":"onslow","ontinyent":"onteniente",
  "onzyuku":"onjuku","ooarai":"oarai",
  "oodate":"odate","oofunato":"ofunato",
  "oogaki":"ogaki","oogimi":"ogimi",
  "ooimachi":"oimachi","ooiso":"oiso",
  "ooita":"oita","ookawa":"okawa",
  "ool":"gold coast","oom":"cooma",
  "ooma":"umwa","oomura":"omura",
  "oonojo":"onojo","oonojoo":"onojo",
  "oonozyo":"onojo","oos kaap":"eastern cape",
  "oos londen":"east london","oosaka":"osaka",
  "ooshuu":"oshu","oost vlaanderen":"east flanders",
  "oostende":"ostend","oostenrijk":"austria",
  "oot":"onotoa","oota":"ota",
  "ootacamund":"udhagamandalam","ootawara":"otawara",
  "ootemachi":"otemachi","ootsu":"otsu",
  "ootsuka":"otsuka","ootsuki":"otsuki",
  "ootu":"otsu","ooty":"udhagamandalam",
  "oozora":"ozora","oparapara":"samson bay",
  "opareira":"henderson valley","opawaho":"heathcote river",
  "opawikoscikan":"pelican narrows","operperkep":"obihiro",
  "opolskie":"opole","oppeln":"opole",
  "orahovac":"rahovec","oraka":"colac bay",
  "oral":"uralsk","oran salta":"oran",
  "orange bay jamaica":"orange bay","orange free":"free",
  "orangeburgh":"orangeburg","orangecrest":"riverside",
  "oranjestad aruba":"oranjestad","oranjestad saint eustatius":"oranjestad",
  "orany":"varena","orauki":"colac bay",
  "oraumoa":"fighting bay","oravais":"oravainen",
  "orcadas":"orkney","orchard hills":"irvine",
  "ord":"chicago","ordot chalan pago":"chalan pago ordot",
  "ordzhonikidze":"vladikavkaz","ordzhonikidzeabad":"vahdat",
  "orel":"oryol","orenburgskaya":"orenburg",
  "orense":"ourense","orf":"norfolk",
  "orgeev":"orhei","orh":"worcester",
  "orhaniye":"botevgrad","oriola":"orihuela",
  "orissa":"odisha","orkoien":"orcoyen",
  "orlau":"orlova","orleansville":"chlef",
  "orlhac":"aurillac","orlovskaya":"oryol",
  "ormuz":"hormuz","oromiya":"oromia",
  "orongomai":"cass peak","oroomieh":"urmia",
  "orr":"yorketown","orreaga":"roncesvalles",
  "ortelsburg":"szczytno","ortigas pasig":"ortigas central",
  "orua pouanui":"baring head","oruawairua":"blumine",
  "orugallu":"warangal","orumiyeh":"urmia",
  "oruro bolivia":"oruro","orvidek":"burgenland",
  "osaca":"osaka","osakikamizima":"osakikamijima",
  "osansi":"osan","osasco sp":"osasco",
  "osb":"mosul","osel":"saaremaa",
  "oshawa ontario":"oshawa",
  "oshogbo":"osogbo","osino":"oshino",
  "osipovichi":"asipovichy","osjecko baranjska":"osijek baranja",
  "osmanabad":"dharashiv","osorno chile":"osorno",
  "osrednjeslovenska":"central slovenia","osterbotten":"ostrobothnia",
  "ostero":"eysturoy","osterode":"ostroda",
  "osterreich":"austria","ostrolenka":"ostroleka",
  "ostrowo":"ostrow wielkopolski","osumi":"kagoshima",
  "osutoraria":"australia","osyamambe":"oshamambe",
  "osyu":"oshu","otaheite":"tahiti",
  "otahiti":"tahiti","otaipango":"henderson bay",
  "otakaro":"avon river","otakaroro":"half moon bay",
  "otakou":"otago","otamahua":"quail",
  "otanerua":"hatfields beach","otaotahi":"christchurch",
  "otaupiri":"ship cone","otautahi":"christchurch",
  "otepoti":"dunedin","otero co":"otero",
  "oth":"coos bay","othieri":"ozieri",
  "otjomuise":"windhoek","otohuke":"otofuke",
  "otoinepu":"otoineppu","otokitoki":"gollans bay",
  "otomari":"korsakov","otou":"north cape",
  "ottawa ontario":"ottawa","otu":"otsu",
  "otuki":"otsuki","otuti":"otsuchi",
  "otz":"kotzebue","oua":"ouagadougou",
  "ouachita louisiana":"ouachita","ouaga":"ouagadougou",
  "ouaga burkina":"ouagadougou","ouaga dougou":"ouagadougou",
  "ouarai":"oarai","oubu":"obu",
  "oudar meanchey":"oddar meanchey","oudergem":"auderghem",
  "oudomsay":"oudomxay","ougaki":"ogaki",
  "ouganda":"uganda","ouiso":"oiso",
  "ouita":"oita","oulan oude":"ulan ude",
  "oumihachiman":"omihachiman","oumun":"macau",
  "oumura":"omura","ounalashka":"unalaska",
  "ounojo":"onojo","ounojou":"onojo",
  "ouro preto do west ro":"ouro preto do west","ousaka":"osaka",
  "oushu":"oshu","oushuu":"oshu",
  "ousyu":"oshu","outagamie wisconsin":"outagamie",
  "outawara":"otawara","outer harbour":"outer harbor",
  "outer sunset":"saint francisco","outsu":"otsu",
  "outuki":"otsuki","ouzbekistan":"uzbekistan",
  "ouzora":"ozora","ovcha koupel":"ovcha kupel",
  "overlake":"redmond","overton square":"memphis",
  "owaihi":"island of hawaii","owairaka":"mount albert",
  "owairoa":"howick","owari":"aichi",
  "owyhee":"island of hawaii","oxhoft":"oksywie",
  "oyala":"djibloho","oyster harbour":"ladysmith",
  "oyster island nyc":"ellis","oysterbay":"oyster bay",
  "oz":"australia","ozaka":"osaka",
  "ozamis":"ozamiz","ozbekiston":"uzbekistan",
  "oziya":"ojiya","pa an":"hpa an",
  "pa li":"bali","pa te":"bade",
  "paamiut greenland":"paamiut","paasu":"perth",
  "pabaigh":"pabbay","pac heights":"pacific heights saint francisco",
  "pachiao":"baqiao","pachinu":"pachino",
  "pachuca de soto":"pachuca","pachuca hidalgo":"pachuca",
  "pacific beach":"saint diego","pacific harbor":"pacific harbour",
  "pacific palisades":"los angeles","padangbai":"padang bai",
  "padangpanjang":"padang panjang","padena":"padna",
  "padova":"padua","paduke":"paducah",
  "padwa":"padua","pae":"everett",
  "paegam":"baekam","paekawakawa":"island bay",
  "paekhak":"baekhak","paeksok":"baekseok",
  "paengarehia":"twilight beach","paengnyong":"baengnyeong",
  "paengnyongdo":"baengnyeong","paengsong":"paengseong",
  "paepae o tu":"bream tail","paesi bassi":"netherlands",
  "paet riu":"chachoengsao","pafos":"paphos",
  "pagalu":"annobon","pagan":"bagan",
  "paghan":"bagan","pagman":"paghman",
  "pagopago":"pago pago","pagrati":"pangrati",
  "pah":"paducah","pah ute":"mohave",
  "pahar ganj":"paharganj","pahatea":"durden hill",
  "pai ho":"baihe","pai sha":"baisha",
  "paicheng":"baicheng","paiho":"baihe",
  "paijat hame":"paijanne tavastia","paikgacha":"paikgachha",
  "paillaco chile":"paillaco","pain court":"saint louis",
  "paincourt":"saint louis","pais de gales":"wales",
  "pais vasco":"basque country","paises baixos":"netherlands",
  "paises bajos":"netherlands","paisha":"baisha",
  "paislig":"paisley","pajakoemboeh":"payakumbuh",
  "pajusi":"paju","pakhoi":"beihai",
  "pakihiwitahi":"mount mackenzie","pakky":"pakenham",
  "paksan":"pakxan","paktau":"beitou",
  "paktiya":"paktia","pakxe":"pakse",
  "palangkaraya":"palangka raya","palaos":"palau",
  "palastina":"palestine","paldalgu":"paldal",
  "paleo faliro":"palaio faliro","palermu":"palermo",
  "palestina":"palestine","palghat":"palakkad",
  "palikao":"tighennif","palilug":"goods island",
  "palime":"kpalime","palmares pe":"palmares",
  "palmas to":"palmas","palmeira dos indios al":"palmeira dos indios",
  "palmer alaska":"palmer","palmetto":"south carolina",
  "palmie":"palmerston north","palmnicken":"yantarny",
  "palmy":"palmerston north","palsan":"balsan",
  "pamanzi":"pamandzi","pampeluna":"pamplona",
  "pamutana":"palmerston north","pan chiao":"banqiao",
  "panama stadt":"panama","pancarevo":"pancharevo",
  "panchagar":"panchagarh","panchiao":"banqiao",
  "panchin":"panjin","pancsova":"pancevo",
  "panevezio":"panevezys","pangbae":"bangbae",
  "panghak":"banghak","panghwa":"banghwa",
  "pangkalan boen":"pangkalan bun","pangkalpinang":"pangkal pinang",
  "pangkio":"banqiao","pango pango":"pago pago",
  "pangopango":"pago pago","pangyodong":"pangyo",
  "panjab":"punjab","panjim":"panaji",
  "pankratz":"pankrac","panlung":"panlong",
  "panniqtuuq":"pangnirtung","panormus":"palermo",
  "panpo":"banpo","panslaish":"panchlaish",
  "pansong":"bansong","pantai ikan terbang":"flying fish cove",
  "pante makasar":"pante macassar","panther lake":"kent",
  "panyeo":"banyeo","panzacola":"pensacola",
  "paoan":"baoan","paochi":"baoji",
  "paochung":"baozhong","paoki":"baoji",
  "paoshan":"baoshan","paoting":"baoding",
  "paotou":"baotou","papa apoho":"lisianski",
  "papaioea":"palmerston north","papantla de olarte":"papantla",
  "papaoioea":"palmerston north","papawhero":"mount moturoa",
  "papeete french polynesia":"papeete","papeete tahiti":"papeete",
  "papillon":"papillion","papouasie nouvelle guinee":"papua new guinea",
  "papua central":"central papua","papua neuguinea":"papua new guinea",
  "papua niugini":"papua new guinea","papua nueva guinea":"papua new guinea",
  "papua pegunungan":"highland papua","papua south":"south papua",
  "papua west":"west papua","papua west daya":"southwest papua",
  "paquistan":"pakistan","paradise newfoundland":"paradise",
  "paragua":"palawan","parahyba":"paraiba",
  "paraiso panama":"paraiso","paramaribo suriname":"paramaribo",
  "parana entre rios":"parana","paranaple":"devonport",
  "paraparam":"paraparaumu","parati":"paraty",
  "parauapebas pa":"parauapebas","parawai":"thames",
  "parco":"sinclair","pardes hanna":"pardes hanna karkur",
  "pardubicky":"pardubice","pardubitz":"pardubice",
  "parentium":"porec","parenzo":"porec",
  "parepare":"pare pare","pargas":"parainen",
  "parigi":"paris","parijs":"paris",
  "parintins am":"parintins","pariroa":"castle mount",
  "parirua":"porirua","paris dos tropicos":"manaus",
  "paris of the plains":"kansas","paris of the south":"asheville",
  "paris texas":"paris","parish of caddo":"caddo",
  "parish of east baton rouge":"east baton rouge","parish of lafayette la":"lafayette",
  "parish of natchitoches":"natchitoches","parish of orleans":"orleans",
  "pariwhero":"red rocks","pariz":"paris",
  "parizs":"paris","parkany":"sturovo",
  "parkhar":"farkhor","parkrose":"portland",
  "parnaiba pi":"parnaiba","parnamirim rn":"parnamirim",
  "paroisse dorleans":"orleans","parra":"parramatta",
  "parral chihuahua":"hidalgo south parral","partschins":"parcines",
  "pasaia":"pasajes","pasar kliwon":"pasarkliwon",
  "pasarminggu":"pasar minggu","pasikuda":"pasikudah",
  "pasir putih ipoh":"pasir puteh","pasirris":"pasir ris",
  "pasmakli":"smolyan","paso":"paso robles",
  "paso south north":"ciudad juarez","pasoeroean":"pasuruan",
  "passarowitz":"pozarevac","pasto colombia":"pasto",
  "pataliputra":"patna","patan":"lalitpur",
  "patani":"pattani","pataway":"burnie",
  "paterson nj":"paterson","pathumthani":"pathum thani",
  "patjitan":"pacitan","patli":"bali",
  "patos pb":"patos","patrai":"patra",
  "patras":"patra","patuatini":"jacksons reef",
  "patzcuaro michoacan":"patzcuaro","pauakaiwawe":"mclarens bay",
  "paue":"pau","paul atuk":"paulatuk",
  "paul pietersburg":"edumbe","pauliceia":"saint paulo",
  "paulis":"isiro","paulpietersburg":"edumbe",
  "paumotu":"tuamotu","pawtucket rhode":"pawtucket",
  "payao":"phayao","payne bay":"kangirsuk",
  "pays bas":"netherlands","pays de galles":"wales",
  "paysandu uruguay":"paysandu","paz":"poza rica",
  "pbc":"puebla","pbi":"west palm beach",
  "pbo":"paraburdoo","pce":"ponce",
  "pcis":"kanton","pcl":"pucallpa",
  "pcn":"picton","pd":"pt dickson",
  "pdl":"ponta delgada","pdn":"parndana",
  "pdt":"pendleton","pdx":"portland",
  "peace garden":"north dakota","peaceful side of the smokies":"townsend",
  "peach":"georgia","peairt":"perth",
  "peanut capital of the world":"dothan","pearl harbor hawaii":"pearl harbor",
  "pearl lagoon":"laguna de perlas","pec":"peja",
  "pechino":"beijing","pecuh":"pecs",
  "pedro la":"saint pedro los angeles","pedzeh ki":"wrigley",
  "pegeia":"peyia","pegu":"bago",
  "pei":"prince edward island","pei kan":"beigan",
  "pei men":"beimen","pei tun":"beitun",
  "peihai":"beihai","peikan":"beigan",
  "peikang":"beigang","peilin":"beilin",
  "peimen":"beimen","peinan":"beinan",
  "peini":"punta gorda","peiping":"beijing",
  "peipu":"beipu","peiraias":"piraeus",
  "peiregus":"perigueux","peiteng":"petange",
  "peiteus":"poitiers","peitou":"beitou",
  "peitun":"beitun","pek":"beijing",
  "pekin":"beijing","peking":"beijing",
  "pelabuhan klang":"pt klang","pelew":"palau",
  "pelican":"louisiana","pelly bay":"kugaaruk",
  "peloponnisos":"peloponnese","pelotas rs":"pelotas",
  "pen y bont ar ogwr":"bridgend","penacook":"concord",
  "penarlag":"hawarden","pendjaringan":"penjaringan",
  "pendzhikent":"panjakent","penetang":"penetanguishene",
  "penetangore":"kincardine","penfro":"pembroke",
  "peng hu":"penghu","pengchau":"peng chau",
  "pengchou":"pengzhou","pengkhe":"pingxi",
  "pengna":"pinglin","pengpu":"bengbu",
  "penhsi":"benxi","penjakent":"panjakent",
  "penn an wlas":"lands end","penn ar bed":"finistere",
  "pennington co":"pennington","pennington south dakota":"pennington",
  "penno":"pennant hills","pennrynn":"penryn",
  "pennsans":"penzance","penriff":"penrith",
  "penybont ar ogwr":"bridgend","penzenskaya":"penza",
  "peoples republic of berkeley":"berkeley california","peoples republic of boulder":"boulder colorado",
  "peoseu":"perth","pepperellborough":"biddeford",
  "peq":"pecos","pequim":"beijing",
  "per":"perth","pera":"beyoglu",
  "pereira colombia":"pereira","pergamon":"bergama",
  "perico jujuy":"perico","perla tapatia":"guadalajara",
  "permskaya":"perm","pernau":"parnu",
  "peroat":"beru","perou":"peru",
  "perpinan":"perpignan","perpinya":"perpignan",
  "persia":"iran","perth east":"east perth",
  "perth north":"north perth","perth south":"south perth",
  "perth west":"west perth","perusia":"perugia",
  "pescadores":"penghu","petach tikva":"petah tikva",
  "petalax":"petolahti","petapa guatemala":"petapa",
  "petchaburi":"phetchaburi","peterborough ontario":"peterborough",
  "peterehema":"bethlehem","peterwardein":"petrovaradin",
  "petit paris":"saint martinville","petit popo":"aneho",
  "petit sault":"edmundston","petite roche":"little rock",
  "petites antilles":"lesser antilles","petosega":"petoskey",
  "petrified forest np":"petrified forest national park","petrinia":"petrinja",
  "petrograd":"saint petersburg","petropavlovsk":"petropavl",
  "petropavlovsk kamchatskiy":"petropavlovsk kamchatsky","petropavlovsk kamtchatski":"petropavlovsk kamchatsky",
  "petropavlovsk na kamchatke":"petropavlovsk kamchatsky","petropawlowsk kamtschatski":"petropavlovsk kamchatsky",
  "petrozseny":"petrosani","pettau":"ptuj",
  "petyonvil":"petion ville","pewek":"pevek",
  "pga":"page","pgd":"punta gorda",
  "pgv":"greenville","phan rang":"phan rang thap cham",
  "phang ou":"penghu","phangfu":"penghu",
  "phangnga":"phang nga","phangou":"penghu",
  "phanthiet":"phan thiet","phatthaya":"pattaya",
  "phc":"pt harcourt","phe":"pt hedland",
  "pheonix":"phoenix","phetburi":"phetchaburi",
  "philippeville":"skikda","philippinen":"philippines",
  "philippopolis":"plovdiv","philipsburg saint maarten":"philipsburg",
  "phillipsburg":"philipsburg","philly":"philadelphia",
  "phinchin":"pingzhen","phinney ridge":"seattle",
  "phintung":"pingtung","phira":"fira",
  "phl":"philadelphia","phnompenh":"phnom penh",
  "phnum penh":"phnom penh","pho":"pt hope",
  "phocaea":"foca","phoenixinseln":"phoenix",
  "phongsali":"phongsaly","phonsavanh":"phonsavan",
  "phra nakhon si ayutthaya":"ayutthaya","phu xuan":"hue",
  "phumyhung":"phu my hung","phunhuan":"phu nhuan",
  "phuntsholing":"phuentsholing","phuquoc":"phu quoc",
  "phutho":"phu tho","phuyen":"phu yen",
  "phx":"phoenix","phyathai":"phaya thai",
  "pi tou":"pitou","piauhy":"piaui",
  "picardie":"picardy","piccy":"picton",
  "picos pi":"picos","piecock":"paekakariki",
  "piedras negras coahuila":"piedras negras","piemonte":"piedmont",
  "pienliang":"kaifeng","pierpont":"ventura",
  "piet retief":"emkhondo","pieter maritzburg":"pietermaritzburg",
  "pietersburg":"polokwane","pietropawlowsk kamczacki":"petropavlovsk kamchatsky",
  "pigs eye":"saint paul","pigs eye landing minnesota":"saint paul",
  "pih":"pocatello","pihemanu":"midway atoll",
  "pike creek":"kenosha","pikihatiti":"pt pegasus",
  "pikikirunga":"caanan downs","pikimai":"church hill",
  "pikirakatahi":"mount earnslaw","pile o bones":"regina",
  "pilgrim rest":"pilgrims rest","pill hill":"first hill",
  "pill hill seattle":"first hill seattle","pillau":"baltiysk",
  "pillistfer":"pilistvere","pima arizona":"pima",
  "pima co":"pima","pimicikamak":"cross lake",
  "pin tong":"pingtung","pinang":"penang",
  "pinchgut":"fort denison","pindamonhangaba sp":"pindamonhangaba",
  "pindi":"rawalpindi","pine tree":"maine",
  "pineapple isle hawaii":"lanai","ping chen":"pingzhen",
  "ping dong":"pingtung","ping hsi":"pingxi",
  "ping lin":"pinglin","ping tung":"pingtung",
  "ping xi":"pingxi","ping zhen":"pingzhen",
  "pingchen":"pingzhen","pingdong":"pingtung",
  "pinghsi":"pingxi","pingjhen":"pingzhen",
  "pingku":"pinggu","pingshek":"ping shek",
  "pingsi":"pingxi","pingtu":"pingdu",
  "pinguente":"buzet","pinmatik":"rocky cape",
  "pintong":"pingtung","pinyang":"binyang",
  "pioneer meadows":"sparks","pioneer square":"seattle",
  "piopiotahi":"milford sound","pir":"pierre",
  "pirano":"piran","piraquara pr":"piraquara",
  "pireka":"low neck bay","piripaua":"spy glass pt",
  "pirrama":"pyrmont","pirshaghi":"pirshagi",
  "piruzi":"piroozi","pisaq":"pisac",
  "pisco peru":"pisco","pishan":"bishan",
  "pishpek":"bishkek","pisino":"pazin",
  "piskent":"pskent","pistian":"piestany",
  "pistorium":"pistoia","pit":"pittsburgh",
  "pitakwa":"pt harcourt","pitic":"hermosillo",
  "pito one":"petone","pitsanulok":"phitsanulok",
  "piu":"piura","piura peru":"piura",
  "piwakawaka":"methven","piwhane":"spirits bay",
  "pj":"petaling jaya","pke":"parkes",
  "pkr":"pokhara","placentia":"placencia",
  "planvour":"ploemeur","plattsburg ny":"plattsburgh",
  "playa vista":"los angeles","plch":"christmas island",
  "pleasure ridge park":"louisville","plei ku":"pleiku",
  "pleskau":"pskov","plettenberg baai":"plettenberg bay",
  "plevna":"pleven","plevne":"pleven",
  "plfa":"fanning island","plg":"prospect lefferts gardens",
  "plg brooklyn":"prospect lefferts gardens","pliberk":"bleiburg",
  "plo":"pt lincoln","ploermael":"ploermel",
  "plu":"puyallup","plum creek":"lexington",
  "plungiany":"plunge","plwn":"washington island",
  "plymouth montserrat":"plymouth","plzen":"pilsen",
  "plzensky":"pilsen","pmc":"pt montt",
  "pmr":"palmerston north","png":"papua new guinea",
  "pnh":"phnom penh","pnom penh":"phnom penh",
  "pnq":"pune","pnr":"pt noire",
  "pns":"pensacola","poatiri":"mount charles",
  "pobwon":"beobwon","pocheonsi":"pocheon",
  "pochon":"pocheon","pochonsi":"pocheon",
  "pochow":"bozhou","poczdam":"potsdam",
  "podbonesec":"pulfero","podejuch":"podjuchy",
  "podgorz":"podgorze","podiebrad":"podebrady",
  "podkarpackie":"subcarpathian","podol kyiv":"podil",
  "podpe":"pt de paix","podravska":"drava",
  "poduiane":"poduyane","podujevo":"podujeva",
  "poerbalingga":"purbalingga","poeroek tjahoe":"puruk cahu",
  "poerwokerto":"purwokerto","poerworedjo":"purworejo",
  "poeun":"boeun","pogae":"bogae",
  "pohangsi":"pohang","pohatu":"flea bay",
  "pohjanmaa":"ostrobothnia","pointe a pitre guadeloupe":"pointe a pitre",
  "pointe noire congo":"pt noire","pointe pescade":"rais hamidou",
  "poio":"poyo","pok liu chau":"lamma",
  "pokatu":"winton","pokchon":"bokcheon",
  "pokfulam":"pok fu lam","pokhara lekhnath":"pokhara",
  "pokhra":"pokhara","pokohinu":"burgess",
  "poky":"pocatello","pola istria":"pula",
  "polam":"po lam","polanga":"palanga",
  "polatsk":"polotsk","polen":"poland",
  "pollobi":"pallabi","pollseath":"polzeath",
  "pologne":"poland","polonia":"poland",
  "polska":"poland","poltavska":"poltava",
  "polynesie francaise":"french polynesia","pom":"pt moresby",
  "pom prap":"pom prap sattru phai","pomberuk":"murray bridge",
  "pomchon":"beomcheon","pomil":"beomil",
  "pomir":"pamir","pomo":"beomeo",
  "pomorskie":"pomeranian","pomorze":"pomerania",
  "pomurska":"mura","ponape":"pohnpei",
  "ponary":"paneriai","ponce puerto rico":"ponce",
  "pondi":"pontivy","pondicherry":"puducherry",
  "pondokaren":"pondok aren","pondokgede":"pondok gede",
  "pondong":"beondong","pondy":"puducherry",
  "poneke":"wellington","pongchon":"bongcheon",
  "ponggol":"punggol","ponghu":"penghu",
  "ponghwa":"bonghwa","ponghwagun":"bonghwa",
  "pongso":"lanyu","pongso no tao":"lanyu",
  "poniemun":"panemune","poniewiez":"panevezys",
  "ponokahkitapi":"ponoka","ponsrys":"wadebridge",
  "ponta delgada azores":"ponta delgada","ponta grossa pr":"ponta grossa",
  "ponteareas":"puenteareas","pontedeume":"puentedeume",
  "poona":"pune","poonak":"punak",
  "popayan colombia":"popayan","populonia":"piombino",
  "porapora":"bora bora","porlwi":"pt louis",
  "porsangu":"porsanger","porsenchey":"pou senchey",
  "porth ia":"saint ives","porth kovrek":"coverack",
  "porthaethwy":"menai bridge","porthia":"saint ives",
  "porthynys":"mousehole","porthysek":"pt isaac",
  "portivechju":"porto vecchio","portland maine":"portland",
  "portmore jamaica":"ptmore","porto":"oporto",
  "porto alegre rs":"porto alegre","porto alexandre":"tombua",
  "porto amboim":"gabela","porto amelia":"pemba",
  "porto dos casais":"porto alegre","porto farina":"ghar el melh",
  "porto ingles":"cidade do pt ingles","porto luis":"pt louis",
  "porto moniz madeira":"pt moniz","porto rico":"puerto rico",
  "porto south son":"pt south son","porto velho ro":"porto velho",
  "portogallo":"portugal","portola springs":"irvine",
  "portorose":"portoroz","portoviejo ecuador":"ptoviejo",
  "portsmouth dominica":"ptsmouth","portu turre":"porto torres",
  "portupalu":"portopalo","porubanek":"kirtimai",
  "poruma":"coconut","poryong":"boryeong",
  "poryongsi":"boryeong","pos chiquito aruba":"pos chiquito",
  "posadas misiones":"posadas","posat":"pursat",
  "posavska":"lower sava","posen":"poznan",
  "posi":"perth","posong":"boseong",
  "posonggun":"boseong","poste de la baleine":"kuujjuarapik",
  "poste des attakapas":"saint martinville louisiana","poste des natchitoches":"natchitoches louisiana",
  "poste vincennes":"vincennes indiana","postumia":"postojna",
  "postyen":"piestany","posung":"poseung",
  "poswol":"pasvalys","potakere":"pt chalmers",
  "potgietersrus":"mokopane","potirepo":"pt william",
  "potiriwi":"pt levy","potoprens":"pt au prince",
  "potosi bolivia":"potosi","potrero hill":"saint francisco",
  "pottawattamie iowa":"pottawattamie","poulo condor":"con dao",
  "poulo condore":"con dao","poun":"boeun",
  "poungun":"boeun","pourangahau":"mount robert",
  "pousan":"busan","pouthisat":"pursat",
  "poverty flats":"redding","povungnituk":"puvirnituq",
  "powellhurst gilbert":"portland","poza rica de hidalgo":"poza rica",
  "pozesko slavonska":"pozega slavonia","poznyaki":"pozniaky",
  "pozsony":"bratislava","pozsonybeszterce":"zahorska bystrica",
  "pozsonyhidegkut":"dubravka","pozsonypuspoki":"podunajske biskupice",
  "ppa":"pampa","ppg":"pago pago",
  "ppp":"proserpine","ppq":"paraparaumu",
  "pps":"puerto princesa","ppt":"papeete",
  "pqq":"pt macquarie","praag":"prague",
  "prad am stilfserjoch":"prato allo stelvio","prada de conflent":"prades",
  "prag":"prague","praga":"prague",
  "praha":"prague","prahran south":"south prahran",
  "prai":"perai","prairie la crosse":"la crosse",
  "prakhanong":"phra khanong","prampir makara":"prampir meakkakra",
  "prapotno":"prepotto","pratas":"dongsha",
  "pravet":"prawet","prb":"paso robles",
  "prc":"prescott","preah sihanouk":"sihanoukville",
  "preahvihear":"preah vihear","preak pnov":"prek pnov",
  "preastabhaig":"prestwick","prely":"preili",
  "preny":"prienai","prerau":"prerov",
  "preschau":"presov","presidio de saint pedro de la conquista south pitic":"hermosillo",
  "presidio heights":"saint francisco","presidio saint agustin south tucson":"tucson",
  "presovsky":"presov","presporok":"bratislava",
  "presqueisle":"presque","pressburg":"bratislava",
  "preussisch eylau":"bagrationovsk","preussisch holland":"paslek",
  "preussisch stargard":"starogard gdanski","pri":"praslin",
  "pribilofs":"pribilof","primavera do east mato grosso":"primavera do east",
  "primorskiy":"primorsky","primorsko goranska":"primorje gorski kotar",
  "primorsko notranjska":"littoral inner carniola","primorye":"primorsky",
  "prince george british columbia":"prince george","prince rupert british columbia":"prince rupert",
  "princess anne":"virginia beach","prishtina":"pristina",
  "prishtine":"pristina","prisztina":"pristina",
  "privigye":"prievidza","prizreni":"prizren",
  "proddatur":"proddaturu","prome":"pyay",
  "promontor":"budafok","prossnitz":"prostejov",
  "proveis":"proves","providence rhode":"providence",
  "provideniia":"provideniya","province north":"north",
  "province south":"south","provintia":"chihkan",
  "prowidenija":"provideniya","prupria":"propriano",
  "prusa":"bursa","przhevalsk":"karakol",
  "psc":"pasco","psg":"petersburg",
  "psiri":"psyrri","pskovskaya":"pskov",
  "psm":"portsmouth","pso":"pasto",
  "psp":"palm springs","pt albona":"rabac",
  "pt alegre rs":"pt alegre","pt amelia":"pemba",
  "pt an dunain":"portadown","pt antonio jamaica":"pt antonio",
  "pt au prince haiti":"pt au prince","pt aux basques":"channel pt aux basques",
  "pt ayora galapagos":"pt ayora","pt aysen chile":"pt aysen",
  "pt baquerizo moreno galapagos":"pt baquerizo moreno","pt barrow":"utqiagvik",
  "pt blair":"sri vijaya puram","pt brabant":"tuktoyaktuk",
  "pt casado paraguay":"pt casado","pt chev":"pt chevalier",
  "pt clarence":"malabo","pt cortes honduras":"pt cortes",
  "pt defiance":"tacoma","pt des galets":"le pt",
  "pt elizabeth":"gqeberha","pt esperidiao mato grosso":"pt esperidiao",
  "pt etienne":"nouadhibou","pt florence":"kisumu",
  "pt fortin trinidad":"pt fortin","pt francqui":"ilebo",
  "pt franqui":"ilebo","pt grande ap":"pt grande",
  "pt harrison":"inukjuak","pt herald":"nsanje",
  "pt howe bahamas":"pt howe","pt ingles":"cidade do pt ingles",
  "pt iradier":"cogo","pt jackson":"sydney harbour",
  "pt keats":"wadeye","pt la cruz venezuela":"pt la cruz",
  "pt la joie":"charlottetown","pt lairge":"waterford",
  "pt laoise":"portlaoise","pt loma":"saint diego",
  "pt louis guadeloupe":"pt louis","pt luis":"pt louis",
  "pt lyautey":"kenitra","pt mac":"pt macquarie",
  "pt madero":"puerto madero","pt madryn chubut":"pt madryn",
  "pt margot haiti":"pt margot","pt maria jamaica":"pt maria",
  "pt morant jamaica":"pt morant","pt mourant guyana":"pt mourant",
  "pt murtinho ms":"pt murtinho","pt nacional to":"pt nacional",
  "pt natales chile":"pt natales","pt novo cape verde":"pt novo",
  "pt octay chile":"pt octay","pt of tacoma":"tacoma",
  "pt piritu venezuela":"pt piritu","pt plata dominican":"pt plata",
  "pt principe":"camaguey","pt safaga":"safaga",
  "pt saint lucie fl":"pt saint lucie","pt salut haiti":"pt salut",
  "pt sarnia":"sarnia","pt seguro ba":"pt seguro",
  "pt siles bolivia":"pt siles","pt stanley":"stanley",
  "pt swettenham":"pt klang","pt varas chile":"pt varas",
  "pt velho ro":"pt velho","pt villamil galapagos":"pt villamil",
  "pt walter ac":"pt walter","ptj":"portland",
  "ptown":"provincetown","pts":"pittsburg",
  "pu li":"puli","puan":"buan",
  "puangun":"buan","puarik":"buariki",
  "pub":"pueblo","pucallpa peru":"pucallpa",
  "puchon":"bucheon","puchonsi":"bucheon",
  "pudukottai":"pudukkottai","puebla de los angeles":"puebla",
  "puebla de zaragoza":"puebla","puebla puebla":"puebla",
  "pueblo de los angeles":"los angeles","pueblo de saint jose de guadalupe":"saint jose",
  "pueblo of acoma":"acoma","pueblo of cochiti":"cochiti",
  "pueblo of isleta":"isleta","pueblo of laguna":"laguna",
  "pueblo of picuris":"picuris","pueblo of pojoaque":"pojoaque",
  "pueblo of sandia":"sandia","pueblo of taos":"taos",
  "pueblo of tesuque":"tesuque","puerh":"puer",
  "puerto aisen":"puerto aysen","puerto argentino":"stanley",
  "puerto ayora":"pt ayora","puerto bahia":"cobija",
  "puerto baquerizo moreno":"pt baquerizo moreno","puerto barrios guatemala":"puerto barrios",
  "puerto caballos":"saint pedro sula","puerto cabezas":"bilwi",
  "puerto cabezas nicaragua":"bilwi","puerto cordova":"cordova",
  "puerto cortes":"pt cortes","puerto de mogan gran canaria":"pt de mogan",
  "puerto las penas":"puerto vallarta","puerto limon":"limon",
  "puerto mexico veracruz":"coatzacoalcos","puerto montt":"pt montt",
  "puerto naos la palma":"pt naos","puerto plata":"pt plata",
  "puerto presidente stroessner":"ciudad south east","puerto valdez":"valdez",
  "puerto vallarta jalisco":"puerto vallarta","pug":"pt augusta",
  "puglia":"apulia","pugok":"bugok",
  "puhahonu":"gardner pinnacles","puhiwaero":"south west cape",
  "puhsin":"puxin","puk":"pukapuka",
  "pukaha":"mount bruce","pukaka":"marsland hill",
  "pukatea":"whites bay","pukatja":"ernabella",
  "pukeahurangi":"jumbo","pukeamoamo":"mitre",
  "pukeatua":"dyers pass","pukehinahina":"street pa",
  "pukekawa":"auckland domain","pukeone":"mount campbell",
  "puketapapa":"mount roskill","puketeraki":"karitane",
  "pukewiwi":"mount roskill","pukhansan":"bukhansan",
  "pukorokoro":"miranda","pul i alam":"pul east alam",
  "pul i khumri":"pul east khumri","pulaski arkansas":"pulaski",
  "pulau blakang mati":"sentosa","pulau cocos":"cocos keeling",
  "pulau krismas":"christmas island","pulau luar":"horsburgh",
  "pulau panjang":"west island","pulau pinang":"penang",
  "pulau selma":"home island","pulau tikus":"direction island",
  "pulgwang":"bulgwang","pulogadung":"pulo gadung",
  "pulu atas":"south island","pulu kokos":"cocos keeling",
  "pulu luar":"horsburgh","pulu pandan":"misery island",
  "pulu panjang":"west island","pulu selma":"home island",
  "pulu siput":"goat island","pulu tikus":"direction island",
  "pulu wak bangka":"turtle island","pumpkin capital of the world":"morton",
  "pumpkinville":"phoenix","punaauia tahiti":"punaauia",
  "punalu u":"punaluu","pundang":"bundang",
  "pundanggu":"bundang","pungnae":"buknae",
  "punta gorda belize":"punta gorda","punta south east uruguay":"punta south east",
  "puntan dos amantes":"two lovers pt","puntarenas costa rica":"puntarenas",
  "puntataytay":"punta taytay","punu":"puno",
  "puotewheke":"scuffle","puowaina":"punchbowl",
  "pupyong":"bupyeong","pupyonggu":"bupyeong",
  "puq":"punta arenas","puroa":"boar hill",
  "purt chiarn":"pt erin","purt le muire":"pt saint mary",
  "purt ny h inshey":"peel","puruma":"coconut",
  "purushapura":"peshawar","pus":"busan",
  "pusan":"busan","pusanjin":"busanjin",
  "pusanjingu":"busanjin","pusin":"puxin",
  "putai":"budai","putali sadak":"putalisadak",
  "putalina":"oyster cove","putaringamotu":"riccarton",
  "putaritari":"butaritari","putauaki":"mount edgecumbe",
  "putia":"puthia","putien":"putian",
  "putuqsi":"potosi","putz":"puzi",
  "putzig":"puck","putzu":"puzi",
  "puu ohia":"tantalus","puuloa":"pearl harbor",
  "puw":"pullman","puyen":"puyan",
  "puyo":"buyeo","puzih":"puzi",
  "pvd":"providence","pvg":"shanghai",
  "pvr":"puerto vallarta","pvu":"provo",
  "pvw":"plainview","pwm":"portland",
  "pxm":"puerto escondido","pxu":"pleiku",
  "pye":"penrhyn","pyeongchanggun":"pyeongchang",
  "pyeongtaeksi":"pyeongtaek","pyeongyang":"pyongyang",
  "pyi gyi dagun":"pyigyidagun","pyinoolwin":"pyin oo lwin",
  "pylstaart":"ata","pyongchang":"pyeongchang",
  "pyongchanggun":"pyeongchang","pyongchon":"pyeongchon",
  "pyongtaek":"pyeongtaek","pyongtaeksi":"pyeongtaek",
  "pyt yakh":"pytyakh","pythagorion":"pythagoreio",
  "qaaktugvik":"kaktovik","qabala":"gabala",
  "qabis":"gabes","qacentina":"constantine",
  "qafsah":"gafsa","qaitbay":"qaitbey",
  "qala i naw":"qala east naw","qalali":"galali",
  "qalimah":"guelma","qaluyaat":"nelson",
  "qamanittuaq":"baker lake","qamishlo":"qamishli",
  "qanatir al khayriyah":"qanatir el khairiya","qandahar":"kandahar",
  "qaqortoq greenland":"qaqortoq","qaraghandy":"karaganda",
  "qaraqalpaqstan":"karakalpakstan","qarrunaq":"kokhanok",
  "qartaj":"carthage","qasantinah":"constantine",
  "qaseem":"qassim","qashqadaryo":"kashkadarya",
  "qasigiannguit greenland":"qasigiannguit","qasr al nil":"qasr el nil",
  "qausuittuq":"resolute","qayrawan":"kairouan",
  "qazan":"kazan","qazaqstan":"kazakhstan",
  "qazax":"gazakh","qc":"quebec",
  "qemiln":"post falls","qerrulliik":"kotlik",
  "qeshqer":"kashgar","qi du":"qidu",
  "qi jin":"qijin","qi mei":"qimei",
  "qi shan":"qishan","qian jin":"qianjin",
  "qian zhen":"qianzhen","qiao tou":"qiaotou",
  "qibili":"kebili","qidhfa":"qidfa",
  "qigiqtaq":"shishmaref","qikertaq":"kodiak",
  "qikiktagruk":"kotzebue","qikiqtaaluk":"baffin",
  "qikiqtagruk":"kotzebue","qikiqtaq":"kotzebue",
  "qina":"qena","qing shui":"qingshui",
  "qinuyang":"south naknek","qipneq":"kipnuk",
  "qixsix":"kiska","qiziriq":"kizirik",
  "qld":"queensland","qoqon":"kokand",
  "qoraqalpogiston":"karakalpakstan","qosqo":"cusco",
  "qostanai":"kostanay","qostanay":"kostanay",
  "qous":"qus","qro":"queretaro",
  "qtown":"queenstown","quangnam":"quang south",
  "quarrybay":"quarry bay","quchapampa":"cochabamba",
  "que que":"kwekwe","queen anne":"seattle",
  "queen city charlotte":"charlotte","queen city cincinnati":"cincinnati",
  "queen city of south arkansas":"el dorado","queen city of the mountains":"hazard",
  "queen city of the north":"virginia","queen city of the ozarks":"springfield",
  "queen city of the plains":"denver","queen city of the prairie":"dickinson",
  "queen city of the rockies":"helena","queen city of the teche":"new iberia",
  "queen city of the trails":"independence","queen of the copper camps":"bisbee",
  "queen of the cowtowns":"dodge","queenie":"queenstown",
  "queens ny":"queens","quelpart":"jeju",
  "quemoy":"kinmen","queretaro de arteaga":"queretaro",
  "queretaro mexico":"queretaro","quetzaltenango guatemala":"quetzaltenango",
  "quevedo ecuador":"quevedo","qui nhon":"quy nhon",
  "quibdo colombia":"quibdo","quieve":"kyiv",
  "quilandy":"koyilandy","quillacollo bolivia":"quillacollo",
  "quilmes buenos aires":"quilmes","quilon":"kollam",
  "quinhon":"quy nhon","quinnipiac":"new haven",
  "quinshasa":"kinshasa","quinxasa":"kinshasa",
  "quioto":"kyoto","quiribati":"kiribati",
  "quispamsis new brunswick":"quispamsis","quisqueya":"hispaniola",
  "quito ecuador":"quito","qulaybiyah":"kelibia",
  "qumul":"hami","qunduz":"kunduz",
  "qunfudhah":"al qunfudhah","quqon":"kokand",
  "qurghonteppa":"bokhtar","qurtuba":"qortuba",
  "quryat":"qurayyat","qusantina":"constantine",
  "qusqu":"cusco","qutekcak":"seward",
  "quwayiyah":"al quwayiyah","quwaysina":"quesna",
  "quwutsun":"cowichan","quynhon":"quy nhon",
  "qyzylorda":"kyzylorda","raab":"gyor",
  "raasepori":"raseborg","raavroe":"roros",
  "rachgia":"rach gia","radaa":"rada",
  "radelaide":"adelaide","radeli ko":"fort good hope",
  "radnorshire":"powys","radwiliszki":"radviliskis",
  "rae edzo":"behchoko","rae lakes":"gameti",
  "ragnit":"neman",
  "rah al gdid":"paola","rahal gdid":"paola",
  "rahmel":"rumia","rahui pokeka":"huntly",
  "rai":"praia","raichikhinsk":"raychikhinsk",
  "railroad square":"saint rosa","rainier beach":"seattle",
  "rainier valley":"seattle","raizenstadt":"taban",
  "rajathevi":"ratchathewi","rajin":"rasin",
  "rajshaye":"rajshahi","rak":"ras al khaimah",
  "rakahuri":"ashley river","rakarana":"raglan",
  "rakauroa":"torrent bay","rakiszki":"rokiskis",
  "rakituma":"preservation inlet","rakiura":"stewart island",
  "rakovitsa":"rakovica","raleigh nc":"raleigh",
  "ramnad":"ramanathapuram","ranai":"lanai",
  "rancagua chile":"rancagua","rancho bernardo":"saint diego",
  "rancho penasquitos":"saint diego","rancho simi california":"simi valley california",
  "rangiaotea":"pitt","rangiauria":"pitt",
  "rangimata rau":"pt chevalier","rangitahua":"kermadec",
  "rangitoto ki te tonga":"durville","rangoon":"yangon",
  "rankin inlet nunavut":"rankin inlet","rankosi":"rankoshi",
  "rann an der save":"brezice","rap":"rapid",
  "rapa nui":"easter","rappel":"rapla",
  "rappoltsweiler":"ribeauville","rar":"rarotonga",
  "raroha":"central island","rarotonga cook":"rarotonga",
  "ras al ain":"ras al ayn","ras al barr":"ras el bar",
  "ras al khaymah":"ras al khaimah","ras at tin":"ras el tin",
  "rason":"nason","rass":"ar rass",
  "rastenburg":"ketrzyn","ratburi":"ratchaburi",
  "rath eanaigh":"raheny","rath maonais":"rathmines",
  "rathnapura":"ratnapura","ratibor":"raciborz",
  "ratisbon":"regensburg","ratisbonne":"regensburg",
  "ratmanov":"big diomede","rato":"luodong",
  "rattanakiri":"ratanakiri","ratyzbona":"regensburg",
  "ratzersdorf":"raca","raukapuka":"geraldine",
  "raukawa moana":"cook strait","raumo":"rauma",
  "rauschen":"svetlogorsk","ravena":"ravenna",
  "rawanawi":"rawannawi","rawanduz":"rawandiz",
  "rawson chubut":"rawson","rayyan":"al rayyan",
  "razavi khorasan":"khorasan razavi","rba":"rabat",
  "rcm":"richmond","rdd":"redding",
  "rdm":"redmond","rdu":"raleigh",
  "real de minas de pachuca":"pachuca","rechytsa":"rechitsa",
  "recife pe":"recife","red lake nation":"red lake indian",
  "red stick":"baton rouge","redcliff":"red cliff",
  "reddy":"redcliffe","redoubt saint dionysius":"wrangell",
  "redwood heights":"oakland","regar":"tursunzoda",
  "reggio nell emilia":"reggio emilia","regina saskatchewan":"regina",
  "regno unito":"united kingdom","reichenberg":"liberec",
  "reikiavik":"reykjavik","reimech":"remich",
  "reims":"rheims","reino unido":"united kingdom",
  "rejkjavik":"reykjavik","rekohu":"chatham",
  "remedios noronha":"vila dos remedios","remeleng":"rumelange",
  "remire montjoly french guiana":"remire montjoly","ren ai":"renai",
  "ren de":"rende","ren wu":"renwu",
  "repanga":"cuvier","repentabor":"monrupino",
  "repentigny quebec":"repentigny","repiblik dayiti":"haiti",
  "republic of korea":"south korea","republic of srpska":"republika srpska",
  "republica dominicana":"dominican","republica mexicana":"mexico",
  "republica oriental south uruguay":"uruguay","republique centrafricaine":"central african",
  "republique democratique du congo":"democratic republic of the congo","republique dominicaine":"dominican",
  "repulse bay":"naujaat","requiavique":"reykjavik",
  "rerewhakaupoko":"solomon islands","reseda":"los angeles",
  "resht":"rasht","resicabanya":"resita",
  "resistencia chaco":"resistencia","reso":"raisio",
  "resolute bay":"resolute","rethymnon":"rethymno",
  "reval":"tallinn","revillagigedo mexico":"revillagigedo",
  "reynosa tamaulipas":"reynosa","rezaiyeh":"urmia",
  "rezno":"regensburg","rfd":"rockford",
  "rfp":"raiatea","rgi":"rangiroa",
  "rgn":"yangon","rhaeadr gwy":"rhayader",
  "rheinland":"rhineland","rheinland pfalz":"rhineland palatinate",
  "rhi":"rhinelander","rhisga":"risca",
  "rhl":"roy hill","rhone alpes":"rhone alps",
  "rhumsaa":"ramsey","rhuthun":"ruthin",
  "rhydaman":"ammanford","rhydychen":"oxford",
  "rhymni":"rhymney","riad":"riyadh",
  "riade":"riyadh","ribeira grande de santiago":"cidade velha",
  "ribeirao preto sp":"ribeirao preto","ribesaltes":"rivesaltes",
  "ribesella":"ribadesella","ric":"richmond",
  "rice and duck capital of the world":"stuttgart","rice capital of america":"crowley",
  "richardsbaai":"richards bay","richmond bc":"richmond",
  "richmond beach":"shoreline","richmond county ny":"staten",
  "richmond hill ontario":"richmond hill","richmond north":"north richmond",
  "richmond va":"richmond","ridgeway":"ridgway",
  "rif dimashq":"rif damascus","rihu":"rifu",
  "rijsel":"lille","rijssel":"lille",
  "rikaze":"shigatse","rikitea gambier":"rikitea",
  "rikona":"lincoln","rikubetu":"rikubetsu",
  "rikuchu":"iwate","rikuzen":"miyagi",
  "rileys switch":"clovis","rimaq":"lima",
  "rimaszombat":"rimavska sobota","rimouski quebec":"rimouski",
  "rincon bonaire":"rincon","rincon valley":"saint rosa",
  "ringroad ibadan":"ring road","rino":"river north",
  "rio benito":"mbini","rio branco ac":"rio branco",
  "rio cuarto cordoba":"rio cuarto","rio de janeiro rj":"rio de janeiro",
  "rio gallegos saint cruz":"rio gallegos","rio verde go":"rio verde",
  "riobamba ecuador":"riobamba","riohacha colombia":"riohacha",
  "ripen":"ribe","riritana":"lyttelton",
  "ris":"rishiri","rishon":"rishon lezion",
  "risiri":"rishiri","rittou":"ritto",
  "river walk":"saint antonio","river west":"bend",
  "riverlakes":"bakersfield","rives":"henry",
  "riviere des moines iowa":"des moines","riviere noire":"black river",
  "rivnenska":"rivne","rivo":"riverstone",
  "riw":"riverton","rixhoft":"rozewie",
  "riy":"mukalla","riyad":"riyadh",
  "riyuetan":"sun moon lake","rizokarpaso":"dipkarpaz",
  "rjh":"rajshahi","rk puram":"rama krishna puram",
  "rka":"aratika","rks":"rock springs",
  "rmk":"renmark","rmnp":"rocky mountain national park",
  "rmq":"taichung","rnj":"yoron",
  "rno":"reno","roa":"roanoke",
  "roads end":"lincoln","roatan honduras":"roatan",
  "roavvenjarga":"rovaniemi","roazhon":"rennes",
  "roc":"rochester","rocher noir":"boumerdes",
  "rochester ny":"rochester","rochesterville":"rochester",
  "rock and roll capital":"cleveland","rock capital of the world":"quartzsite",
  "rockland ontario":"rockland","rockridge":"oakland",
  "rockville md":"rockville","rocky mountain np":"rocky mountain national park",
  "rocky pt":"puerto penasco","rodas":"rhodes",
  "rodbergen":"punavuori","rodney bay saint lucia":"rodney bay",
  "rodos":"rhodes","rodosto":"tekirdag",
  "rodosz":"rhodes","roemenie":"romania",
  "roeselare":"roulers","roeteng":"ruteng",
  "rogachev":"rahachow","rogue valley manor":"medford",
  "rogun":"roghun","roian":"royan",
  "rokkasyo":"rokkasho","rom":"rome",
  "roma":"rome","romenia":"romania",
  "romsa":"tromso","ronton":"london",
  "rop":"rota","ror":"koror",
  "rorainopolis rr":"rorainopolis","ros":"rosario",
  "ros comain":"roscommon","ros cre":"roscrea",
  "ros mic thriuin":"new ross","ros treabhair":"rostrevor",
  "rosario saint fe":"rosario","rosario uruguay":"rosario",
  "rosas catalonia":"roses","rose":"portland",
  "rose capital of america":"tyler","rose city park":"portland",
  "roseau dominica":"roseau","roseburgh":"roseburg",
  "rosengaard":"rosengard",
  "rosenheim bratislava":"ruzinov","rosetta":"rashid",
  "roseway":"portland","roshtkala":"roshtqala",
  "rosienie":"raseiniai","rositten":"rezekne",
  "rosko":"roscoff","roso mauritania":"rosso",
  "ross landing":"chattanooga","rossa":"rasos",
  "rostov na donu":"rostov on don","rostovskaya":"rostov",
  "rot":"rotorua","rotcher":"tamana",
  "roterdao":"rotterdam","rothomagus":"rouen",
  "roto vegas":"rotorua","rotokare":"barrett lagoon",
  "rotokura":"cable bay","rotomaninitua":"lake angelus",
  "rotopohueroa":"lake constance","rotovegas":"rotorua",
  "rotto":"rottnest","roumanie":"romania",
  "rousse":"ruse","rovigno":"rovinj",
  "rovno":"rivne","row":"roswell",
  "royaume uni":"united kingdom","royen":"roja",
  "rozsahegy":"ruzomberok","rozsnyo":"roznava",
  "rozzie":"roslindale","rpb":"roper bar",
  "rr nagar":"rajarajeshwari nagar","rre":"marree",
  "rrg":"pt mathurin","rst":"rochester",
  "rsu":"yeosu","rsw":"fort myers",
  "rtb":"roatan","rtp":"research triangle park",
  "ruakoura":"perpendicular pt","ruamaahu":"aldermen",
  "ruamaahua":"aldermen","ruanda":"rwanda",
  "rubala mangana":"tenth island","rubiataba go":"rubiataba",
  "rubibi":"broome","rudehen":"roudehen",
  "rudnyy":"rudny","rudolfswert":"novo mesto",
  "rudziszki":"rudiskes","rueifang":"ruifang",
  "rueisui":"ruisui","ruh":"riyadh",
  "ruhengeri":"musanze","rui fang":"ruifang",
  "rujen":"rujiena","rumania":"romania",
  "rumanien":"romania","rumbik":"rumbek",
  "runavig":"runavik","runevig":"runavik",
  "rungpore":"rangpur","runsala":"ruissalo",
  "rur":"rurutu","rural tarawa":"north tarawa",
  "rusalini":"rosolini","rusayfah":"ar rusayfah",
  "ruscuk":"ruse","rusia":"russia",
  "rusland":"russia","russei keo":"russey keo",
  "russian hill":"saint francisco","russie":"russia",
  "russland":"russia","rustchuk":"ruse",
  "rusutu":"rusutsu","ruszt":"rust",
  "rutaka":"aniva","rutland vt":"rutland",
  "ruwenzori":"rwenzori","rva":"richmond",
  "rvv":"raivavae","rxe":"rexburg",
  "ryazanskaya":"ryazan","rybachye":"balykchy",
  "rybnitsa":"ribnita","ryde east":"east ryde",
  "ryde north":"north ryde","ryk":"rahim yar khan",
  "ryongin":"yongin","ryshkany":"riscani",
  "rysrudh":"redruth","ryukyuu":"ryukyu",
  "ryuugasaki":"ryugasaki","ryuukyu":"ryukyu",
  "ryuukyuu":"ryukyu","sa":"south australia",
  "sa da bandeira":"lubango","sa pa":"sapa",
  "saamis":"medicine hat","saanich bc":"saanich",
  "saargemund":"sarreguemines","saaz":"zatec",
  "sabaikalsk":"zabaykalsk","sabhah":"sabha",
  "sabran":"shabran","sabre springs":"saint diego",
  "sac":"sacramento","sacaba bolivia":"sacaba",
  "saccam":"tainan","sacheonsi":"sacheon",
  "sachon":"sacheon","sachonsi":"sacheon",
  "sachsen":"saxony","sachsen anhalt":"saxony anhalt",
  "sactown":"sacramento","sadah":"saada",
  "sadec":"sa dec","sadeghiyeh":"sadeghieh",
  "saf":"saint fe","safaja":"safaga",
  "safaqis":"sfax","safaqis tunisia":"sfax",
  "sagami":"kanagawa","sagan":"zagan",
  "sagaq":"clarks pt","sagarmatha":"mount everest",
  "saghalie":"federal way","sagitawa":"peace river",
  "saguaro national monument":"saguaro national park","saguaro np":"saguaro national park",
  "saguenay quebec":"saguenay","sagun":"sageun",
  "sagunt":"sagunto","sahagu":"saha",
  "sahalin":"sakhalin","sahara occidental":"western sahara",
  "sai gon":"ho chi minh","saida":"sidon",
  "saigon":"ho chi minh city","sailfish capital":"stuart",
  "sailing capital":"annapolis",
  "saint agatha berchem":"berchem saint agathe","saint agustin de laredo":"laredo",
  "saint agustin de talca":"talca","saint agustin south tucson":"tucson",
  "saint ana de los rios de cuenca":"cuenca","saint ana el salvador":"saint ana",
  "saint andra":"szentendre","saint andrea":"szentendre",
  "saint andres barcelona":"saint andreu","saint andres y providencia":"saint andres and providencia",
  "saint anne des pins":"sudbury","saint annes pt":"fredericton",
  "saint anthony falls":"minneapolis","saint antoine de longueuil":"longueuil",
  "saint antonio de bejar":"saint antonio","saint antonio de bexar":"saint antonio",
  "saint antonio de valero":"saint antonio","saint antonio macau":"saint anthony",
  "saint antonio south salto":"salto","saint arnaud":"el eulma",
  "saint barani":"saint barrani","saint barth":"saint barthelemy",
  "saint bartolome":"saint barthelemy","saint bartolome de chillan":"chillan",
  "saint bartolome de la serena":"la serena","saint barts":"saint barthelemy",
  "saint benito peten":"saint benito","saint berdoo":"saint bernardino",
  "saint beshr":"saint bishr",
  "saint boi de llobregat":"saint baudilio de llobregat","saint boniface":"winnipeg",
  "saint brieg":"saint brieuc","saint buenaventura":"ventura",
  "saint carlos de ancud":"ancud",
  "saint catherines":"saint catharines","saint christopher":"saint kitts",
  "saint clara cuba":"saint clara","saint clara de asis":"saint clara",
  "saint cler":"saint clears","saint comba":"waku kungo",
  "saint cristobal de la habana":"havana","saint cristobal de las casas chiapas":"saint cristobal de las casas",
  "saint cristobal y nieves":"saint kitts and nevis","saint cruz bolivia":"saint cruz",
  "saint cruz de triana":"rancagua","saint cruz galapagos":"saint cruz",
  "saint cruz quiche":"saint cruz south quiche","saint cruz tenerife":"saint cruz de tenerife",
  "saint cugat south valles":"saint cucufate south valles","saint denys":"saint denis",
  "saint didel":"saint die des vosges","saint diego california":"saint diego",
  "saint diego de alcala":"saint diego","saint domingo de coban":"coban",
  "saint domingo de guzman":"saint domingo","saint domingo dominican":"saint domingo",
  "saint domingo ecuador":"saint domingo","saint domingue":"saint domingo",
  "saint elena ecuador":"saint elena","saint estieu":"saint etienne",
  "saint eugenio south cuareim":"artigas","saint eustace rome":"saint eustachio",
  "saint fe argentina":"saint fe","saint fe cuajimalpa":"saint fe mexico",
  "saint fe de bogota":"bogota","saint fe de la vera cruz":"saint fe",
  "saint fe new mexico":"saint fe","saint felio de guixols":"saint feliu de guixols",
  "saint felipe de albuquerque":"albuquerque","saint felipe de lerma":"salta",
  "saint felipe de neri de alburquerque":"albuquerque","saint felipe el real de chihuahua":"chihuahua",
  "saint fernando de bexar":"saint antonio","saint fernando de maldonado":"maldonado",
  "saint fernando trinidad":"saint fernando","saint flur":"saint flour",
  "saint fran":"saint francisco","saint frances park":"klamath falls",
  "saint francis wood":"saint francisco","saint francisco california":"saint francisco",
  "saint francisco de asis":"saint francisco","saint francisco de campeche":"campeche",
  "saint francisco de la selva de copiapo":"copiapo","saint francisco de quito":"quito",
  "saint fructuoso":"tacuarembo","saint fulgenci":"saint fulgencio",
  "saint gabir":"saint gaber","saint gabriel do west ms":"saint gabriel do west",
  "saint gallen":"saint gall","saint georges de l oyapock":"saint georges",
  "saint georges grenada":"saint georges","saint germain de rimouski":"rimouski",
  "saint gillis":"saint gilles","saint gillis brussels":"saint gilles",
  "saint gotthard":"szentgotthard","saint helene":"saint helena",
  "saint ignacio belize":"saint ignacio","saint isabel de paso de los toros":"paso de los toros",
  "saint isidro de el general":"saint isidro south general","saint jean de terre neuve":"saint johns",
  "saint jeronimo de juarez":"saint jeronimo","saint jo":"saint joseph",
  "saint joan d alacant":"saint juan de alicante","saint joan despi":"saint juan despi",
  "saint johannis estonia":"jarva jaani","saint john malta":"saint gwann",
  "saint john new brunswick":"saint john","saint johns antigua":"saint johns",
  "saint johns newfoundland":"saint johns","saint jose california":"saint jose",
  "saint jose costa rica":"saint jose","saint jose de costa rica":"saint jose",
  "saint jose de guadalupe":"saint jose","saint jose de las lajas cuba":"saint jose de las lajas",
  "saint jose de macapa":"macapa","saint josse ten noode":"saint joost ten node",
  "saint juan bautista de las misiones":"saint juan bautista","saint juan bautista de villahermosa":"villahermosa",
  "saint juan de los remedios":"remedios","saint juan de vera de las siete corrientes":"corrientes",
  "saint juan puerto rico":"saint juan","saint juan south south nicaragua":"saint juan south south",
  "saint julians":"saint giljan","saint katrin":"saint katherine",
  "saint lambrechts woluwe":"woluwe saint lambert","saint laurent maroni":"saint laurent du maroni",
  "saint lawrence gozo":"saint lawrenz","saint leonardo in passiria":"saint leonhard in passeier",
  "saint lucie":"saint lucia","saint lucija":"saint lucia",
  "saint luis de tampico":"tampico","saint luis ma":"saint luis",
  "saint malou":"saint malo","saint marc haiti":"saint marc",
  "saint marcos guatemala":"saint marcos","saint maria de belem do grao para":"belem",
  "saint maria de los angeles":"los angeles","saint mark venice":"saint marco",
  "saint marta colombia":"saint marta","saint martin barcelona":"saint marti",
  "saint martino in passiria":"saint martin in passeier","saint mateo de osorno":"osorno",
  "saint maura":"lefkada","saint michel":"mikkeli",
  "saint miguel acores":"saint miguel","saint miguel de allende guanajuato":"saint miguel de allende",
  "saint miguel de culiacan":"culiacan","saint miguel de la frontera":"saint miguel",
  "saint miguel de tucuman tucuman":"saint miguel de tucuman","saint miguel el grande":"saint miguel de allende",
  "saint miguel el salvador":"saint miguel","saint miguelito panama":"saint miguelito",
  "saint murezzan":"saint moritz","saint nazer":"saint nazaire",
  "saint nicholas porto":"saint nicolau","saint nyk":"saint nicolaasga",
  "saint pancho nayarit":"saint francisco nayarit","saint paul harbor":"kodiak",
  "saint paul minnesota":"saint paul","saint paulo sp":"saint paulo",
  "saint pauls bay":"saint pawl il bahar","saint pedro belize":"saint pedro",
  "saint pedro la laguna guatemala":"saint pedro la laguna","saint pedro montes de oca":"saint pedro",
  "saint pedro south durazno":"durazno","saint pedro sula honduras":"saint pedro sula",
  "saint pete":"saint petersburg","saint peter in krain":"pivka",
  "saint peterburg":"saint petersburg","saint petersbourg":"saint petersburg",
  "saint petersburgo":"saint petersburg","saint pierre et miquelon":"saint pierre and miquelon",
  "saint pierre miquelon":"saint pierre and miquelon","saint pieters woluwe":"woluwe saint pierre",
  "saint pietroburgo":"saint petersburg","saint poelten":"saint polten",
  "saint rosa de copan honduras":"saint rosa de copan","saint salvador de jujuy jujuy":"saint salvador de jujuy",
  "saint salvador do congo":"mbanza kongo","saint salvador el salvador":"saint salvador",
  "saint saranta":"sarande","saint sauveur jersey":"saint saviour",
  "saint sebastiao":"saint sebastian","saint sebastiao do rio de janeiro":"rio de janeiro",
  "saint sede":"vatican","saint sperau":"saint sperate",
  "saint spiritus":"sancti spiritus","saint tecla el salvador":"saint tecla",
  "saint tiago de castro":"castro","saint tiago de cuba":"santiago de cuba",
  "saint tome east principe":"saint tome and principe","saint tome et principe":"saint tome and principe",
  "saint trond":"saint truiden","saint vicent south raspeig":"saint vicente south raspeig",
  "saint vicente y las granadinas":"saint vincent and the grenadines","saint vid ob glini":"saint veit an der glan",
  "saint vincent lisbon":"saint vicente","saint vincent madeira":"saint vicente",
  "saint vrach":"sandanski","sainyabuli":"xayaboury",
  "saisetha":"xaysetha","saishu":"jeju",
  "saithani":"xaythany","saiwan":"sai wan",
  "saiyingpun":"sai ying pun","saizyo":"saijo",
  "sajansk":"sayansk","sakartvelo":"georgia",
  "sakhalinskaya":"sakhalin","sakhu":"sankhu",
  "sakiz":"chios","sakkwato":"sokoto",
  "sakon nakorn":"sakon nakhon","sakuttuliq":"shaktoolik",
  "sakyoo":"sakyo","sakyou":"sakyo",
  "sala":"sale","salad bowl":"salinas",
  "salah al din":"saladin","salala":"salalah",
  "salamanca chile":"salamanca","salat":"saltdal",
  "salehard":"salekhard","salihorsk":"soligorsk",
  "salis latvia":"salacgriva","salisburgo":"salzburg",
  "salliq":"coral harbour",
  "salomon":"solomon islands","salomonen":"solomon islands",
  "salonic":"thessaloniki","salonica":"thessaloniki",
  "salonicco":"thessaloniki","saloniki":"thessaloniki",
  "salonique":"thessaloniki","salop":"shropshire",
  "salt city new york":"syracuse new york","salt lake co":"salt lake",
  "salt lake utah":"salt lake","salt pond":"saltpond",
  "salt river pima maricopa indian community":"salt river indian","salta argentina":"salta",
  "salta la linda":"salta","saltillo coahuila":"saltillo",
  "saltlake":"salt lake","salto uruguay":"salto",
  "salurn":"salorno","salvador ba":"salvador",
  "salvador da bahia":"salvador","salvaleon de higuey":"higuey",
  "salvaterra de mino":"salvatierra de mino","salyany":"salyan",
  "salzburgo":"salzburg","samalout":"samalut",
  "samanud":"samannud","samarcanda":"samarkand",
  "samarqand":"samarkand","samarskaya":"samara",
  "samaxi":"shamakhi","sambales":"zambales",
  "sambhajinagar":"aurangabad","sambia":"zambia",
  "samboangan":"zamboanga","sambongi":"sanbongi",
  "samcheoksi":"samcheok","samcheonposi":"samcheonpo",
  "samchi":"samtse","samchok":"samcheok",
  "samchoksi":"samcheok","samchonpo":"samcheonpo",
  "samjon":"samjeon","samkap":"sanxia",
  "samkir":"shamkir","samneua":"sam neua",
  "samoa amerika":"american samoa","sampa":"saint paulo",
  "sampanthawong":"samphanthawong","samutprakan":"samut prakan",
  "samutprakarn":"samut prakan","samutsakhon":"samut sakhon",
  "sana":"sanaa","sanagoti":"sanagochi",
  "sanasai":"ludao","sancheonggun":"sancheong",
  "sanchih":"sanzhi","sanchong":"sancheong",
  "sanchonggun":"sancheong","sandaun":"west sepik",
  "sandgroperland":"western australia","sandhill crane capital of the world":"kearney",
  "sandoway":"thandwe","sandwich south south":"south sandwich",
  "sangamon illinois":"sangamon","sangdanggu":"sangdang",
  "sangjusi":"sangju","sangkhe":"shuangxi",
  "sangnokgu":"sangnok","sangsan":"songshan",
  "sanhsia":"sanxia","sanhsientai":"sanxiantai",
  "sanhsing":"sanxing","sani":"sanyi",
  "sanjhih":"sanzhi","sankt gallen":"saint gall",
  "sanoer":"sanur","sansanne":"sansanne mango",
  "sanshu":"aichi","sansia":"sanxia",
  "sansiantai":"sanxiantai","sansing":"sanxing",
  "sanstefano":"saint stefano","santacruz":"saint cruz",
  "santafe":"saint fe","santafe de bogota":"saintfe de bogota",
  "santamaria":"saint maria","santana":"saint ana",
  "santarem pa":"santarem","santarosa":"saint rosa",
  "santi quaranta":"sarande","santi spiritus":"sancti spiritus",
  "santiago atitlan guatemala":"santiago atitlan","santiago caballeros dominican":"santiago de los caballeros",
  "santiago de cali":"cali","santiago de cartago":"cartago",
  "santiago de chile":"santiago","santiago de granada":"granada",
  "santiago de la nueva extremadura":"santiago","santiago de leon de caracas":"caracas",
  "santiago de los caballeros de guatemala":"antigua guatemala","santiago de los caballeros de leon":"leon",
  "santiago de queretaro":"queretaro","santiago panama":"santiago",
  "santiasco":"santiago","santimen":"sandimen",
  "santisima trinidad":"trinidad","santotomas":"saint tomas",
  "sanzyo":"sanjo","saporo":"sapporo",
  "sapwuahfik":"ngatik","sar i pul":"sar east pul",
  "sara":"sare","sarabetu":"sarabetsu",
  "saraburee":"saraburi","saragoca":"saragossa",
  "saragozza":"saragossa","sarajewo":"sarajevo",
  "saratovskaya":"saratov","sarausa":"syracuse",
  "saravan":"salavan","saravane":"salavan",
  "sarband":"levakant","sardegna":"sardinia",
  "sarhad":"khyber pakhtunkhwa","sarobi":"surobi",
  "sarpy nebraska":"sarpy","sarrebruck":"saarbrucken",
  "sarte":"sartene","saruhutu":"sarufutsu",
  "saryangdo":"saryang","sarzhav":"sarzeau",
  "sas nagar":"mohali","sasanggu":"sasang",
  "saskatoon saskatchewan":"saskatoon","saspe":"zaspa",
  "sassmacken":"valdemarpils","satakunda":"satakunta",
  "sathorn":"sathon","satif":"setif",
  "satosyo":"satosho","satpaev":"satpayev",
  "satporopet":"sapporo","satumasendai":"satsumasendai",
  "saudi arabien":"saudi arabia","saugeen":"southampton",
  "saugus":"saint clarita","sauteurs grenada":"sauteurs",
  "sauve island oregon":"sauvie","sav":"savannah",
  "savanakhet":"savannakhet","savaneta aruba":"savaneta",
  "savinjska":"savinja","savoie":"savoy",
  "savski venatz":"savski venac","sawahloento":"sawahlunto",
  "sawamish":"mason","sawangan":"legazpi",
  "sawhaj":"sohag","sawpit ny":"pt chester",
  "sayda":"sidon","saylac":"zeila",
  "saypan":"saipan","saysomboun":"xaisomboun",
  "sayyida zeinab":"sayeda zeinab","sba":"saint barbara",
  "sbc":"saint bernardo do campo","sbd":"saint bernardino",
  "sbn":"south bend","sbp":"saint luis obispo",
  "sbs":"steamboat springs","scala patmos":"skala",
  "scalabis":"santarem","scania":"skane",
  "scarborough tobago":"scarborough","scarborough trinidad":"scarborough",
  "scarbs":"scarborough","scc":"deadhorse",
  "schaarbeek":"schaerbeek","schaffhouse":"schaffhausen",
  "schanghai":"shanghai","schassburg":"sighisoara",
  "schaulen":"siauliai","scheffleng":"schifflange",
  "schelechow":"shelekhov","schemnitz":"banska stiavnica",
  "schenna":"scena","schidlitz":"siedlce",
  "schimitz":"zidenice","schitsu umsh":"coeur dalene",
  "schitsuumsh":"coeur d alene","schlanders":"silandro",
  "schlettstadt":"selestat","schluderns":"sluderno",
  "schneidemuhl":"pila","schoey":"schofields",
  "schonberg":"sumperk","schotland":"scotland",
  "schottland":"scotland","schuckmannsburg":"luhonono",
  "schwaben":"swabia","schwanenburg":"gulbene",
  "schwanthalerhoehe":"schwanthalerhohe","schweden":"sweden",
  "schweidnitz":"swidnica","schweiz":"switzerland",
  "schwitz":"schwyz","sciaffusa":"schaffhausen",
  "sck":"stockton","scl":"santiago",
  "scoresbysund":"ittoqqortoormiit","scotts bluff":"scottsbluff",
  "scozia":"scotland","scripps ranch":"saint diego",
  "scs":"saint caetano do south","scu":"santiago de cuba",
  "scy":"saint cristobal","sdf":"louisville",
  "sdj":"sendai","sdl":"scottsdale",
  "sdp":"sand pt","sdq":"saint domingo",
  "sdu":"rio de janeiro","seabridge":"oxnard",
  "seabright":"saint cruz","sealkote":"sialkot",
  "sealtainn":"shetland","sealth":"seattle",
  "seanggangga":"seaqaqa","seantrabh":"santry",
  "sebata":"sebeta","sebenico":"sibenik",
  "sebha":"sabha","sebta":"ceuta",
  "secondee":"sekondi","sectorul 1":"sector 1",
  "sectorul 2":"sector 2","sectorul 3":"sector 3",
  "sectorul 4":"sector 4","sectorul 5":"sector 5",
  "sectorul 6":"sector 6","sedgwick kansas":"sedgwick",
  "seepunt":"sea pt","segesvar":"sighisoara",
  "segewold":"sigulda","segisvar":"sighisoara",
  "segu":"segou","sehome":"bellingham",
  "seipen":"saipan","seisbierrum":"sexbierum",
  "seishin":"chongjin","seiyun":"sayun",
  "seja":"zeya","sejongcity":"sejong",
  "sejongsi":"sejong","sekchi":"xizhi",
  "seki":"shaki","sel":"seoul",
  "selanik":"thessaloniki","selibe phikwe":"selebi phikwe",
  "sellwood":"portland","sellwood portland oregon":"sellwood moreland portland",
  "selmecbanya":"banska stiavnica","selonia":"selija",
  "selukwe":"shurugwi","selymbria":"silivri",
  "semadirek":"samothrace","semarangselatan":"semarang south",
  "semarangtengah":"semarang central","semarangtimur":"semarang east",
  "semarangutara":"semarang north","semboku":"senboku",
  "semei":"semey","semenawi keih bahri":"northern red sea",
  "semendria":"smederevo","semenovka primorsky":"arsenyev",
  "semgallen":"zemgale","semigallia":"zemgale",
  "semipalatinsk":"semey","semlin":"zemun",
  "semouha":"smouha","sen austel":"saint austell",
  "sen mak":"saint marc","sengilei":"sengiley",
  "senneh":"sanandaj","sennheim":"cernay",
  "sensburg":"mragowo","senshu":"osaka",
  "sensok":"sen sok","sensyuu":"osaka",
  "seobukgu":"seobuk","seocheongun":"seocheon",
  "seochogu":"seocho","seodaemungu":"seodaemun",
  "seoel":"seoul","seogwiposi":"seogwipo",
  "seomyeondong":"seomyeon","seongbukgu":"seongbuk",
  "seongdonggu":"seongdong","seongjugun":"seongju",
  "seongnamsi":"seongnam","seongsangu":"seongsan",
  "seosansi":"seosan","seoulsi":"seoul",
  "seowongu":"seowon","sepsiszentgyorgy":"sfantu gheorghe",
  "seq":"south east queensland","sequoia park":"eureka",
  "serajevo":"sarajevo","serakhs":"sarahs",
  "serbie":"serbia","serbien":"serbia",
  "sere kaniye":"ras al ayn","serei saophoan":"sisophon",
  "serez":"serres","sergeliysky":"sergeli",
  "serpa pinto":"menongue","serra mesa":"saint diego",
  "serrai":"serres","serrekunda":"serekunda",
  "servia":"serbia","servie":"serbia",
  "sesel":"seychelles","sesse":"ssese",
  "setia budi":"setiabudi","seul":"seoul",
  "seven oaks":"bakersfield","severna makedonija":"north macedonia",
  "severnaya osetiya":"north ossetia","severnaya territoriya":"northern territory",
  "severne teritorium":"northern territory","severni teritorium":"northern territory",
  "severobaikalsk":"severobaykalsk","severodonetsk":"sievierodonetsk",
  "sevilha":"seville","sevilla":"seville",
  "sevilli":"seville","sevo":"seven hills",
  "seward park":"seattle","sewerobaikalsk":"severobaykalsk",
  "sewilla":"seville","sexqeltqin":"salmon arm",
  "sexten":"sesto","seychellen":"seychelles",
  "seydisfjord":"seydisfjordur","sez":"sedona",
  "sf":"saint francisco","sfj":"kangerlussuaq",
  "sfl":"saint filipe","sfo":"saint francisco",
  "sfv":"saint fernando valley","sg besi":"sungai besi",
  "sg buloh":"sungai buloh","sg chua":"sungai chua",
  "sg congkak":"sungai congkak","sg gabai":"sungai gabai",
  "sg highway":"sarkhej gandhinagar highway","sg jernih":"sungai jernih",
  "sg long":"sungai long","sg lui":"sungai lui",
  "sg merab":"sungai merab","sg petani":"sungai petani",
  "sg pusu":"sungai pusu","sg ramal":"sungai ramal",
  "sg sekamat":"sungai sekamat","sg serai":"sungai serai",
  "sg tekali":"sungai tekali","sg tua":"sungai tua",
  "sgf":"springfield","sgj":"saint augustine",
  "sgn":"ho chi minh","sgobhairigh":"scourie",
  "sgu":"saint george","sgy":"skagway",
  "sha lu":"shalu","shabani":"zvishavane",
  "shabanie":"zvishavane","shabeellaha dhexe":"middle shabelle",
  "shabeellaha hoose":"lower shabelle","shadle park":"spokane",
  "shafshawan":"chefchaouen","shagamu":"sagamu",
  "shahaniyah":"ash shahaniyah","shahbagh":"shahbag",
  "shaheed benazirabad":"nawabshah","shahjahanabad":"old delhi",
  "shahokou":"shahekou","shake rag":"mineral pt",
  "shakhrisabz":"shahrisabz","shalkot":"quetta",
  "shamar":"shaamar","shambip":"tooele",
  "shamchun":"shenzhen","shamkhah":"ash shamkhah",
  "shamoli":"shyamoli","shamshuipo":"sham shui po",
  "shan hua":"shanhua","shan lin":"shanlin",
  "shan shang":"shanshang","shandi":"shendi",
  "shangchieh":"shangjie","shangho":"shanghe",
  "shanmei":"shanwei","shansi":"shanxi",
  "shantung":"shandong","shaohsing":"shaoxing",
  "shapingpa":"shapingba","shariin":"sariwon",
  "sharja":"sharjah","shark tooth capital":"venice",
  "sharm":"sharm el sheikh","sharm ash shaykh":"sharm el sheikh",
  "sharm el shaykh":"sharm el sheikh","shashemene":"shashamane",
  "shasta view":"klamath falls","shatin":"sha tin",
  "shaukiwan":"shau kei wan","shawinigan quebec":"shawinigan",
  "shawmut":"boston","shayibak":"shayibake",
  "shaykhantaur":"shaykhantahur","shayxontohur":"shaykhantahur",
  "shb":"nakashibetsu","she tou":"shetou",
  "shechem":"nablus","shee atika":"sitka",
  "sheet ka":"sitka","sheetka":"sitka",
  "sheikh zuweid":"sheikh zuwayd","sheki":"shaki",
  "shekkipmei":"shek kip mei","shekmun":"shek mun",
  "sheldon pt":"nunam iqua","shemakha":"shamakhi",
  "shen gang":"shengang","shen kang":"shengang",
  "shen keng":"shenkeng","shengdan dao":"christmas island",
  "shengkang":"shengang","shenho":"shenhe",
  "shenkang":"shengang","shensi":"shaanxi",
  "shep":"shepparton","shepp":"shepparton",
  "sheppardtown":"shepparton","shepstone":"pt shepstone",
  "sherbrooke quebec":"sherbrooke","sherman hill":"des moines",
  "sherobod":"sherabad","sheungshui":"sheung shui",
  "sheungwan":"sheung wan","shevchenko":"aktau",
  "shevchenkovsky kyiv":"shevchenkivskyi","shg":"shungnak",
  "shgagwei":"skagway","shi ding":"shiding",
  "shi fen":"shifen","shi gang":"shigang",
  "shi lin":"shilin","shi men":"shimen",
  "shibarghan":"sheberghan","shibin al kawm":"shibin el kom",
  "shibirghan":"sheberghan","shidonii":"sydney",
  "shieldsborough":"bay saint louis","shih fen":"shifen",
  "shih kang":"shigang","shih lin":"shilin",
  "shih men":"shimen","shih ting":"shiding",
  "shihchiachuang":"shijiazhuang","shihchingshan":"shijingshan",
  "shihding":"shiding","shihfen":"shifen",
  "shihgang":"shigang","shihhotzu":"shihezi",
  "shihkang":"shigang","shihlin":"shilin",
  "shihmen":"shimen","shihpei":"shibei",
  "shihtan":"shitan","shihting":"shiding",
  "shihtzu":"shizi","shihyen":"shiyan",
  "shihzih":"shizi","shikaakwa":"chicago",
  "shikuka":"poronaysk","shimo kitayama":"shimokitayama",
  "shimoga":"shivamogga","shimogyoo":"shimogyo",
  "shimogyou":"shimogyo","shimukapu":"shimukappu",
  "shinanyo":"shinnanyo","shinbashi":"shimbashi",
  "shinchiku":"hsinchu","shingal":"sinjar",
  "shingaporu":"singapore","shingishu":"sinuiju",
  "shinkawasaki":"shin kawasaki","shinkobe":"shin kobe",
  "shinkoenji":"shin koenji","shinkoiwa":"shin koiwa",
  "shinkyo":"changchun","shinmatsudo":"shin matsudo",
  "shinnarashino":"shin narashino","shinokubo":"shin okubo",
  "shinosaka":"shin osaka","shinpei":"new taipei",
  "shinqit":"chinguetti","shinsaibasi":"shinsaibashi",
  "shinshu":"nagano","shinshuu":"nagano",
  "shinurayasu":"shin urayasu","shinyokohama":"shin yokohama",
  "shinyurigaoka":"shin yurigaoka","ship creek":"anchorage",
  "shirbin":"sherbin","shirin":"shilin",
  "shiritoru":"makarov","shishalh":"sechelt",
  "shiuhing":"zhaoqing","shiukwan":"shaoguan",
  "shkodra":"shkoder","shkup":"skopje",
  "shm":"shirahama","shodosima":"shodoshima",
  "shoka":"changhua","shokhmansur":"shohmansur",
  "sholapur":"solapur","sholoshohor":"sholoshahar",
  "shonargaon":"sonargaon","shorchi":"shurchi",
  "shosanbetu":"shosanbetsu","shou feng":"shoufeng",
  "shoubara":"shobara","shoubra":"shubra",
  "shoudoshima":"shodoshima","shouf":"chouf",
  "shoufong":"shoufeng","shouka":"changhua",
  "shounai":"shonai","show me":"missouri",
  "shqiperia":"albania","shr":"sheridan",
  "shtaxheen":"wrangell","shu lin":"shulin",
  "shuang hsi":"shuangxi","shuang xi":"shuangxi",
  "shuanghsi":"shuangxi","shuangsi":"shuangxi",
  "shubra al khaymah":"shubra el kheima","shubrakhit":"shubra khit",
  "shueili":"shuili","shueilin":"shuilin",
  "shueishang":"shuishang","shuf":"chouf",
  "shughnan":"shughnon","shui li":"shuili",
  "shui lin":"shuilin","shui shang":"shuishang",
  "shunlee":"shun lee","shunsen":"chuncheon",
  "shushi":"shusha","shutka":"suto orizari",
  "shuunan":"shunan","shuuri":"shuri",
  "shv":"shreveport","shwe pyi tha":"shwepyitha",
  "shwe pyi thar":"shwepyithar","shygys qazaqstan":"east kazakhstan",
  "si ahl":"seattle","siahl":"seattle",
  "siam":"thailand","sian":"xian",
  "siangshan":"xiangshan","siansi":"xianxi",
  "siantar":"pematang siantar","siaogang":"xiaogang",
  "siauliu":"siauliai","siaying":"xiaying",
  "sibata":"shibata","sibayama":"shibayama",
  "sibbo":"sipoo","sibecha":"shibecha",
  "sibensko kninska":"sibenik knin","siberie":"siberia",
  "sibetya":"shibecha","sibir":"siberia",
  "sibsagar":"sivasagar","sibukawa":"shibukawa",
  "sibusi":"shibushi","sibuya":"shibuya",
  "sicangu oyate":"rosebud indian","sicca":"le kef",
  "sicciole":"secovlje","sicilia":"sicily",
  "sidamo":"sidama","siders":"sierre",
  "sideuni":"sydney","sidibelabbes":"saint bel abbes",
  "sidibernoussi":"saint bernoussi","sidibishr":"saint bishr",
  "sidibouzid":"saint bouzid","sidigaber":"saint gaber",
  "sidimaarouf":"saint maarouf","sidney":"pt orchard",
  "sidukuisi":"shizukuishi","siem riep":"siem reap",
  "siemreap":"siem reap","sierra leona":"sierra leone",
  "siga":"shiga","sigang":"xigang",
  "sigincoor":"ziguinchor","siglufjord":"siglufjordur",
  "siheungsi":"siheung","sihhu":"sihu",
  "sihoro":"shihoro","sihung":"siheung",
  "sihungsi":"siheung","siilvik":"selawik",
  "sijhih":"xizhi","sijhou":"xizhou",
  "sijilmasa":"rissani","sijonawate":"shijonawate",
  "sik ooh kotok":"lethbridge","sikama":"shikama",
  "sikaoi":"shikaoi","sikhotabong":"sikhottabong",
  "sikikda":"skikda","sikinezima":"shikinejima",
  "sikohkotok":"lethbridge","sikoku":"shikoku",
  "sikokuchuo":"shikokuchuo","sikokutyuo":"shikokuchuo",
  "sikotan":"shikotan","sikou":"xikou",
  "sikurere":"tikurere","silangang mindoro":"oriental mindoro",
  "silao de la victoria":"silao","sildeag":"shieldaig",
  "silemani":"sulaymaniyah","silicon hills":"austin",
  "silicon oasis dubai":"dubai silicon oasis","silicorn valley":"fairfield",
  "sillamaggi":"sillamae","sillein":"zilina",
  "silos colombia":"silos","siluo":"xiluo",
  "silva porto":"kuito",
  "silver lake":"los angeles","silver strand":"oxnard",
  "silverplume":"silver plume","sima":"shima",
  "simabara":"shimabara","simada":"shimada",
  "simamoto":"shimamoto","simane":"shimane",
  "simanggang":"sri aman","simanto":"shimanto",
  "simbabwe":"zimbabwe","simbirsk":"ulyanovsk",
  "simbu":"chimbu","simending":"ximending",
  "simla":"shimla","simogo":"shimogo",
  "simogyo":"shimogyo","simoiti":"shimoichi",
  "simokawa":"shimokawa","simokitayama":"shimokitayama",
  "simokitazawa":"shimokitazawa","simokosiki":"shimokoshiki",
  "simon bolivar paraguay":"simon bolivar","simonita":"shimonita",
  "simonoseki":"shimonoseki","simonstad":"simons",
  "simosuwa":"shimosuwa","simotuke":"shimotsuke",
  "simotuma":"shimotsuma","simpa":"winneba",
  "simukappu":"shimukappu","sin":"las vegas",
  "sin jhu":"hsinchu","sin tek":"hsinchu",
  "sina":"sinai","sinagawa":"shinagawa",
  "sinahana":"sinajana","sinangun":"sinan",
  "sinbei":"new taipei","sincelejo colombia":"sincelejo",
  "sincheng":"xincheng","sinchng":"xinzhuang",
  "sinclair lewis hometown":"sauk central","sind":"sindh",
  "sindhu":"indus","sindian":"xindian",
  "sinfong":"xinfeng","sing sing":"ossining",
  "sing sing ny":"ossining","singa radja":"singaraja",
  "singang":"xingang","singapour":"singapore",
  "singapur":"singapore","singapura":"singapore",
  "singaradja":"singaraja","singatoka":"sigatoka",
  "singburi":"sing buri","singi":"xinyi",
  "singo":"shingo","singora":"songkhla",
  "sinhua":"xinhua","sining":"xining",
  "sinjhu":"hsinchu","sinjhuang":"xinzhuang",
  "sinjo":"shinjo","sinjong":"sinjeong",
  "sinjuku":"shinjuku","sinkamigoto":"shinkamigoto",
  "sinkang":"xingang","sinkiang":"xinjiang",
  "sinnar":"sennar","sinoia":"chinhoyi",
  "sinonsen":"shinonsen","sinope":"sinop",
  "sinphu":"xinpu","sinpi":"xinpi",
  "sinpu":"xinpu","sinpyong":"sinpyeong",
  "sinsaibasi":"shinsaibashi","sinshe":"xinshe",
  "sinshih":"xinshi","sinsing":"xinxing",
  "sinsiro":"shinshiro","sinso":"sinseo",
  "sinsyuu":"nagano","sintek":"hsinchu",
  "sintiam":"xindian","sintoku":"shintoku",
  "sintomi":"shintomi","sintotukawa":"shintotsukawa",
  "sinvuk":"xinwu","sinwu":"xinwu",
  "sinyi":"xinyi","sinying":"xinying",
  "sinyuan":"xinyuan","sinzuk":"hsinchu",
  "sinzyo":"shinjo","sinzyuku":"shinjuku",
  "siogama":"shiogama","siorrachd air":"ayrshire",
  "siorrachd chlach mhanainn":"clackmannanshire","siorrachd dhun breatainn":"dunbartonshire",
  "siorrachd lanraig":"lanarkshire","siorrachd pheairt":"perthshire",
  "siorrachd rinn friu":"renfrewshire","siorrachd shruighlea":"stirlingshire",
  "sioulin":"xiulin","sioushuei":"xiushui",
  "sioux falls south dakota":"sioux falls","sioya":"shioya",
  "sioziri":"shiojiri","sir benfro":"pembrokeshire",
  "sir gaerfyrddin":"carmarthenshire","sir y fflint":"flintshire",
  "siracusa":"syracuse","sirahama":"shirahama",
  "siraj gonj":"sirajganj","sirakawa":"shirakawa",
  "sirako":"shirako","siranuka":"shiranuka",
  "siraoka":"shiraoka","sirataka":"shirataka",
  "sirdaryo":"syrdarya","siria":"syria",
  "siroi":"shiroi","siroisi":"shiroishi",
  "sirosato":"shirosato","sirt":"sirte",
  "sirvan":"shirvan","sisacko moslavacka":"sisak moslavina",
  "sisaket":"sa ket","sisam":"samos",
  "sisatanak":"sisattanak","sisimiut greenland":"sisimiut",
  "siso":"shiso","sissek":"sisak",
  "sistan baluchestan":"sistan and baluchestan","sistan va baluchestan":"sistan and baluchestan",
  "sisui":"shisui","sit":"sitka",
  "sitaisaq":"brevig mission","sitakundo":"sitakunda",
  "sitara":"shitara","siteia":"sitia",
  "sitifis":"setif","sitigahama":"shichigahama",
  "sitikashuku":"shichikashuku","sitikasyuku":"shichikashuku",
  "sitiso":"shichiso","sitka alaska":"sitka",
  "sitnasuak":"nome","sitngasuaq":"nome",
  "sitten":"sion","situn":"xitun",
  "siusaiwan":"siu sai wan","siviglia":"seville",
  "sivunga":"gambell","sivungaq":"savoonga",
  "sivuqaq":"saint lawrence","siwah":"siwa",
  "six shooter siding":"tucumcari","siyu":"xiyu",
  "sizukuisi":"shizukuishi","sizuoka":"shizuoka",
  "sizyonawate":"shijonawate","sjaelland":"zealand",
  "sjanghai":"shanghai","sjc":"saint jose",
  "sjd":"saint jose south cabo","sjo":"saint jose",
  "sjoskog":"seutula","sjt":"saint angelo",
  "sju":"saint juan","skaerpnaeck":"skarpnack",
  "skagit washington":"skagit","skanit":"skanland",
  "skatudden":"katajanokka","skiermuntseach":"schiermonnikoog",
  "skinners mudhole":"eugene","skopie":"skopje",
  "skwikw":"whistler","skye canyon":"las vegas",
  "skylge":"terschelling","skz":"sukkur",
  "sla":"salta","slabtown":"portland",
  "slaskie":"silesian","slavyansk":"sloviansk",
  "slc":"salt lake","slc utah":"salt lake city utah",
  "sle":"salem","sleat":"sloten",
  "slemani":"sulaymaniyah","slesvig":"schleswig",
  "slezsko":"silesia","sligeach":"sligo",
  "sln":"salina","slo":"saint luis obispo",
  "slo california":"saint luis obispo california","sloan lake denver":"sloans lake denver",
  "slovacchia":"slovakia","slovaquie":"slovakia",
  "slovenie":"slovenia","slovenija":"slovenia",
  "slovensko":"slovakia","slowakei":"slovakia",
  "slowakije":"slovakia","slowenien":"slovenia",
  "slower lower":"sussex","slp":"saint luis potosi",
  "slu":"seattle","slu seattle":"south lake union seattle",
  "slw":"saltillo","sma":"vila do porto",
  "smf":"sacramento","smichow":"smichov",
  "smiths creek":"pt hope","smokies":"great smoky mountains",
  "smolenskaya":"smolensk","smorgon":"smarhon",
  "smr":"saint marta","smx":"saint maria",
  "smyrna":"izmir","sna":"saint ana",
  "snare lakes":"wekweeti","snh":"shepparton",
  "snieckus":"visaginas","snipiszki":"snipiskes",
  "snits":"sneek","snives":"saint ives",
  "snkmip":"nelson","snohomish washington":"snohomish",
  "snpintktn":"penticton","sns":"salinas",
  "snuneymuxw":"nanaimo","soadegilli":"sodankyla",
  "sobe":"south beach","sobetu":"sobetsu",
  "sobuk":"seobuk","sobukgu":"seobuk",
  "socheongdo":"socheong","socho":"seocho",
  "sochogu":"seocho","sochon":"seocheon",
  "sochongun":"seocheon","sockenbacka":"pitajanmaki",
  "soctrang":"soc trang","sodaemun":"seodaemun",
  "sodaemungu":"seodaemun","sodaesin":"seodaesin",
  "sodong":"seodong","soedermalm":"sodermalm",
  "soekaboemi":"sukabumi","soekarnopura":"jayapura",
  "soematra":"sumatra","soembawa besar":"sumbawa besar",
  "soerabaja":"surabaya","soerakarta":"surakarta",
  "soervagur":"sorvagur","sofiya":"sofia",
  "sofla":"south florida","sogd":"sughd",
  "sogwipo":"seogwipo","sogwiposi":"seogwipo",
  "sogyo":"seogyo","sohka":"soka",
  "sohma":"soma","sohrau":"zory",
  "sohsa":"sosa","sohul":"soheul",
  "sojong":"seojong","sokchon":"seokchon",
  "sokchosi":"sokcho","sokkwuwan":"sok kwu wan",
  "soko":"soukka","sokwunwat":"so kwun wat",
  "soldau":"dzialdowo","soleczniki":"salcinin kai",
  "soleure":"solothurn","solis de mataojo uruguay":"solis de mataojo",
  "solnograd":"salzburg","solnohrad":"salzburg",
  "solo":"surakarta","soloki":"salakas",
  "solomensky":"solomianskyi","solsong":"seolseong",
  "soltustik qazaqstan":"north kazakhstan","soma sf":"south of market saint francisco",
  "somalie":"somalia","sombake":"yellowknife",
  "somerset wes":"somerset west","somersett":"reno",
  "somolu":"shomolu","somorja":"samorin",
  "somyon":"seomyeon","sonderburg":"sonderborg",
  "song shan":"songshan","songbuk":"seongbuk",
  "songbukgu":"seongbuk","songdong":"seongdong",
  "songdonggu":"seongdong","songinokhairkhan":"songino khairkhan",
  "songjin":"kimchaek","songjong":"songjeong",
  "songju":"seongju","songjugun":"seongju",
  "songkla":"songkhla","songnae":"seongnae",
  "songnam":"seongnam","songnamsi":"seongnam",
  "songpagu":"songpa","songsan":"seongsan",
  "songsan jeju":"seongsan","songsangu":"seongsan",
  "songsu":"seongsu","sonla":"son la",
  "soochow":"suzhou","sooja":"soja",
  "sooka":"soka","sooma":"soma",
  "soomaaliya":"somalia","sooner":"oklahoma",
  "soosa":"sosa","soraksan":"seoraksan",
  "sorau":"zary","sord":"swords",
  "sorman":"surman","sorocaba sp":"sorocaba",
  "soroki":"soroca","sosagu":"sosa",
  "sosan":"seosan","soshu":"kanagawa",
  "sosnowitz":"sosnowiec","sotaemun":"seodaemun",
  "sotchi":"sochi","soteropolis":"salvador",
  "soudan":"sudan","soudan du south":"south sudan",
  "soufriere saint lucia":"soufriere","souja":"soja",
  "souk al juma":"souk el juma","souk el arba":"jendouba",
  "souka":"soka","souma":"soma",
  "soun":"seoun","sour":"tyre",
  "sous le vent":"leeward","sousa":"sosa",
  "soushu":"kanagawa","south aizu":"minamiaizu",
  "south amsterdam":"amsterdam south","south ashigara":"minamiashigara",
  "south awaji":"minamiawaji","south blackburn":"blackburn south",
  "south box hill":"box hill south","south burlington vt":"south burlington",
  "south capitol":"olympia","south central alaska":"southcentral alaska",
  "south central la":"south los angeles","south chungcheong":"chungcheongnam",
  "south cinti bolivia":"south cinti","south congress":"austin",
  "south corsica":"corse du south","south cranbourne":"cranbourne south",
  "south frankston":"frankston south","south furano":"minamifurano",
  "south gravenbrakel":"braine le comte","south gravenhage":"the hague",
  "south gyeongsang":"gyeongsangnam","south henley beach":"henley beach south",
  "south izu":"minamiizu","south jeolla":"jeollanam",
  "south karelen":"south karelia","south karjala":"south karelia",
  "south kurdufan":"south kordofan","south kyushu":"minamikyushu",
  "south lolwe":"lake victoria","south loop":"chicago",
  "south meadows":"reno","south natomas":"sacramento",
  "south of houston":"soho","south of houston nyc":"soho manhattan",
  "south of market":"saint francisco","south oguni":"minamioguni",
  "south osterbotten":"south ostrobothnia","south pascoe vale":"pascoe vale south",
  "south philly":"south philadelphia","south pohjanmaa":"south ostrobothnia",
  "south praga":"praga south","south rochedale":"rochedale south",
  "south sanriku":"minamisanriku","south savolax":"south savonia",
  "south shimabara":"minamishimabara","south sina":"south sinai",
  "south soma":"minamisoma","south springvale":"springvale south",
  "south stromfjord":"kangerlussuaq","south uonuma":"minamiuonuma",
  "south west africa":"namibia","south western townships":"soweto",
  "south yueh tan":"sun moon lake","southern crossing":"bend",
  "southern part of heaven nc":"chapel hill north carolina","southern rhodesia":"zimbabwe",
  "southie":"south boston","southkorea":"south korea",
  "southokkalapa":"south okkalapa","southwest ethiopia":"south west ethiopia peoples",
  "southwest philly":"southwest philadelphia","soutomaior":"sotomayor",
  "soutrivier":"salt river","souzya":"soja",
  "sovetskaia gavan":"sovetskaya gavan","sowetskaja gawan":"sovetskaya gavan",
  "sowon":"seowon","sowongu":"seowon",
  "soyapango el salvador":"soyapango","sozya":"soja",
  "space":"houston","spalato":"split",
  "spanien":"spain","spanish harlem":"east harlem",
  "spanos park":"stockton","spartanburgh":"spartanburg",
  "sparti":"sparta","spassk dalniy":"spassk dalny",
  "spaxomin":"merritt","speightstown barbados":"speightstown",
  "spence bay":"taloyoak","speter slovenov":"saint pietro al natisone",
  "spf":"spearfish","spgg":"saint pedro garza garcia",
  "spi":"springfield","spital ob dravi":"spittal an der drau",
  "splitsko dalmatinska":"split dalmatia","spn":"saipan",
  "spokan":"spokane","spokane falls":"spokane",
  "spoletium":"spoleto","sponge capital":"tarpon springs",
  "spring valley ny":"spring valley","springy":"springvale",
  "sprint car capital of the world":"knoxville","sps":"wichita falls",
  "squak":"issaquah","srath aibhne":"strathaven",
  "srbica":"skenderaj","srbija":"serbia",
  "srednje friuli":"stregna","sri jayawardenapura kotte":"sri jayawardenepura kotte",
  "srihartamas":"sri hartamas","srihatta":"sylhet",
  "srilanka":"sri lanka","srimangal":"sreemangal",
  "sriracha":"si racha","srirampur":"serampore",
  "srq":"sarasota","sruighlea":"stirling",
  "ssa":"salvador","ssh":"sharm el sheikh",
  "ssuhu":"sihu","staare":"ostersund",
  "staaten eylandt":"staten","stafainn":"staffin",
  "stajerska":"styria","stajerski gradec":"graz",
  "staked plains":"llano estacado","stakhanov":"kadiivka",
  "stalinabad":"dushanbe","stalingrad":"volgograd",
  "stalino":"donetsk","stalinsk":"novokuznetsk",
  "stalluponen":"nesterov","stambul":"istanbul",
  "stamford connecticut":"stamford","stanger":"kwadukuza",
  "stanislau":"ivano frankivsk","stanislaviv":"ivano frankivsk",
  "stanke dimitrov":"dupnitsa","stanley falkland":"stanley",
  "stanleyville":"kisangani","stann creek":"dangriga",
  "star city nebraska":"lincoln nebraska","starkvegas":"starkville",
  "starum":"stavoren","staten eylant":"staten",
  "staten island ny":"staten","stati uniti":"united states",
  "statia":"saint eustatius","stavropol na volge":"tolyatti",
  "stavropolskiy":"stavropol","stavropolsky":"stavropol",
  "stc":"saint cloud","stechas":"olympia",
  "steel":"pittsburgh","steel city pennsylvania":"pittsburgh pennsylvania",
  "steel lake":"federal way","stegelitz":"woongoolba",
  "stegi":"siteki","steiermark":"styria",
  "stein in krain":"kamnik","steinamanger":"szombathely",
  "steinbach manitoba":"steinbach","steinbruch budapest":"kobanya",
  "stellen bosch":"stellenbosch","steornabhagh":"stornoway",
  "stepanakert":"khankendi","sterea ellada":"central greece",
  "sterzing":"vipiteno","stettin":"szczecin",
  "stgo":"santiago","sth bank":"south bank",
  "sth hobart":"south hobart","sth melbourne":"south melbourne",
  "sth perth":"south perth","sth strathfield":"south strathfield",
  "sth yarra":"south yarra","stif":"setif",
  "still bay":"stilbaai","stilly oklahoma":"stillwater oklahoma",
  "stinsel":"steinsel","stj":"saint john",
  "stjukshon":"tucson","stl":"saint louis",
  "stoccarda":"stuttgart","stoccolma":"stockholm",
  "stockdale":"bakersfield","stockholms":"stockholm",
  "stoeng treng":"stung treng","stokcholmi":"stockholm",
  "stokey":"stoke newington","stolp":"slupsk",
  "stolpsk":"slupsk","stonebrae":"hayward",
  "storm river":"storms river","stougardi":"stuttgart",
  "straddie":"north stradbroke","strasburg":"strasbourg",
  "straschnitz":"strasnice","strassburg":"strasbourg",
  "stratford pei":"stratford","strathfield north":"north strathfield",
  "strathfield south":"south strathfield","strattie":"strathfield",
  "straya":"australia","strazburg":"strasbourg",
  "stredocesky":"central bohemian","street gallen":"saint gall",
  "streeterville":"chicago","strischkow":"strizkov",
  "stromness south georgia":"stromness","stromo":"streymoy",
  "strugnano":"strunjan","struisbaai":"struis bay",
  "sts":"saint rosa","stt":"saint thomas",
  "stuchka":"aizkraukle","student city sofia":"studentski grad",
  "stuhlweissenburg":"szekesfehervar","stumptown":"portland",
  "sturgis rally":"sturgis","stutsman north dakota":"stutsman",
  "stx":"saint croix","stzuminus":"chemainus",
  "su ao":"suao","subi":"subiaco",
  "submarine capital":"groton","suchan":"partizansk",
  "suchiatun":"sujiatun","suchow":"suzhou",
  "suckiaug":"hartford","sucre bolivia":"sucre",
  "suczawa":"suceava","sudafrica":"south africa",
  "sudafrika":"south africa","sudan south south":"south sudan",
  "sudaustralien":"south australia","sudbury ontario":"sudbury",
  "suddakota":"south dakota","sudero":"suduroy",
  "sudest":"tagula","sudsudan":"south sudan",
  "sudtirol":"south tyrol","suduka":"suzuka",
  "sudurland":"southern","sudurnes":"southern peninsula",
  "sudwestafrika":"namibia","sue":"warraber",
  "suecia":"sweden","suede":"sweden",
  "suedkorea":"south korea","sues":"suez",
  "suessem":"sanem","sufetula":"sbeitla",
  "sugamuxi":"sogamoso","sugarhouse":"sugar house",
  "sugarland":"sugar land","sugbo":"cebu",
  "sugbu":"cebu","sugluk":"salluit",
  "suhaj":"sohag","suhar":"sohar",
  "suhbaatar ulaanbaatar":"sukhbaatar","suica":"switzerland",
  "suichow":"suizhou","suifu":"yibin",
  "suigen":"suwon","suihong":"ruifang",
  "suisse":"switzerland","suiza":"switzerland",
  "sujeonggu":"sujeong","sujigu":"suji",
  "sujong":"sujeong","sujonggu":"sujeong",
  "sukhum":"sukhumi","sukkertoppen":"maniitsoq",
  "suknah":"sokna","sukotai":"sukhothai",
  "sukothai":"sukhothai","sulaibiya":"as sulaibiya",
  "sulaimaniya":"sulaymaniyah","sulaimaniyah":"sulaymaniyah",
  "sulawesi central":"central sulawesi","sulawesi east":"east sulawesi",
  "sulawesi north":"north sulawesi","sulawesi south":"south sulawesi",
  "sulawesi tenggara":"southeast sulawesi","sulawesi west":"west sulawesi",
  "sulayyil":"as sulayyil","sulenzara":"solenzara",
  "sulim":"shilin","sullana peru":"sullana",
  "sulyukta":"suluktu","sumag":"sum ag",
  "sumatera":"sumatra","sumatera north":"north sumatra",
  "sumatera south":"south sumatra","sumatera west":"west sumatra",
  "sumay":"saint rita","sumgait":"sumqayit",
  "sumgayit":"sumqayit","sumiyosi":"sumiyoshi",
  "summerlin":"las vegas","summerside pei":"summerside",
  "summit hill":"saint paul","summit west":"bend",
  "sumpu":"shizuoka","sumska":"sumy",
  "sunchanggun":"sunchang","suncheonsi":"suncheon",
  "sunchon":"suncheon","sunchonsi":"suncheon",
  "sunderbans":"sundarbans","sunflower":"kansas",
  "sung shan":"songshan","sungming":"songming",
  "sungshan":"songshan","sungyuan":"songyuan",
  "sunny coast":"sunshine coast","sunpu":"shizuoka",
  "sunshine":"florida","suomi":"finland",
  "suphanburi":"suphan buri","suq ahras":"souk ahras",
  "suqutra":"socotra","suratthani":"surat thani",
  "surchin":"surcin","surfers":"surfers paradise",
  "surinam":"suriname","suriyah":"syria",
  "suroboyo":"surabaya","surrey bc":"surrey",
  "surt":"sirte","surxondaryo":"surkhandarya",
  "susah":"sousse",
  "susah tunisia":"sousse","suseonggu":"suseong",
  "suso":"suseo","susong":"suseong",
  "susonggu":"suseong","sutho":"sutherland",
  "suva reka":"suhareka","suweon":"suwon",
  "suwonsi":"suwon","suyeonggu":"suyeong",
  "suyong":"suyeong","suyonggu":"suyeong",
  "svayrieng":"svay rieng","sveaborg":"suomenlinna",
  "sverdlovskaya":"yekaterinburg","sverige":"sweden",
  "svetlahorsk":"svetlogorsk","svezia":"sweden",
  "svizzera":"switzerland","svobodnyi":"svobodny",
  "svyatoshin":"sviatoshyn","svyatoshinsky":"sviatoshynskyi",
  "svyetlahorsk":"svetlogorsk","swakop":"swakopmund",
  "swakopmunt":"swakopmund","swartmodder":"keetmanshoop",
  "swatow":"shantou","swaziland":"eswatini",
  "swedru":"agona swedru","sweetwater wyoming":"sweetwater",
  "sweida":"suwayda","sweifieh":"sweifiyeh",
  "swfl":"southwest florida","swh":"swan hill",
  "swieciany":"svencionys","swietokrzyskie":"holy cross",
  "swinemunde":"swinoujscie","switzerland of america":"ouray",
  "swobodny":"svobodny","sxq":"soldotna",
  "syakotan":"shakotan","syari":"shari",
  "syd":"sydney","syddanmark":"southern denmark",
  "sydney nova scotia":"sydney","syene":"aswan",
  "syo":"shonai","syobara":"shobara",
  "syodosima":"shodoshima","syonai":"shonai",
  "syonan":"singapore","syosanbetu":"shosanbetsu",
  "syoubara":"shobara","syoudosima":"shodoshima",
  "syounai":"shonai","syr":"syracuse",
  "syracuse ny":"syracuse","syrakuzy":"syracuse",
  "syriam":"thanlyin","syrie":"syria",
  "syrien":"syria","syu":"warraber",
  "syuejia":"xuejia","syueshan":"xueshan",
  "syunan":"shunan","syuri":"shuri",
  "syuunan":"shunan","syx":"sanya",
  "syz":"shiraz","szabadka":"subotica",
  "szaki":"sakiai","szaloniki":"thessaloniki",
  "szamosfalva":"someseni","szamosujvar":"gherla",
  "szarajevo":"sarajevo","szaszfenes":"floresti",
  "szaszsebes":"sebes","szatmar nemeti":"satu mare",
  "szatmarnemeti":"satu mare","szawle":"siauliai",
  "szb":"subang","szechuan":"sichuan",
  "szechwan":"sichuan","szegedin":"szeged",
  "szekelykeresztur":"cristuru secuiesc","szekelyudvarhely":"odorheiu secuiesc",
  "szenc":"senec","szepesbela":"spisska bela",
  "szeszkinie":"seskine","szkopje":"skopje",
  "szofia":"sofia","szt":"sandpoint",
  "sztalinvaros":"dunaujvaros","sztokholm":"stockholm",
  "szuhu":"sihu","szv":"suzhou",
  "szx":"shenzhen","szyrwinty":"sirvintos",
  "t bar":"toowoomba","t nagar":"thyagaraya nagar",
  "ta an":"daan","ta chia":"dajia",
  "ta hsi":"daxi","ta keo":"takeo",
  "ta li":"dali","ta liao":"daliao",
  "ta nei":"danei","ta she":"dashe",
  "ta shu":"dashu","ta tao cheng":"dadaocheng",
  "ta tu":"dadu","ta tung":"datong",
  "ta u":"tau","ta ya":"daya",
  "ta yuan":"dayuan","taan":"daan",
  "tab north":"north tabiteuea","tab south":"south tabiteuea",
  "tabakea":"tabwakea","tabariya":"tiberias",
  "tabarqah":"tabarka","tabiauea":"tebiauea",
  "tabiroa":"tabwiroa","tabiteuea maiaki":"south tabiteuea",
  "tabiteuea meang":"north tabiteuea","tabiteuea north":"north tabiteuea",
  "tabiteuea south":"south tabiteuea","tabreez":"tabriz",
  "tabuaeran":"fanning island","tabueran":"fanning island",
  "tabwewa":"tabewa","tacape":"gabes",
  "tachia":"dajia","tachilek":"tachileik",
  "taching":"daqing","tachissaaq":"saint michael",
  "tachkent":"tashkent","tachow":"dazhou",
  "tacita de plata":"saint salvador de jujuy","tacna peru":"tacna",
  "tadae":"dadae","tadjikistan":"tajikistan",
  "tadjourah":"tadjoura","tadjurah":"tadjoura",
  "tadmor":"palmyra","tadmur":"palmyra",
  "tae":"daegu","taeangun":"taean",
  "taebaeksi":"taebaek","taebang":"daebang",
  "taechi":"daechi","taechon":"daecheon",
  "taechong":"daecheong","taechongdo":"daecheong",
  "taedok":"daedeok","taedokgu":"daedeok",
  "taegu":"daegu","taejon":"daejeon",
  "taejong":"daejeong","taerim":"daerim",
  "taesin":"daesin","tafelberg":"table mountain",
  "tafilalet":"tafilalt","taft mosswood":"stockton",
  "tafuna american samoa":"tafuna","tagazyo":"tagajo",
  "tahoe park":"sacramento","tahoora":"kahoolawe",
  "tahoro":"union bay","tahsi":"daxi",
  "tahuna":"queenstown","tai an":"taian",
  "tai chung":"taichung","tai dong":"taitung",
  "tai lu ge":"taroko","tai lu ko":"taroko",
  "tai ma li":"taimali","tai nan":"tainan",
  "tai o aorere":"tasman","tai oan":"taiwan",
  "tai pak":"taipei","tai pei":"taipei",
  "tai ping":"taiping","tai ping shan":"taipingshan",
  "tai poutini":"west coast","tai shan":"taishan",
  "tai tang":"taitung","tai tiong":"taichung",
  "tai tokerau":"northland","tai tung":"taitung",
  "tai wan":"taiwan","tai wu":"taiwu",
  "tai zhong":"taichung","taiari":"taieri",
  "taibei":"taipei","taichiang":"taijiang",
  "taichow":"taizhou","taichu":"taichung",
  "taiden":"daejeon","taidong":"taitung",
  "taihoku":"taipei","taihsi":"taixi",
  "taijhong":"taichung","taikoktsui":"tai kok tsui",
  "taikyu":"daegu","tailam":"tai lam",
  "tailandia":"thailand","tailuge":"taroko",
  "tailuko":"taroko","taima":"tayma",
  "taioan":"taiwan","taiohae marquesas":"taiohae",
  "taiouan":"taiwan","taipak":"taipei",
  "taipao":"taibao","taipe":"taipei",
  "taipeh":"taipei","taipo":"tai po",
  "taiporoporo":"charles sound","tairawhiti":"gisborne",
  "taishet":"tayshet","taisi":"taixi",
  "taisyo":"taisho","taitam":"tai tam",
  "taitang":"taitung","taitetimu":"caswell sound",
  "taitiong":"taichung","taito":"taitung",
  "taitoko":"levin","taitsang":"taicang",
  "taiwai":"tai wai","taiwanfu":"tainan",
  "taiyuen":"taiyuan","taizhong":"taichung",
  "taizz":"taiz","tajen":"daren",
  "tajima":"hyogo","tajura":"tadjoura",
  "tajuura":"tadjoura","tak":"takamatsu",
  "takahasi":"takahashi","takaisi":"takaishi",
  "takamatu":"takamatsu","takant":"tagant",
  "takao":"kaohsiung","takapaukura":"tom bowling bay",
  "takapo":"lake tekapo","takapotaka":"attempt hill",
  "takapourewa":"stephens","takaraduka":"takarazuka",
  "takarunga":"mount victoria","takasima":"takashima",
  "takataka":"refuge","takatiho":"takachiho",
  "takatu":"takatsu","takatuki":"takatsuki",
  "takatuski":"takatsuki","takau":"kaohsiung",
  "takayna":"tarkine","takenah":"albany",
  "takeshima":"dokdo","takhmau":"ta khmau",
  "takiwira":"dargaville","takoradi":"sekondi takoradi",
  "takow":"kaohsiung","takyiman":"techiman",
  "takze":"dagze","talafofo":"talofofo",
  "talca chile":"talca","taldy korgan":"taldykorgan",
  "taldy kurgan":"taldykorgan","taldyqorgan":"taldykorgan",
  "tali":"dali","taliao":"daliao",
  "talien":"dalian","talin":"dalin",
  "talingchan":"taling chan","tallasi":"tulsa",
  "tallawoladah":"the rocks","tallin":"tallinn",
  "tallina":"tallinn","tally florida":"tallahassee florida",
  "talmadge":"saint diego","talsen":"talsi",
  "talseo":"dalseo","talso":"dalseo",
  "talsogu":"dalseo","talsong":"dalseong",
  "talsonggun":"dalseong","taluqan":"taloqan",
  "talurjuaq":"taloyoak","talwalpin":"karragarra",
  "tam sui":"tamsui","tam tsui":"tamsui",
  "tamaki":"auckland","tamaki makau rau":"auckland",
  "tamaki makaurau":"auckland","tamali":"tamale",
  "tamanghasset":"tamanrasset","tamatave":"toamasina",
  "tamatea":"dusky sound","tamba":"tanba",
  "tamba kunda":"tambacounda","tambobong":"malabon",
  "tambovskaya":"tambov","tamhlacht":"tallaght",
  "tamizh nadu":"tamil nadu","tamky":"tam ky",
  "tammerfors":"tampere","tamna":"jeju",
  "tampa fl":"tampa","tampenis":"tampines",
  "tampico tamaulipas":"tampico","tamtsui":"tamsui",
  "tamuneng":"tamuning","tamyang":"damyang",
  "tamyanggun":"damyang","tan shui":"tamsui",
  "tan tzu":"tanzi","tan zi":"tanzi",
  "tanaa":"tanaea","tanadgusix":"saint paul",
  "tanaenanga":"tanaenag","tanah gerogot":"tanah grogot",
  "tanahabang":"tanah abang","tanaiang":"tanaeang",
  "tananarive":"antananarivo","tanax amix":"saint george",
  "tanba sasayama":"tamba sasayama","tanca":"tangier",
  "tandjoeng priok":"tanjung priok","tanegasima":"tanegashima",
  "tanei":"danei","tanekore":"tangkore",
  "tanger":"tangier","tangerang south":"south tangerang",
  "tangerangselatan":"south tangerang","tangeri":"tangier",
  "tangiers":"tangier","tangjin":"dangjin",
  "tangjinsi":"dangjin","tangni":"dangni",
  "tangsan":"dangsan","tangsel":"south tangerang",
  "tanitana":"dunedin","tanja":"tangier",
  "tanjah":"tangier","tanjavur":"thanjavur",
  "tanjong aru":"tanjung aru","tanjong bungah":"tanjung bungah",
  "tanjore":"thanjavur","tanjung katong":"tanjong katong",
  "tanjung pagar":"tanjong pagar","tanjungpinang":"tanjung pinang",
  "tano y chamorro":"guam","tanpa":"tampa",
  "tansania":"tanzania","tanshui":"tamsui",
  "tansui":"tamsui","tantah":"tanta",
  "tantan":"tan tan","tantzu":"tanzi",
  "tanwol":"danwol","tanwon":"danwon",
  "tanwongu":"danwon","tanyang":"danyang",
  "tanyanggun":"danyang","tanzanie":"tanzania",
  "tanzih":"tanzi","tao yuan":"taoyuan",
  "taoli":"daoli","taoro":"la orotava",
  "tapachula chiapas":"tapachula","tapi":"dapi",
  "tapiwa":"tabewa","tapoa":"erskine pt",
  "tapraq":"stebbins","taps":"tapa",
  "tapsimni":"dapsimni","tapu":"dapu",
  "taputeuea":"tabiteuea","taputuea":"tabiteuea",
  "tapuwaeharuru":"evans pass","tar gan gil":"mount kosciuszko",
  "tar heel":"north carolina","tarablus":"tripoli",
  "tarabulus":"tripoli","taradise":"taranaki",
  "tarahaka whakatipu":"harris saddle","tarai":"terai",
  "taramea":"howells pt","taranaki maunga":"mount taranaki",
  "taranga":"hen and chickens","tarapoto peru":"tarapoto",
  "taratahi":"carterton","tarawa ieta":"north tarawa",
  "tarawa north":"north tarawa","tarawa south":"south tarawa",
  "tarawa teinainano":"south tarawa","tarba":"tarbes",
  "tarbatu":"tartu","tarente":"taranto",
  "tarentum":"taranto","tarhunah":"tarhuna",
  "tarija bolivia":"tarija","tarin kot":"tarinkot",
  "taritari":"butaritari","tarndanya":"adelaide",
  "tarnopol":"ternopil","tarnose":"tarnos",
  "tarnowitz":"tarnowskie gory","tarntanya":"adelaide",
  "taronto":"toronto","taroudannt":"taroudant",
  "tarra":"dawes pt","tarraco":"tarragona",
  "tarrafal saint nicolau":"tarrafal de saint nicolau","tarrafal saint nicolau cabo verde":"tarrafal de saint nicolau",
  "tartous":"tartus","tarudant":"taroudant",
  "tarumidu":"tarumizu","tarzana":"los angeles",
  "tas":"tasmania","taseumaenia":"tasmania",
  "tashauz":"dasoguz","tashe":"dashe",
  "tashi yangtse":"trashiyangtse","tashigang":"trashigang",
  "tashu":"dashu","tasiilaq greenland":"tasiilaq",
  "tasikmalaja":"tasikmalaya","tasimaniya":"tasmania",
  "tasmanie":"tasmania","tasmanien":"tasmania",
  "tasoz":"thasos","tassie":"tasmania",
  "tasumania":"tasmania","tatanagar":"jamshedpur",
  "tataocheng":"dadaocheng","tatapihi":"groper",
  "tatar pazardzhik":"pazardzhik","tataskweyak":"split lake",
  "tatawin":"tataouine","tatebayasi":"tatebayashi",
  "tathari":"sassari","tatikawa":"tachikawa",
  "tatsienlu":"kangding","tatsun":"dacun",
  "tatu":"dadu","tatung":"datong",
  "tatuno":"tatsuno","tau moana":"resolution island",
  "taukihepa":"big south cape","taumata kuri":"prebbleton",
  "taungyi":"taunggyi","taupo nui a tia":"taupo",
  "taurages":"taurage","tauroggen":"taurage",
  "tauwharekakaho":"rolleston","tavastehus":"hameenlinna",
  "tavastland":"kanta hame","tavau":"davos",
  "tavoy":"dawei","taweelah":"at taweelah",
  "tawhiti rahi":"poor knights","tawhitikuri":"goat pt",
  "tawu":"dawu","tawzar":"tozeur",
  "taya":"daya","tayho":"west ho",
  "taynayan":"saint barbara","tayninh":"west ninh",
  "tayouan":"tainan","tayuan":"dayuan",
  "tazimi":"tajimi","taziri":"tajiri",
  "tbf":"north tabiteuea","tbilissi":"tbilisi",
  "tbong khmum":"tboung khmum","tbu":"nuku alofa",
  "tca":"tennant creek","tcc":"tucumcari",
  "tchad":"chad","tchequie":"czech",
  "tchien":"zwedru","tchiowa":"cabinda",
  "tchita":"chita","tcq":"tacna",
  "tcs":"truth or consequences","te ahi ka a rakataura":"mount albert",
  "te ahi kaikoura a tama ki te rangi":"kaikoura","te ahu patiki":"mount herbert",
  "te ahumairangi":"tinakori hill","te akaroa":"west entry pt",
  "te akau":"black beach","te ana au":"lake te anau",
  "te aonoanne":"buakoni kai","te ara a kiwa":"foveaux strait",
  "te ara taumaihi":"bulls","te arawa":"rotorua",
  "te aroaro o kupe":"steeple rock","te au o tonga":"rarotonga",
  "te aumiti":"french pass","te awa kairangi":"hutt river",
  "te awa kairangi ki tai":"lower hutt","te awa kairangi ki uta":"upper hutt",
  "te awa o tu":"thompson sound","te awa whakatipu":"dart river",
  "te awahou":"foxton","te awanui":"tauranga harbour",
  "te awaroa":"helensville","te fenua enata":"marquesas",
  "te hapua":"sutherland sound","te hauturu":"little barrier",
  "te hauturu o toi":"little barrier","te hawera":"hawera",
  "te henga":"bethells beach","te henua enana":"marquesas",
  "te heru o kahukura":"sugarloaf","te hiku o te ika":"far north",
  "te hoiere":"pelorus sound","te houhou":"george sound",
  "te huihui":"havelock","te hupenui":"greytown",
  "te ika a maui":"north island","te ka a maki":"jackie hill",
  "te kakahu":"chalky","te kakawhakaara":"watchman",
  "te kauwae a maui":"cape kidnappers","te kohanga":"shipwreck bay",
  "te kohanga moa":"inglewood","te kohurau":"kurow hill",
  "te kohuroa":"mathesons bay","te koko o kupe":"cloudy bay",
  "te konika o te matamata":"mosgiel","te kopua":"henderson",
  "te kopuke":"mount saint john","te korowhakaunu":"kanaris sound",
  "te kuri":"young nicks head","te mamaku":"ruby bay",
  "te mana o kupe":"mana","te marama":"herekopare",
  "te mata rae o mana":"kauri pt birkenhead","te matau":"separation pt",
  "te matau a maui":"hawkes bay","te matau o maui":"hawkes bay",
  "te moana a toi":"bay of plenty","te moana o raukawa":"tasman sea",
  "te moana o toi":"bay of plenty","te moeka o tuawe":"fox glacier",
  "te moenga o wheke":"the tors","te motu a ihengotuihe":"motuihe",
  "te motu kairangi":"miramar peninsula","te naupata":"musick pt",
  "te oha a maru":"oamaru","te onepoto":"taylors mistake",
  "te oneroa a tohe":"ninety mile beach","te onewa":"northcote pt",
  "te paepae o aotea":"volkner rocks","te pane o mataaho":"mangere mountain",
  "te papa i oea":"palmerston north","te papaioea":"palmerston north",
  "te parinui o whiti":"white bluffs","te paruparu":"forsyth",
  "te pataka o rakaihautu":"banks peninsula","te piaka":"adderley head",
  "te pito o te henua":"easter","te pohue":"camp bay",
  "te pokohiwi":"boulder bank","te poporo":"bulli pt",
  "te pounui o peretu":"ponui","te puaitaha":"breaksea sound",
  "te puka hereka":"coal island","te punga o te waka a maui":"stewart",
  "te ra":"dagg sound","te raki paewhenua":"north shore",
  "te rau o te huia":"mount donald mclean","te rawa":"tarawa",
  "te reinga":"cape reinga","te rerenga wairua":"cape reinga",
  "te rimurapa":"sinclair head","te rotorua nui a kahumatamomoe":"rotorua",
  "te tai o aorere":"tasman","te tai o poutini":"west coast",
  "te tai o te poutini":"west coast","te tai poutini":"west coast",
  "te tai rawhiti":"gisborne","te tai tokerau":"northland",
  "te tairawhiti":"gisborne","te tamaki makaurau":"auckland",
  "te tara o te ika a maui":"coromandel","te tara o te marama":"mount freeth",
  "te tatua a riukiuta":"three kings","te tau ihu o te waka":"marlborough",
  "te tauihu o te waka":"marlborough","te tauoma":"pt england",
  "te tihi o maru":"timaru","te toka tapu a kupe":"ninepin rock",
  "te umu kaha":"temuka","te unuhanga a rangitoto":"mercer bay",
  "te upoko o kuri":"witch hill","te upoko o te ika":"wellington",
  "te upoko o te ika a maui":"wellington","te wahi pounamu":"south island",
  "te wai orea":"western springs","te waiharakeke":"blenheim",
  "te waihora":"lake ellesmere","te waipapa":"diamond harbour",
  "te waipounamu":"south island","te waka a maui":"south island",
  "te waka o aoraki":"south island","te whakahewa":"the horns",
  "te whanganui a tara":"wellington","te wharau":"charteris bay",
  "te wharawhara":"ulva","te whatu":"berghan pt",
  "te whitianga a kupe":"whitianga","teal inlet falkland":"teal inlet",
  "tebakota":"baurua","tebangaroi":"tebwangaroi",
  "tebangetua":"tebwangetua","tebughna":"tyonek",
  "tecali de herrera":"tecali","tecamac de felipe villanueva":"tecamac",
  "tecom":"barsha heights","tecso":"tiachiv",
  "tedzhen":"tejen","teejop":"madison",
  "teera":"tehran","teeraina":"washington island",
  "teerk roo ra":"peel island","teetlit zheh":"fort mcpherson",
  "tegucigalpa honduras":"tegucigalpa","tegus":"tegucigalpa",
  "teguz":"tegucigalpa","teheran":"tehran",
  "tehranpars":"tehran pars","tehung":"dehong",
  "teinainano":"south tarawa","teixeira de sousa":"luau",
  "tej gaon":"tejgaon","tejas":"texas",
  "tejgao":"tejgaon","tekabibwi":"tekabwibwi",
  "tekaitara":"kaaitara","tekaraanga":"tekaranga",
  "tekka":"little india","telav":"telavi",
  "telaviv":"tel aviv","telegraph hill":"saint francisco",
  "tellicherry":"thalassery","telok bahang":"teluk bahang",
  "telok kumbar":"teluk kumbar","telshe":"telsiai",
  "telsiu":"telsiai","telsze":"telsiai",
  "teluk anson":"teluk intan","teluk ayer":"telok ayer",
  "tem":"temora","temaiku":"temwaiku",
  "temangaua":"temwangaua","temasek":"singapore",
  "tembisa":"thembisa","temescal":"oakland",
  "temeschburg":"timisoara","temeschwar":"timisoara",
  "temesvar":"timisoara","temir khan shura":"buynaksk",
  "temma":"tenma","temmabashi":"tenmabashi",
  "tempaku":"tenpaku","tempiu":"tempio pausania",
  "tempy":"templestowe","temuco chile":"temuco",
  "temuko":"temuco","temwanokunuea":"temanokunuea",
  "tenasserim":"tanintharyi","tendou":"tendo",
  "tenenebo":"terine","tenesi":"tennessee",
  "tengeej":"rufisque","tengfeng":"dengfeng",
  "tengkore":"tangkore","tenguej":"rufisque",
  "tenin":"knin","tenjimbashi":"tenjinbashi",
  "tenjinbasi":"tenjinbashi","tennouji":"tennoji",
  "tennouzi":"tennoji","tennozi":"tennoji",
  "tennyson":"hayward","tenoji":"tennoji",
  "tensleep":"ten sleep","teodo":"tivat",
  "teoraereke":"teaoraereke","tepic nayarit":"tepic",
  "teplitz":"teplice","teraina":"washington island",
  "terceira acores":"terceira","tereitanano":"tereitannano",
  "terenga paraoa":"whangarei","teresina pi":"teresina",
  "termiz":"termez","termonde":"dendermonde",
  "ternaten":"ternate","ternopilska":"ternopil",
  "ternopol":"ternopil","terra da garoa":"saint paulo",
  "terra da luz":"fortaleza","terra nova":"newfoundland",
  "terranoa":"olbia","terranova":"newfoundland",
  "terrassa":"tarrasa","terre de baffin":"baffin",
  "terre de bas guadeloupe":"terre de bas","terre de feu":"tierra south fuego",
  "terre neuve":"newfoundland","terre neuve et labrador":"newfoundland and labrador",
  "terrebonne quebec":"terrebonne","terrehaute indiana":"terre haute indiana",
  "territoire de la capitale australienne":"australian capital territory","territoire du north":"northern territory",
  "territoires du nord ouest":"northwest territories","territoires du north west":"northwest territories",
  "territorio da capital australiana":"australian capital territory","territorio della capitale australiana":"australian capital territory",
  "territorio do north":"northern territory","territorio south north":"northern territory",
  "territorios south noroeste":"northwest territories","terytorium polnocne":"northern territory",
  "tesalya":"thessaly","teschen":"cieszyn",
  "tesikaga":"teshikaga","tesio":"teshio",
  "tesseney":"teseney","tessin":"ticino",
  "tetova":"tetovo","tetschen":"decin",
  "tetuan":"tetouan","tetyukhe":"dalnegorsk",
  "tetzcoco":"texcoco","teu":"te anau",
  "teunguedj":"rufisque","teutoburg":"witta",
  "teverya":"tiberias","tewynn pleustri":"newquay",
  "texcoco de mora":"texcoco","texelc":"williams lake",
  "tfu":"chengdu","tga":"tauranga",
  "tgg":"kuala terengganu","tgn":"traralgon",
  "tgu":"tegucigalpa","tgz":"tuxtla gutierrez",
  "tha khaek":"thakhek","thabraca":"tabarka",
  "thaenae":"thyna","thagaste":"souk ahras",
  "thaichung":"taichung","thaihi":"daxi",
  "thailande":"thailand","thainguyen":"thai nguyen",
  "thaisan":"taishan","thaitung":"taitung",
  "thakhaek":"thakhek","thalang":"phuket",
  "thang long":"hanoi","thanhhoa":"thanh hoa",
  "thanhxuan":"thanh xuan","the alice":"alice springs",
  "the atl":"atlanta","the berra":"canberra",
  "the big apple":"new york","the big easy":"new orleans",
  "the big friendly":"oklahoma","the big o":"omaha",
  "the bool":"warrnambool","the bottom saba":"the bottom",
  "the bozone":"bozeman","the bra":"maroubra",
  "the bronx":"bronx","the bu":"malibu",
  "the bungles":"purnululu","the burgh":"pittsburgh",
  "the burque":"albuquerque","the catskills":"catskills",
  "the cle":"cleveland","the cov":"covington",
  "the crescent":"new orleans","the crystal coast":"crystal coast",
  "the curry":"cloncurry","the d":"detroit",
  "the dells":"wisconsin dells","the dino":"saint bernardino",
  "the doo":"humpty doo","the emerald coast":"emerald coast",
  "the first coast":"first coast","the forgotten coast":"forgotten coast",
  "the gabba":"woolloongabba","the gatha":"leongatha",
  "the go":"bendigo","the gong":"wollongong",
  "the gool":"warragul","the grand strand":"grand strand",
  "the gulch":"nashville","the gully":"ferntree gully",
  "the gump":"montgomery","the haight":"haight ashbury saint francisco",
  "the ham":"birmingham","the hammer":"hamilton",
  "the hamptons":"hamptons","the heke":"waiheke",
  "the hub":"boston","the ict":"wichita",
  "the isa":"mount isa","the jaw":"moose jaw",
  "the keys":"florida keys","the ky":"kyabram",
  "the lou":"saint louis","the lowcountry":"lowcountry",
  "the lucky country":"australia","the mound":"saint louis",
  "the mount":"mount maunganui","the mud":"coochiemudlo",
  "the naki":"taranaki","the nat":"nashville",
  "the nati":"cincinnati","the nature coast":"nature coast",
  "the nullarbor":"nullarbor plain","the oc":"orange",
  "the olgas":"kata tjuta","the outer banks":"outer banks",
  "the pearl":"portland","the prom":"wilsons promontory",
  "the qc":"charlotte","the rat":"ballarat",
  "the riff":"penrith","the rocket":"huntsville",
  "the roy":"collaroy","the scray":"footscray",
  "the six":"toronto","the smokies":"great smoky mountains",
  "the soo":"sault saint marie","the space coast":"space coast",
  "the switch":"ipswich","the tenderloin":"saint francisco",
  "the tennant":"tennant creek","the thag":"wonthaggi",
  "the tidewater":"tidewater","the top end":"top end",
  "the treasure coast":"treasure coast","the triad":"piedmont triad",
  "the tron":"hamilton","the valley anguilla":"the valley",
  "the village nyc":"greenwich","the ville":"louisville",
  "the ville kentucky":"louisville kentucky","the windy":"chicago",
  "thebacha":"fort smith","theben slovakia":"devin",
  "thekwini":"durban",
  "thelepte":"feriana","theme park capital":"orlando",
  "theodore roosevelt np":"theodore roosevelt national park","theodosia":"feodosia",
  "thera":"santorini","theresienstadt":"terezin",
  "therezina":"teresina","thessalia":"thessaly",
  "thessalonike":"thessaloniki","theveste":"tebessa",
  "thi qar":"dhi qar","thibaw":"hsipaw",
  "thimpu":"thimphu","thin gan gyun":"thingangyun",
  "thingan gyun":"thingangyun","thira":"santorini",
  "thirukonamalai":"trincomalee","thithia":"cicia",
  "tho yen":"taoyuan","thoi south":"tainan",
  "thoinam":"tainan","thoipet":"taipei",
  "thommo":"thomastown","thompson station":"thompsons station",
  "thomson falls":"nyahururu","thonburi":"thon buri",
  "thonglor":"thong lo","thorenburg":"turda",
  "thorn":"torun","thorshavn":"torshavn",
  "thosian":"tucheng","thoune":"thun",
  "thoyen":"taoyuan","three rivers":"trois rivieres",
  "thripunithura":"tripunithura","thubbo":"dubbo",
  "thuduc":"thu duc","thule greenland":"qaanaaq",
  "thumama":"ath thumama","thurgovia":"thurgau",
  "thurgovie":"thurgau","thuringen":"thuringia",
  "thysdrus":"el jem","thysville":"mbanza ngungu",
  "ti gwav":"petit goave","tia juana":"tijuana",
  "tian liao":"tianliao","tianjhong":"tianzhong",
  "tiba":"chiba","tibissah":"tebessa",
  "tiehling":"tieling","tien liao":"tianliao",
  "tienchung":"tianzhong","tienho":"tianhe",
  "tienliao":"tianliao","tienshui":"tianshui",
  "tientsin":"tianjin","tienwei":"tianwei",
  "tierra south fuego antartida east islas south atlantico south":"tierra south fuego","tierrasanta":"saint diego",
  "tiflis":"tbilisi","tigasaki":"chigasaki",
  "tighina":"bender","tignish pei":"tignish",
  "tigrai":"tigray","tigwav":"petit goave",
  "tih":"tikehau","tiharat":"tiaret",
  "tihayaakasaka":"chihayaakasaka","tihert":"tiaret",
  "tiho":"merida","tihtaan":"tetlin",
  "tihwa":"urumqi","tiisyaakin":"holbrook",
  "tij":"tijuana","tijuana baja california":"tijuana",
  "tikapa":"hauraki gulf","tikapa moana":"hauraki gulf",
  "tikigaq":"pt hope","tikiranajuk":"whale cove",
  "tikirarjuaq":"whale cove","tikugo":"chikugo",
  "tikuhoku":"chikuhoku","tikujo":"chikujo",
  "tikuma":"chikuma","tikusa":"chikusa",
  "tikusei":"chikusei","tikusino":"chikushino",
  "tikuzyo":"chikujo","tilhini":"saint luis obispo",
  "tilimsan":"tlemcen","tillabery":"tillaberi",
  "tilsit":"sovetsk","tilsonburg":"tillsonburg",
  "timbiras ma":"timbiras","timmers":"timaru",
  "timon ma":"timon","timor east":"east timor",
  "timor lorosae":"east timor","timtumili minanya":"derwent river",
  "tin cup":"tincup","tinaakee":"tenakee springs",
  "tinbouctou":"timbuktu","tinbuktu":"timbuktu",
  "tineghir":"tinghir","tineu":"tineo",
  "tingkau":"ting kau","tini an":"tinian",
  "tini heke":"snares","tiniheke":"snares",
  "tinseltown":"hollywood","tinshuiwai":"tin shui wai",
  "tinwan":"tin wan","tiobraid arann":"tipperary",
  "tiohtiake":"montreal","tiongbahru":"tiong bahru",
  "tiongcheng":"zhongzheng","tiongho":"zhonghe",
  "tiongsan":"zhongshan","tioripatea":"haast pass",
  "tipasa":"tipaza","tippera":"cumilla",
  "tippubetu":"chippubetsu","tiq":"tinian",
  "tirhala":"trikala","tiriodh":"tiree",
  "tiriparepa":"scott pt","tiris zammur":"tiris zemmour",
  "tirnovo":"veliko tarnovo","tirol":"tyrol",
  "tiruchi":"tiruchirappalli","tiruvottiyur":"thiruvottiyur",
  "tiryu":"chiryu","tissa":"tissamaharama",
  "titawin":"tetouan","titibu":"chichibu",
  "titikopuke":"mount saint john","titima":"trefoil island",
  "tititea":"mount aspi ring","titizima":"chichijima",
  "title town alabama":"tuscaloosa alabama","titletown":"green bay",
  "titograd":"podgorica","titose":"chitose",
  "titusville":"kent","titvan":"tetouan",
  "titwan":"tetouan","tiu":"timaru",
  "tiukengleng":"tiu keng leng","tiumen":"tyumen",
  "tiwi":"tiwi islands","tiyoda":"chiyoda",
  "tizi wezzu":"tizi ouzou","tizi wuzu":"tizi ouzou",
  "tizi wuzzu":"tizi ouzou","tizu":"chizu",
  "tjanggu":"canggu","tjempaka poetih":"cempaka putih",
  "tjengkareng":"cengkareng","tjepoe":"cepu",
  "tjianjoer":"cianjur","tjianjur":"cianjur",
  "tjibeunjing kidoel":"cibeunying kidul","tjilandak":"cilandak",
  "tjilatjap":"cilacap","tjiledoeg":"ciledug",
  "tjilintjing":"cilincing","tjimanggis":"cimanggis",
  "tjipajoeng":"cipayung","tjiratjas":"ciracas",
  "tjirebon":"cirebon","tjitjendo":"cicendo",
  "tjm":"tyumen","tjoritja":"west macdonnell ranges",
  "tju":"kulob","tk emlups":"kamloops",
  "tkaronto":"toronto","tkemlups":"kamloops",
  "tkn":"tokunoshima","tkp":"takapoto",
  "tkr":"takaroa","tks":"tokushima",
  "tlaal":"tlell","tlacapan":"tlaquepaque",
  "tlachco":"queretaro","tlacopan":"tacuba",
  "tlalnepantla de baz":"tlalnepantla","tlalnepantla mexico":"tlalnepantla",
  "tlaxcala de xicohtencatl":"tlaxcala","tlaxcala mexico":"tlaxcala",
  "tlaxcallan":"tlaxcala","tlc":"toluca",
  "tlh":"tallahassee","tlimsan":"tlemcen",
  "tmj":"termez","tmn":"tamana",
  "tms":"saint tome","tmu":"tumut",
  "tmw":"tamworth","tng":"tangier",
  "tnn":"tainan","tnq":"washington island",
  "tnr":"antananarivo","tnv":"fanning island",
  "to naneesdizi":"tuba","toa alta puerto rico":"toa alta",
  "toa baja puerto rico":"toa baja","toa tiu tia":"dadaocheng",
  "toapayoh":"toa payoh","toatong":"datong",
  "tobar mhoire":"tobermory","tobar na mathar":"motherwell",
  "tobi":"hatohobei","tobisima":"tobishima",
  "toboiaki":"taboiaki","tobong":"dobong",
  "tobonggu":"dobong","tobruch":"tobruk",
  "tochak":"mcgrath","todineeshzhee":"kayenta",
  "toeloengagoeng":"tulungagung","toen":"taoyuan",
  "togitu":"togitsu","togliatti":"tolyatti",
  "togok":"dogok","togyang":"deogyang",
  "togyanggu":"deogyang","togyewon":"toegyewon",
  "togyusan":"deogyusan","tohajiilee":"to hajiilee",
  "tohkyoh":"tokyo","tohoraha":"mount camel",
  "toirbheartan":"torridon","toishan":"taishan",
  "tojikiston":"tajikistan","tokamati":"tokamachi",
  "tokangawha":"split apple rock","tokarau":"doubtless bay",
  "tokasiki":"tokashiki","tokdo":"dokdo",
  "tokio":"tokyo","tokjin":"deokjin",
  "tokjingu":"deokjin","tokjok":"deokjeok",
  "tokjokdo":"deokjeok","tokomairiro":"milton",
  "tokomaru":"mount robertson","tokpo":"deokpo",
  "tokunosima":"tokunoshima","tokusima":"tokushima",
  "tokyou":"tokyo","tol":"toledo",
  "tolagnaro":"taolagnaro","tolbukhin":"dobrich",
  "toledo oh":"toledo","toliary":"toliara",
  "toliganj":"tollygunge","tollan":"tula de allende",
  "tollocan":"toluca","tolman creek":"ashland",
  "tolmein":"tolmin","tolo":"toolo",
  "tolon":"toulon","tolone":"toulon",
  "tolosa":"toulouse","tolt":"carnation",
  "toluca de lerdo":"toluca","toluca mexico":"toluca",
  "tom green co":"tom green","tomboctou":"timbuktu",
  "tombouctou":"timbuktu","tombuctu":"timbuktu",
  "tomebamba":"cuenca","tomhom":"tumon",
  "tomskaya":"tomsk","tonallan":"tonala",
  "tondabayasi":"tondabayashi","tondern":"tonder",
  "tongan":"dongan","tongangu":"dongan",
  "tongareva":"penrhyn","tongareva cook":"penrhyn",
  "tongdaemun":"dongdaemun","tongdaemungu":"dongdaemun",
  "tongdaesin":"dongdaesin","tongduchon":"dongducheon",
  "tongduchonsi":"dongducheon","tonghae":"donghae",
  "tonghaesi":"donghae","tongjak":"dongjak",
  "tongjakgu":"dongjak","tongnae":"dongnae",
  "tongnaegu":"dongnae","tongnam":"dongnam",
  "tongnamgu":"dongnam","tongres":"tongeren",
  "tongsa":"trongsa","tongsiao":"tongxiao",
  "tongtan":"dongtan","tongyeongsi":"tongyeong",
  "tongyong":"tongyeong","tongyongsi":"tongyeong",
  "tonle basak":"tonle bassac","tonosyo":"tonosho",
  "toohoku":"tohoku","tookyo":"tokyo",
  "tookyoo":"tokyo","toombs":"wilkin",
  "toono":"tono","toony":"toongabbie",
  "tooyako":"toyako","toquio":"tokyo",
  "toraja north":"north toraja","torda":"turda",
  "torda romania":"turda","torino":"turin",
  "tornea":"tornio","toronto ontario":"toronto",
  "torrens river":"river torrens","torreon coahuila":"torreon",
  "torres straits":"torres strait","torrevella":"torrevieja",
  "torzburg":"bran","tosa":"wauwatosa",
  "tosa de mar":"tossa de mar","tosasimizu":"tosashimizu",
  "toscana":"tuscany","toshkent":"tashkent",
  "tosima":"toshima","totaranui":"queen charlotte sound",
  "toti":"amanzimtoti","totigi":"tochigi",
  "totoila":"tutuila","totomi":"shizuoka",
  "totori":"tottori","totu":"toto",
  "totuka":"totsuka","totukawa":"totsukawa",
  "tou cheng":"toucheng","tou fen":"toufen",
  "tou wu":"touwu","touen":"taoyuan",
  "touhoku":"tohoku","toukyo":"tokyo",
  "toukyou":"tokyo","toul kork":"tuol kouk",
  "touliu":"douliu","tounan":"dounan",
  "toungoo":"taungoo","tourane":"da nang",
  "toutunho":"toutunhe","touwada":"towada",
  "touyako":"toyako","toyohara":"yuzhno sakhalinsk",
  "toyohasi":"toyohashi","tp can tho":"can tho",
  "tp da nang":"da nang","tp ha noi":"hanoi",
  "tp hai phong":"haiphong","tp ho chi minh":"ho chi minh",
  "tp hue":"hue","tpa":"tampa",
  "tpe":"taipei","tphcm":"ho chi minh",
  "tpq":"tepic","tpr":"tom price",
  "tra":"tarama","tra li":"tralee",
  "trablous":"tripoli","trablusgarp":"tripoli",
  "tracktown":"eugene","trags":"traralgon",
  "trainsong":"eugene","trakia":"thrace",
  "tramin":"termeno","transbaikal":"zabaykalsky",
  "transcarpathia":"zakarpattia","transilvania":"transylvania",
  "trapezunt":"trabzon","trapezus":"trabzon",
  "traskanda":"jarvenpaa","trau":"trogir",
  "trautenau":"trutnov","travinh":"tra vinh",
  "trc":"torreon","treasure":"montana",
  "treasure cay bahamas":"treasure cay","trebitsch":"trebic",
  "trebizond":"trabzon","tree town michigan":"ann arbor",
  "tref y clawdd":"knighton","treffynnon":"holywell",
  "trefynwy":"monmouth","trelew chubut":"trelew",
  "treme":"new orleans","tremecen":"tlemcen",
  "trenciansky":"trencin","trencsen":"trencin",
  "trengganu":"terengganu","trentino alto adige":"south tyrol",
  "trentschin":"trencin","trenttown new jersey":"trenton new jersey",
  "treorci":"treorchy","treuburg":"olecko",
  "treves":"trier","trg":"tauranga",
  "triadica":"triaditsa","triangle below canal":"tribeca",
  "triangle below canal street":"tribeca","trianta":"ialysos",
  "trichinopoly":"tiruchirappalli","trichur":"thrissur",
  "trichy":"tiruchirappalli","tricities":"tri cities",
  "trient":"trento","triest":"trieste",
  "trieszt":"trieste","trifail":"trbovlje",
  "trikkala":"trikala","trikomo":"iskele",
  "trimountaine":"boston","trinco":"trincomalee",
  "trinidad y tobago":"trinidad and tobago","trinite et tobago":"trinidad and tobago",
  "trinity groves":"dallas","trinkomalee":"trincomalee",
  "tripolis libya":"tripoli","trivandrum":"thiruvananthapuram",
  "trnavsky":"trnava","trnp":"theodore roosevelt national park",
  "tro":"taree","troandin":"trondheim",
  "trochek":"dawson","troeschina":"troieshchyna",
  "trondek":"dawson","trondhjem":"trondheim",
  "troppau":"opava","troth yeddha":"fairbanks",
  "trouwunna":"flinders island","trst":"trieste",
  "tru":"trujillo","trujillo alto puerto rico":"trujillo alto",
  "trujillo peru":"trujillo","truk":"chuuk",
  "truku":"taroko","truro nova scotia":"truro",
  "truru":"truro","truwana":"cape barren",
  "trv":"thiruvananthapuram","trw":"tarawa",
  "trynopol":"trinapolis","trypolis":"tripoli",
  "tsa":"taipei","tsaadzeh":"fort saint john",
  "tsaitien":"caidian","tsakhkadzor":"tsaghkadzor",
  "tsangchow":"cangzhou","tsaochiao":"zaoqiao",
  "tsaotun":"caotun","tsaritsyn":"volgograd",
  "tsawlnjik":"pelly crossing","tschad":"chad",
  "tschakathurn":"cakovec","tschechien":"czech",
  "tschenstochau":"czestochowa","tscheremchowo":"cheremkhovo",
  "tschernowitz brno":"cernovice","tscherski":"chersky",
  "tschimice":"cimice","tschita":"chita",
  "tse bitai":"shiprock","tsedi na":"chitina",
  "tseghahoodzani":"window rock","tselinnoye":"tselinnoe",
  "tselino grad":"astana","tselinograd":"astana",
  "tselxweyeqw":"chilliwack","tsengcheng":"zengcheng",
  "tseungkwano":"tseung kwan o","tshinvali":"tskhinvali",
  "tshwane":"pretoria","tsi":"thursday",
  "tsia":"zia","tsil kaz koh":"burns lake",
  "tsimshatsui":"tsim sha tsui","tsinan":"jinan",
  "tsinghai":"qinghai","tsingtao":"qingdao",
  "tsingyi":"tsing yi","tsingyuen":"qingyuan",
  "tsining":"jining","tsitsihar":"qiqihar",
  "tsjechie":"czech","tskaltubo":"tsqaltubo",
  "tso chen":"zuozhen","tso tun":"jordan",
  "tso ying":"zuoying","tsochen":"zuozhen",
  "tsouke":"sooke","tsoying":"zuoying",
  "tsu":"south tabiteuea","tsuenwan":"tsuen wan",
  "tsukushi":"fukuoka","tsunghua":"conghua",
  "tsunyi":"zunyi","tsv":"townsville",
  "ttdi":"taman tun drive ismail","tthetsehdla":"jean marie river",
  "ttj":"tottori","ttn":"trenton",
  "ttt":"taitung","tu cheng":"tucheng",
  "tu ku":"tuku","tu lidini":"ross river",
  "tuaim":"tuam","tuawera":"cave rock",
  "tubame":"tsubame","tubata":"tsubata",
  "tubetu":"tsubetsu","tubruq":"tobruk",
  "tuchtlan":"tuxtla gutierrez","tuckum":"tukums",
  "tuduki":"tsuzuki","tuenmun":"tuen mun",
  "tugaru":"tsugaru","tuggers":"tuggeranong",
  "tughlaqabad":"tughlakabad","tuhua":"mayor island",
  "tuiki":"tsuiki","tuilla":"tooele",
  "tukholma":"stockholm","tukiji":"tsukiji",
  "tuksom":"ttukseom","tuktuyaaqtuuq":"tuktoyaktuk",
  "tukuba":"tsukuba","tukumi":"tsukumi",
  "tukurere":"tikurere","tukusi":"fukuoka",
  "tul":"tulsa","tul karem":"tulkarm",
  "tulca":"tulcea","tulcan ecuador":"tulcan",
  "tulcha":"tulcea","tule springs":"las vegas",
  "tulear":"toliara","tuleburg":"stockton",
  "tulleburg california":"stockton california","tulmur":"ipswich",
  "tulon":"toulon","tulsey":"tulsa",
  "tulskaya":"tula","tultitlan de mariano escobedo":"tultitlan",
  "tulua colombia":"tulua","tulufan":"turpan",
  "tulwanan":"dipolog","tumagoi":"tsumagoi",
  "tumasik":"singapore","tumbalong":"darling harbour",
  "tumbutu":"timbuktu","tumkur":"tumakuru",
  "tumu te varovaro":"rarotonga","tumuaki":"island hill",
  "tunagi":"tsunagi","tunchon":"dunchon",
  "tundama":"duitama","tundo":"tondo",
  "tunes":"tunis","tunesien":"tunisia",
  "tunez":"tunis","tung sha":"dongsha",
  "tung shan":"dongshan","tung shih":"dongshi",
  "tung yin":"dongyin","tungaru":"gilbert",
  "tungcheng":"dongcheng","tungchon":"deungchon",
  "tungchou":"tongzhou","tungchung":"tung chung",
  "tungho":"donghe","tunghsiao":"tongxiao",
  "tunghua":"tonghua","tungkang":"donggang",
  "tungkuan":"dongguan","tungkun":"dongguan",
  "tungliao":"tongliao","tunglo":"tongluo",
  "tungsha":"dongsha","tungshan":"dongshan",
  "tungshih":"dongshi","tungsiao":"tongxiao",
  "tungyin":"dongyin","tunisi":"tunis",
  "tunisie":"tunisia","tunisz":"tunis",
  "tunja colombia":"tunja","tunsan":"dunsan",
  "tuntutuliaq":"tuntutuliak","tununermiut":"tununak",
  "tunus":"tunis","tuo":"taupo",
  "tup":"tupelo","tuqan":"saint miguel island california",
  "tuqurt":"touggourt","turah":"tora",
  "turanga":"gisborne","turanga nui a kiwa":"gisborne",
  "turanganui a kiwa":"poverty bay","turchia":"turkey",
  "turfan":"turpan","turfloop":"mankweng",
  "turijn":"turin","turkei":"turkey",
  "turkije":"turkey","turkistan":"turkestan",
  "turkiye":"turkey","turkmenia":"turkmenistan",
  "turksibsky":"turksib","turnau":"turnov",
  "turocszentmarton":"martin","turques et caiques":"turks and caicos",
  "turquia":"turkey","turquie":"turkey",
  "turramurra north":"north turramurra","tursunzade":"tursunzoda",
  "turtle backed":"yam","turtle rock":"irvine",
  "turuga":"tsuruga","turugasima":"tsurugashima",
  "turui":"tsurui","turumi":"tsurumi",
  "turuoka":"tsuruoka","turuta":"tsuruta",
  "turyn":"turin","tus":"tucson",
  "tuscon":"tucson","tusculum texas":"boerne texas",
  "tusima":"tsushima","tuskaloosa":"tuscaloosa",
  "tusnadfurdo":"baile tusnad","tusuros":"tozeur",
  "tutaekawetoweto":"lords river","tutaenui":"marton",
  "tutera":"tudela","tuticorin":"thoothukkudi",
  "tutiura":"tsuchiura","tutuilla":"tutuila",
  "tutujan":"agana heights","tuulkessaaq":"tuluksak",
  "tuutalgaq":"pilot station","tuwakamana":"cockle bay",
  "tuwano":"tsuwano","tuxtla gutierrez chiapas":"tuxtla gutierrez",
  "tuyama":"tsuyama","tuyhoa":"tuy hoa",
  "tuytepa":"toy tepa","tuyuryuk":"togiak",
  "tuzar":"tozeur","tuzuki":"tsuzuki",
  "tvc":"traverse","tverskaya":"tver",
  "tverya":"tiberias","tvy":"dawei",
  "twantay":"twante","twatutia":"dadaocheng",
  "twelve south":"nashville","twf":"twin falls",
  "twickenham":"huntsville","twin cities":"minneapolis",
  "two gray hills":"two grey hills","twt":"bongao",
  "tx panhandle":"texas panhandle","txk":"texarkana",
  "tyddewi":"saint davids","tymovskoe":"tymovskoye",
  "tyn":"taiyuan","tyohu":"chofu",
  "tyosei":"chosei","tyosi":"choshi",
  "tyouhu":"chofu","tyousi":"choshi",
  "tyrnau":"trnava","tys":"knoxville",
  "tyubu":"chubu","tyugoku":"chugoku",
  "tyumenskaya":"tyumen","tyuubu":"chubu",
  "tyuugoku":"chugoku","tyuuou":"chuo",
  "tyva":"tuva","tzapopan":"zapopan",
  "tzapopantli":"zapopan","tzfat":"safed",
  "tzu kuan":"ziguan","tzukuan":"ziguan",
  "tzupo":"zibo","tzutung":"citong",
  "tzx":"trabzon","u district seattle":"university district seattle",
  "uae":"united arab emirates","uagadugu":"ouagadougou",
  "uah":"vaipaee","uahuka":"ua huka",
  "uak":"narsarsuaq","ualakaa":"round top",
  "uap":"hakahau","uapou":"ua pou",
  "uawa":"tolaga bay","ubanteman":"ubwanteman",
  "uberlandia mg":"uberlandia","ubj":"ube",
  "ubol":"ubon ratchathani","ubon":"ubon ratchathani",
  "ucar":"ujar","uch tepa":"uchtepa",
  "uchina":"okinawa","uchinaa":"okinawa",
  "uciana":"utena","ucraina":"ukraine",
  "ucrania":"ukraine","udmurtiya":"udmurtia",
  "udomxai":"oudomxay","udonthani":"udon thani",
  "udorn thani":"udon thani","udumalaipettai":"udumalpet",
  "ueo":"kumejima","ues":"upper east side",
  "ues nyc":"upper east side","uesca":"huesca",
  "ugar":"stephen","ugiuvak":"king island",
  "uharte arakil":"huarte araquil","uib":"quibdo",
  "uibh fhaili":"offaly","uichanggu":"uichang",
  "uijeongbusi":"uijeongbu","uijongbu":"uijeongbu",
  "uijongbusi":"uijeongbu","uin":"quincy",
  "uintah mountains":"uinta mountains","uio":"quito",
  "uiryeonggun":"uiryeong","uiryong":"uiryeong",
  "uiryonggun":"uiryeong","uiseonggun":"uiseong",
  "uisong":"uiseong","uisonggun":"uiseong",
  "uitenhage":"kariega","uiwangsi":"uiwang",
  "ujung pandang":"makassar","ujvidek":"novi sad",
  "uk":"united kingdom","ukb":"kobe",
  "ukhahlamba":"drakensberg","ukhiya":"ukhia",
  "ukianang":"ukiangang","ukivok":"king island",
  "ukk":"oskemen","ukkel":"uccle",
  "ukpeagvik":"utqiagvik","ukyoo":"ukyo",
  "ukyou":"ukyo","ulan bator":"ulaanbaatar",
  "ulanchab":"ulanqab","ulangom":"ulaangom",
  "ulanhad":"chifeng","ulapul":"ullapool",
  "ulay":"wulai","ulchin":"uljin",
  "uleaborg":"oulu","ulgii":"olgii",
  "ulgunik":"wainwright","uliastay":"uliastai",
  "uljingun":"uljin","uljugun":"ulju",
  "ulleung do":"ulleung","ulleungdo":"ulleung",
  "ulleunggun":"ulleung","ullung":"ulleung",
  "ullungdo":"ulleung","ullunggun":"ulleung",
  "uln":"ulaanbaatar","ulqin":"ulcinj",
  "ulquniq":"wainwright","ulrikasborg":"ullanlinna",
  "ulsansi":"ulsan","ulten":"ultimo",
  "ulukou":"howland island","ulv":"ulyanovsk",
  "ulyanovskaya":"ulyanovsk","um al aranib":"umm al aranib",
  "um kadada":"umm kadada","umago":"umag",
  "umanak":"uummannaq","umanaq":"ummannaq",
  "umatak":"umatac","umgungundlovu":"pietermaritzburg",
  "umm al qaiwain":"umm al quwain","umm durman":"omdurman",
  "umm hajar":"oum hadjer","umm said":"mesaieed",
  "umnax":"umnak","umsong":"eumseong",
  "umsonggun":"eumseong","umtali":"mutare",
  "umtata":"mthatha","unalaqliq":"unalakleet",
  "unama ki":"cape breton","unayzah":"unaizah",
  "undalup":"busselton","undurkhaan":"chinggis",
  "ungam":"eungam","ungarisch brod":"uhersky brod",
  "ungarisch hradisch":"uherske hradiste","ungarn":"hungary",
  "ungbong":"eungbong","ungheria":"hungary",
  "ungoggo":"ungogo","unguja":"zanzibar",
  "ungvar":"uzhhorod","uniao dos palmares al":"uniao dos palmares",
  "unjarga":"nesseby","unpyong":"eunpyeong",
  "unpyonggu":"eunpyeong","unrin":"yunlin",
  "unsere liebe frau im walde saint felix":"senale saint felice","unterfranken":"lower franconia",
  "uongbi":"uong bi","upaon acu":"saint luis",
  "upernavik greenland":"upernavik","upg":"makassar",
  "upn":"uruapan","uporu":"tahaa",
  "upper alps":"hautes alpes","upper corsica":"haute corse",
  "upper fern tree gully":"upper ferntree gully","upper garonne":"haute garonne",
  "upper gully":"upper ferntree gully","upper loire":"haute loire",
  "upper pakenham":"pakenham upper","upper pyrenees":"hautes pyrenees",
  "upper rhine":"haut rhin","upper seine":"hauts de seine",
  "upper volta":"burkina faso","upsala":"uppsala",
  "uqsuqtuuq":"gjoa haven","ura tyube":"istaravshan",
  "urac":"uracas","urakas":"uracas",
  "urateppa":"istaravshan","uratube":"istaravshan",
  "urban tarawa":"south tarawa","urbano saint ma":"urbano saint",
  "urc":"urumqi","urdun":"jordan",
  "uresino":"ureshino","urfa":"sanliurfa",
  "urga":"ulaanbaatar","urganch":"urgench",
  "urizaharra":"penacerrada","urlings antigua":"urlings",
  "urosevac":"ferizaj","urruna":"urrugne",
  "urumchi":"urumqi","urusan":"ulsan",
  "uryuu":"uryu","usa":"united states",
  "ush":"ushuaia","ushuaia tierra fuego":"ushuaia",
  "ushuaia tierra south fuego":"ushuaia","usiku":"ushiku",
  "uskub":"skopje","uskup":"skopje",
  "usn":"ulsan","ussolje sibirskoje":"usolye sibirskoye",
  "ussuriisk":"ussuriysk","ussurijsk":"ussuriysk",
  "ust kamenogorsk":"oskemen","ustecky":"usti nad labem",
  "usumbura":"bujumbura","utasinai":"utashinai",
  "utayqah":"al utayqah","uteiqah":"al utayqah",
  "utenos":"utena","utiko":"uchiko",
  "utinada":"uchinada","utju":"areyonga",
  "utkiagvik":"utqiagvik","utreque":"utrecht",
  "uttaranchal":"uttarakhand","uttora":"uttara",
  "utunomiya":"utsunomiya","uugaassiq":"ugashik",
  "uus":"yuzhno sakhalinsk",
  "uvieu":"oviedo","uwazima":"uwajima",
  "uws":"upper west side","uws nyc":"upper west side",
  "uxda":"oujda","uzhgorod":"uzhhorod",
  "uzitawara":"ujitawara","va hi":"virginia highland",
  "vaellingby":"vallingby","vaga":"beja",
  "vagujhely":"nove mesto nad vahom","vaileka":"rakiraki",
  "vaitele samoa":"vaitele","vajdahunyad":"hunedoara",
  "valdivia chile":"valdivia",
  "valencia venezuela":"valencia","valencie":"valencia",
  "valenthia":"valencia","valhadolide":"valladolid",
  "valladolid de michoacan":"morelia","valladolid michoacan":"morelia",
  "valladolid yucatan":"valladolid","valle daosta":"aosta valley",
  "valledupar colombia":"valledupar","valley brisbane":"fortitude valley",
  "valley of the sun":"phoenix","vallgard":"vallila",
  "valona":"vlore","valparaiso chile":"valparaiso",
  "valpo":"valparaiso","van diemens land":"tasmania",
  "van tat":"old crow","vanatinai":"tagula",
  "vancouver bc":"vancouver","vancouver british columbia":"vancouver",
  "vancouver washington":"vancouver","vanda":"vantaa",
  "vanderheyden ny":"troy ny","vangvieng":"vang vieng",
  "vanloese":"vanlose","varasd":"varazdin",
  "varazdinska":"varazdin","vargas":"la guaira",
  "varmlands":"varmland","varsava":"warsaw",
  "varsavia":"warsaw","varsinais suomi":"southwest finland",
  "varsova":"warsaw","varsovia":"warsaw",
  "varsovie":"warsaw","varzea grande mato grosso":"varzea grande",
  "vasa":"vaasa","vasantkunj":"vasant kunj",
  "vashraii koo":"arctic","vasilkov":"vasylkiv",
  "vasterbottens":"vasterbotten","vasternorrlands":"vasternorrland",
  "vastmanlands":"vastmanland","vaticano":"vatican",
  "vatili":"vadili","vaughan ontario":"vaughan",
  "vawkavysk":"volkovysk","vbg":"lompoc",
  "vcp":"campinas","vdh":"dong hoi",
  "vdz":"valdez","vecriga":"old riga",
  "vederlax":"virolahti","vegas":"las vegas",
  "veglia":"krk","vekony":"vrakuna",
  "vel":"vernal","velas azores":"velas",
  "veliko turnovo":"veliko tarnovo","venecia":"venice",
  "venedig":"venice","venetia":"veneto",
  "veneza":"venice","veneza brasileira":"recife",
  "venezia":"venice","venice beach":"los angeles",
  "venice la":"venice los angeles","ventura keys":"ventura",
  "vera cruz":"veracruz","veracruz veracruz":"veracruz",
  "vereinigte arabische emirate":"united arab emirates","vereinigte staaten":"united states",
  "verenigd koninkrijk":"united kingdom","verenigde staten":"united states",
  "verhoiansk":"verkhoyansk","vermilionville":"lafayette",
  "vermilionville louisiana":"lafayette louisiana","vermillion cliffs":"vermilion cliffs",
  "vermillion parish la":"vermilion","verny":"almaty",
  "veroia":"veria","versec":"vrsac",
  "vescera":"biskra","vescuvatu":"vescovato",
  "vesontio":"besancon","vestfirdir":"westfjords",
  "vestmanhavn":"vestmanna","vestmannahavn":"vestmanna",
  "vestmannaoerne":"vestmannaeyjar","vesturland":"western",
  "vgt":"north las vegas","viana south bolo":"viana south bollo",
  "viangchan":"vientiane","vic":"victoria",
  "vicebsk":"vitebsk","vicebskaja":"vitebsk",
  "vichtis":"vihti","vicksburgh":"vicksburg",
  "victor harbour":"victor harbor","victoria bc":"victoria",
  "victoria british columbia":"victoria","victoria de las tunas":"las tunas",
  "victoria grenada":"victoria","victoria nyanza":"lake victoria",
  "victoria park east":"east victoria park","victoria pt":"kawthaung",
  "victoriaville quebec":"victoriaville","victory park":"stockton",
  "viden":"vienna","viedma rio negro":"viedma",
  "viege":"visp","viena":"vienna",
  "vieng chan":"vientiane","vienni":"vienna",
  "vieques puerto rico":"vieques","viettri":"viet tri",
  "vieux fort saint lucia":"vieux fort","vieux montreal":"old montreal",
  "vil okap":"cap haitien","vila":"pt vila",
  "vila boa de goias":"goias","vila cabral":"lichinga",
  "vila junqueiro":"gurue","vila luso":"luena",
  "vila nova do espirito saint":"vitoria","vila nova do poti":"teresina",
  "vila nova sintra":"nova sintra","vila pery":"chimoio",
  "vila rica":"ouro preto","vila rica de ouro preto":"ouro preto",
  "vila salazar":"ndalatando","vila trigo de morais":"chokwe",
  "vilafranca south penedes":"villafranca south panades","vilalba":"villalba",
  "vilanculo":"vilanculos","vilankulo":"vilanculos",
  "vilanova i la geltru":"villanueva y geltru","vileika":"vileyka",
  "viliuisk":"vilyuysk","villa angela chaco":"villa angela",
  "villa cisneros":"dakhla","villa de antequera":"oaxaca",
  "villa de branciforte":"saint cruz","villa de dolores":"dolores hidalgo",
  "villa de guadiana":"durango","villa de jerez de la frontera de choluteca":"choluteca",
  "villa de la bajada":"parana","villa de la concepcion de las minas":"minas",
  "villa de la plata":"sucre","villa de los treinta y tres":"treinta y tres",
  "villa de nuestra senora de la asuncion de las aguas calientes":"aguascalientes","villa de oropesa":"cochabamba",
  "villa de pitic":"hermosillo","villa de saint agustin de laredo":"laredo",
  "villa de saint bernardo de la frontera de tarija":"tarija","villa de saint felipe de austria":"oruro",
  "villa de saint miguel de tegucigalpa":"tegucigalpa","villa de saint pedro de puerto caballos":"saint pedro sula",
  "villa de saint salvador":"saint salvador","villa de santiago de managua":"managua",
  "villa de santiago south saltillo":"saltillo","villa hermosa":"villahermosa",
  "villa imperial de potosi":"potosi","villa independencia de fray bentos":"fray bentos",
  "villa maria cordoba":"villa maria","villa nueva de la boca south monte":"saint jose",
  "villa nueva guatemala":"villa nueva","villa paso south north":"ciudad juarez",
  "villa pereira de eca":"ondjiva","villa real de la concepcion":"concepcion",
  "villa rica de la vera cruz":"veracruz","villa rica south espiritu saint":"villarrica",
  "villa sanjurjo":"al hoceima","villacarlos":"es castell",
  "village des hurons":"wendake","villahermosa tabasco":"villahermosa",
  "villavicencio colombia":"villavicencio","ville de quebec":"quebec",
  "ville marie":"montreal","villman strand":"lappeenranta",
  "vilna":"vilnius","vilne":"vilnius",
  "vilniaus":"vilnius","vimannagar":"viman nagar",
  "vimaranes":"guimaraes","vina south mar chile":"vina south mar",
  "vinduque":"windhoek","vinihtaii":"venetie",
  "vinnitsa":"vinnytsia","vinnytska":"vinnytsia",
  "vinogradar":"vynohradar","violet crown":"austin",
  "virginia beach va":"virginia beach","virginia occidental":"west virginia",
  "viroviticko podravska":"virovitica podravina","vishoek":"fish hoek",
  "vitebskaya":"vitebsk","viti":"fiji",
  "vitina":"fiji","vitoria da conquista ba":"vitoria da conquista",
  "vitoria es":"vitoria","vitoria gasteiz":"vitoria",
  "vitsebsk":"vitebsk","vitsyebsk":"vitebsk",
  "vittoriosa":"birgu","vizag":"visakhapatnam",
  "vlaams brabant":"flemish brabant","vlaanderen":"flanders",
  "vlackebos":"flatbush","vladaia":"vladaya",
  "vladimirovka":"yuzhno sakhalinsk","vladimirskaya":"vladimir",
  "vladivostock":"vladivostok","vlagyivosztok":"vladivostok",
  "vld":"valdosta","vli":"pt vila",
  "vlissingen queens":"flushing queens","vlora":"vlore",
  "vns":"varanasi","vny":"los angeles",
  "vog":"volgograd","vokolida":"bafra",
  "volgogradskaya":"volgograd","vologodskaya":"vologda",
  "volta da empreza":"rio branco","volunteer":"tennessee",
  "volynska":"volyn","volzhskiy":"volzhsky",
  "voreia epikrateia":"northern territory","voreio aigaio":"north aegean",
  "voronezhskaya":"voronezh","voroshilovgrad":"luhansk",
  "voroshilovsk":"stavropol","vorsha":"orsha",
  "vorst brussels":"forest","voudapesti":"budapest",
  "vourla":"urla","vozdovatz":"vozdovac",
  "vps":"fort walton beach","vrachar":"vracar",
  "vratza":"vratsa","vrb":"vero beach",
  "vrystaat":"free state","vsa":"villahermosa",
  "vte":"vientiane","vtz":"visakhapatnam",
  "vualtjere":"vilhelmina","vucitrn":"vushtrri",
  "vukovarsko srijemska":"vukovar srijem","vungtau":"vung tau",
  "vuzrazhdane":"vazrazhdane","vvc":"villavicencio",
  "vvi":"saint cruz de la sierra","vvo":"vladivostok",
  "vxe":"mindelo","vyatka":"kirov",
  "vydubichi":"vydubychi","wa":"western australia",
  "wa keeney":"wakeeney","waaberi":"waberi",
  "waadt":"vaud","waasten":"warneton",
  "waawiyaataanong":"detroit","wad medani":"wad madani",
  "wadawurrung":"ballarat","wadd madani":"wad madani",
  "waddai":"ouaddai","waddan":"weddan",
  "waddeneilanden":"wadden","wadi dawasir":"wadi ad dawasir",
  "wadi suf":"el oued","wadjemup":"rottnest",
  "waenhuiskrans":"arniston","waerenga":"mission bay",
  "wafangtien":"wafangdian","wafra":"al wafra",
  "wag":"whanganui","wagadugu":"ouagadougou",
  "wagah":"wahga","wagga":"wagga wagga",
  "waglisla":"bella bella","wahiguya":"ouahigouya",
  "wahkaw":"woodbury","wahoo":"oahu",
  "wahran":"oran","wahran algeria":"oran",
  "wai alae":"waialae","wai anae":"waianae",
  "wai momi":"pearl harbor","wai pu":"waipu",
  "wai te mata":"waitemata harbour","waiau toa":"clarence river",
  "waiben":"thursday","waiberia":"waiouru",
  "waichau":"huizhou","waichow":"huizhou",
  "waiharakeke":"blenheim","waihemo":"shag river",
  "waihinga":"martinborough","waihopai":"invercargill",
  "waikawau":"hannahs bay","waikirikiri":"selwyn river",
  "waikokopu":"canister cove","waikorire":"pilot bay",
  "waikutakuta":"robin hood bay","wailuku hawaii":"wailuku",
  "waimihia":"pt alison","waingaehe":"holdens bay",
  "waingapoe":"waingapu","waipahu hawaii":"waipahu",
  "waipaparoa":"howick beach","waireinga":"bridal veil falls",
  "wairewa":"little river","waitaha":"canterbury",
  "waitan":"the bund","waitata":"little pt cooper",
  "waitohi":"picton","waitu kubuli":"dominica",
  "waitzen":"vac","wajda":"oujda",
  "wajdah":"oujda","wajh":"al wajh",
  "waka trocka":"traku voke","wakamatu":"wakamatsu",
  "wakatane":"whakatane","wakatiri":"lottin pt",
  "wakeham bay":"kangiqsujuaq","wakrah":"al wakrah",
  "walata":"oualata","walatowa":"jemez",
  "waldenburg":"walbrzych","walfischbucht":"walvis bay",
  "waliso":"woliso","walk":"valga",
  "wall street of the southwest":"galveston","wallingford":"seattle",
  "wallis et futuna":"wallis and futuna",
  "wallonie":"wallonia","walnut hills":"vicksburg",
  "walungurru":"kintore","walvisbaai":"walvis bay",
  "walyalup":"fremantle","wambool":"macquarie river",
  "wan hua":"wanhua","wan li":"wanli",
  "wan luan":"wanluan","wanaheda":"wanahenda",
  "wanchai":"wan chai","wanchou":"wanzhou",
  "wandogun":"wando","wang":"wangaratta",
  "wang an":"wangan","wanganui":"whanganui",
  "wangarei":"whangarei","wangas":"whanganui",
  "wangdue":"wangdue phodrang","wangsamaju":"wangsa maju",
  "wani":"ouani","wanjugun":"wanju",
  "wanjung":"wanrong","wankayu":"huancayo",
  "wankie":"hwange","wansangu":"wansan",
  "wantan":"wandan","wanuku":"huanuco",
  "wapato island oregon":"sauvie","waraber":"warraber",
  "warasdin":"varazdin","wareamah":"cockatoo island",
  "warenekomekar":"swan island","wargalah":"ouargla",
  "warkum":"workum","warm springs reservation oregon":"warm springs indian",
  "warmbaths":"bela bela","warmia":"ermland",
  "warminsko mazurskie":"warmian masurian","warner robins ga":"warner robins",
  "warqla":"ouargla","warrane":"sydney",
  "warrang":"sydney","warren mi":"warren",
  "warschau":"warsaw","warszawa":"warsaw",
  "warwick rhode":"warwick","warzazat":"ouarzazate",
  "wasat darfur":"central darfur","wascana":"regina",
  "wash park denver":"washington park denver","washabaugh":"jackson",
  "washing machine capital of the world":"newton","washington dc":"district of columbia",
  "washington square":"saint ana","washita parish la":"ouachita",
  "washoe nevada":"washoe","wasilla alaska":"wasilla",
  "waskasoo":"red deer","waskasoo seepee":"red deer",
  "wasselnheim":"wasselonne","wasserstadt budapest":"vizivaros",
  "waterloo ontario":"waterloo","waterloo texas":"austin",
  "watermaal bosvoorde":"watermael boitsfort","waterpark capital of the world":"wisconsin dells",
  "waterval boven":"emgwenya","waterville maine":"waterville",
  "wathbah":"al wathbah","watiyawanu":"mount liebig",
  "watlings":"saint salvador","watsy":"watsonia",
  "watts":"los angeles","waver":"wavre",
  "wawahi waka":"pigeon island","wayalatina":"maria",
  "waybeni":"thursday","waymburr":"cooktown",
  "wayterkobuner":"waterhouse island","wazima":"wajima",
  "wazzan":"ouazzane","wba":"wahpeton",
  "wdg":"enid","wdh":"windhoek",
  "weber pt":"stockton","weheka":"cook river",
  "weho":"west hollywood","wei":"weipa",
  "weihaiwei":"weihai","weihsien":"weifang",
  "weinberge prague":"vinohrady","weinern":"vajnory",
  "weissenburg":"wissembourg","weissenstein":"paide",
  "weissrussland":"belarus","wejerowo":"wejherowo",
  "wellawatta":"wellawatte","welly":"wellington",
  "wellywood":"wellington","wen shan":"wenshan",
  "wenchow":"wenzhou","wenden":"cesis",
  "wenden latvia":"cesis","wenen":"vienna",
  "wenman galapagos":"wolf","werchojansk":"verkhoyansk",
  "werki":"verkiai","werona":"verona",
  "werro":"voru","werschitz":"vrsac",
  "werschowitz":"vrsovice","wes kaap":"western cape",
  "wesenberg":"rakvere","weso":"ouesso",
  "west aizu":"nishiaizu","west amager":"amager west",
  "west amazon":"eugene","west andheri":"andheri west",
  "west awakura":"nishiawakura","west bahr el ghazal":"western bahr el ghazal",
  "west bandra":"bandra west","west banga":"west bengal",
  "west brunswick":"brunswick west","west end bahamas":"west end",
  "west equatoria":"western equatoria","west hamilton":"hamilton west",
  "west heidelberg":"heidelberg west","west holland park":"holland park west",
  "west izu":"nishiizu","west kavango":"kavango west",
  "west kurdufan":"west kordofan","west lane cove":"lane cove west",
  "west loop":"chicago","west macdonnells":"west macdonnell ranges",
  "west molle":"daydream","west novi zagreb":"novi zagreb west",
  "west okoppe":"nishiokoppe","west oz":"western australia",
  "west philly":"west philadelphia","west pt falkland":"west pt",
  "west riding":"west yorkshire","west saint kilda":"saint kilda west",
  "west tokyo":"nishitokyo","west vlaanderen":"west flanders",
  "west woodville":"woodville west","west yodogawa":"nishiyodogawa",
  "west yoshino":"nishiyoshino","westaustralien":"western australia",
  "western area urban":"freetown","western samoa":"samoa",
  "westman":"vestmannaeyjar","westmannaeyjar":"vestmannaeyjar",
  "weston ranch":"stockton",
  "westpark":"irvine","westpunt curacao":"westpunt",
  "weszprim":"veszprem","wetosow":"vetschau",
  "wetschau":"vetschau","wezet":"vise",
  "wga":"wagga wagga","wge":"walgett",
  "wgp":"waingapu","wgt":"wangaratta",
  "wgtn":"wellington","wha ti":"whati",
  "whaingaroa":"raglan","whaitara":"waitara",
  "whaka a te wera":"paterson inlet","whakaahurangi":"stratford",
  "whakaari":"white island","whakahau":"slipper",
  "whakaihuwaka":"mount humphries","whakaoriori":"masterton",
  "whakaraupo":"lyttelton harbour","whakarewa":"lake browning",
  "whakatipu":"queenstown","whakatipu ka tuka":"hollyford river",
  "whakatipu wai maori":"lake wakatipu","whakatipu waitai":"lake mckerrow",
  "whakatu":"nelson","whakau":"mercury",
  "whaley":"whale beach","whampoa":"huangpu",
  "whangakea":"pandora","wharekahika":"hicks bay",
  "wharekapu":"paxton pt","wharekauri":"chatham",
  "wharepapa":"arthur range","whatcom washington":"whatcom",
  "whenua hou":"codfish","where the west begins":"fort worth",
  "whiorau":"lowry bay","whiore":"south cape",
  "whitby ontario":"whitby","white fish":"whitefish",
  "white oak flats":"gatlinburg","white sands national monument":"white sands national park",
  "white sands np":"white sands national park","whiteaker":"eugene",
  "whitehorse yukon":"whitehorse","whitianga o kupa":"whitianga",
  "whitireia":"mount couper","whitsuntide vanuatu":"pentecost",
  "whk":"whakatane","why not minot":"minot",
  "whydah":"ouidah","wiang chan":"vientiane",
  "wiawso":"sefwi wiawso","wichispa oyade":"calgary",
  "wicker park":"chicago","widdin":"vidin",
  "widzin kwah":"smithers","wielkopolskie":"greater poland",
  "wien":"vienna","wieselburg":"mosonmagyarovar",
  "wiinibiigong":"winnipeg","wilampole":"vilijampole",
  "wilayah pulau krismas":"christmas island","wilcox":"willcox",
  "wildenschwert":"usti nad orlici","wilkes barre pa":"wilkes barre",
  "wilkomierz":"ukmerge","wilkowyszki":"vilkaviskis",
  "will rogers hometown":"claremore","willemstad curacao":"willemstad",
  "williamsburgh":"williamsburg","willmore":"long beach",
  "willow glen":"saint jose","willstown":"fort payne",
  "willy":"williamstown","wilmington delaware":"wilmington",
  "wilno":"vilnius","wilsons prom":"wilsons promontory",
  "wiltwyck":"kingston ny","wind cave np":"wind cave national park",
  "windau":"ventspils","windhuk":"windhoek",
  "windisch graz":"slovenj gradec","windsor ontario":"windsor",
  "windy":"chicago","wing falls":"glens falls",
  "wingfield springs":"sparks","winnebago illinois":"winnebago",
  "winnipeg manitoba":"winnipeg","winsto":"winston hills",
  "winter strawberry capital":"plant","wissanoming":"wissinoming",
  "wissotschan":"vysocany","wit rusland":"belarus",
  "witaskiwinihk":"wetaskiwin","witbank":"emalahleni",
  "witrivier":"white river","wju":"wonju",
  "wka":"wanaka","wkj":"wakkanai",
  "wladiwostok":"vladivostok","wladywostok":"vladivostok",
  "wlg":"wellington","wmb":"warrnambool",
  "wnp":"naga","wnr":"windorah",
  "wns":"nawabshah","woahoo":"oahu",
  "wojerce":"hoyerswerda","wol":"wollongong",
  "wolkenstein":"selva di val gardena","wollan":"velenje",
  "wollin":"wolin","wollumbin":"mount warning",
  "wolmar":"valmiera","wolokumpie":"valakampiai",
  "wolvegea":"wolvega","wolverine":"michigan",
  "wolz":"wiltz","wonchu":"wonju",
  "wonchusi":"wonju","wongchukhang":"wong chuk hang",
  "wongtaisin":"wong tai sin","wonjusi":"wonju",
  "wonmigu":"wonmi","wood ranch":"simi valley",
  "woodbridge":"irvine","wooditch":"margaret river",
  "wooditchup":"margaret river","wooditjup":"margaret river",
  "woodle":"kuria","woodward park":"fresno",
  "woody guthrie hometown":"okemah","woollongong":"wollongong",
  "woonsocket rhode":"woonsocket","woopi":"woolgoolga",
  "wooroonooran":"mount bellenden ker","woppa":"great keppel",
  "wormtown":"worcester","wornie":"varniai",
  "wostock":"vostok","wostok":"vostok",
  "wot":"wangan","wrangel":"wrangell",
  "wre":"whangarei","wrecsam":"wrexham",
  "wreschen":"wrzesnia","wrg":"wrangell",
  "wroc aw":"wroclaw","wsz":"westport",
  "wtb":"toowoomba","wtk":"noatak",
  "wtz":"whitianga","wu chi":"wuqi",
  "wu chiu":"wuqiu","wu feng":"wufeng",
  "wu ku":"wugu","wu lai":"wulai",
  "wu qi":"wuqi","wu qiu":"wuqiu",
  "wu south":"wuri","wu tai":"wutai",
  "wuchi":"wuqi","wuchieh":"wujie",
  "wuching":"wuqing","wuchiu":"wuqiu",
  "wuchow":"wuzhou","wuci":"wuqi",
  "wuciou":"wuqiu","wudersch":"budaors",
  "wufong":"wufeng","wuh":"wuhan",
  "wujda":"oujda","wujdah":"oujda",
  "wujih":"wuri","wukair":"al wukair",
  "wukaisha":"wu kai sha","wukalina":"mount william",
  "wukaluwikiwayna":"maria island","wuku":"wugu",
  "wulumuqi":"urumqi","wulung":"wulong",
  "wurih":"wuri","wurtzbourg":"wurzburg",
  "wusih":"wuxi","wva":"west virginia",
  "wwk":"wewak","wwr":"woodward",
  "wwy":"west wyalong","wya":"whyalla",
  "wyandotte kansas":"wyandotte","wys":"west yellowstone",
  "wytmarsum":"witmarsum","xabia":"javea",
  "xacmaz":"khachmaz","xaignabouli":"xayaboury",
  "xaixai":"xai xai","xalapa de enriquez":"xalapa",
  "xalapa veracruz":"xalapa","xallapan":"xalapa",
  "xamar":"mogadishu","xangai":"shanghai",
  "xanthe":"xanthi","xativa":"jativa",
  "xatlodehchee":"hay river","xauen":"chefchaouen",
  "xberg":"kreuzberg","xch":"christmas island",
  "xekong":"sekong","xela":"quetzaltenango",
  "xela guatemala":"quetzaltenango","xelaju":"quetzaltenango",
  "xi aodaliya":"western australia","xi gang":"xigang",
  "xi men ding":"ximending","xi tun":"xitun",
  "xi yu":"xiyu","xi zhi":"xizhi",
  "xia ying":"xiaying","xiang shan":"xiangshan",
  "xianggang":"hong kong","xiangkhouang":"xieng khouang",
  "xiao gang":"xiaogang","xiaoliuqiu":"liuqiu",
  "xigaze":"shigatse","xin bei":"new taipei",
  "xin dian":"xindian","xin hua":"xinhua",
  "xin nan weiershi":"new south wales","xin she":"xinshe",
  "xin wu":"xinwu","xin xing":"xinxing",
  "xin yi":"xinyi","xin ying":"xinying",
  "xin zhu":"hsinchu","xin zhuang":"xinzhuang",
  "xinbei":"new taipei","xini":"sydney",
  "xinjiapo":"singapore","xinjie":"new territories",
  "xinzhu":"hsinchu","xirdalan":"khirdalan",
  "xiva":"khiva","xixon":"gijon",
  "xiy":"xian","xizang":"tibet",
  "xizi":"khizi","xkwxwum":"qualicum beach",
  "xmn":"xiamen","xna":"fayetteville",
  "xorazm":"khorezm","xsp":"seletar",
  "xuddur":"hudur","xue jia":"xuejia",
  "xunaa":"hoonah","xweda":"ouidah",
  "y barri":"barry","y drenewydd":"newtown",
  "y fenni":"abergavenny","y fflint":"flint",
  "y gelli gandryll":"hay on wye","y trallwng":"welshpool",
  "yaakw daat":"yakutat","yaakwdaat":"yakutat",
  "yaanga":"los angeles","yaangna":"los angeles",
  "yabroud":"yabrud","yafa":"jaffa",
  "yafo":"jaffa","yagisiri":"yagishiri",
  "yahata":"yawata","yahata east":"yahatahigashi",
  "yahata west":"yahatanishi","yahatahigasi":"yahatahigashi",
  "yahatanisi":"yahatanishi","yakhchi abad":"yakhchiabad",
  "yakhshid":"yaqshid","yakkabog":"yakkabag",
  "yakkasaray":"yakkasaroy","yakova":"gjakova",
  "yakusima":"yakushima","yakutia":"sakha",
  "yala":"lalitpur","yalis":"alert bay",
  "yaloveny":"ialoveni","yalpanam":"jaffna",
  "yamaguti":"yamaguchi","yaman":"yemen",
  "yamanasi":"yamanashi","yamashiro":"kyoto",
  "yamasina":"yamashina","yamaturi":"yamatsuri",
  "yamchow":"qinzhou","yamhill oregon":"yamhill",
  "yampah":"glenwood springs","yamparaez bolivia":"yamparaez",
  "yamwakkanay":"wakkanai","yan chao":"yanchao",
  "yan cheng":"yancheng","yan shui":"yanshui",
  "yanaguana":"saint antonio","yanbolu":"yambol",
  "yanbu al bahr":"yanbu","yang mei":"yangmei",
  "yang ming shan":"yangmingshan","yangcheongu":"yangcheon",
  "yangchon":"yangcheon","yangchongu":"yangcheon",
  "yangchow":"yangzhou","yangchuan":"yangquan",
  "yanggugun":"yanggu","yangier":"yangiyer",
  "yangjusi":"yangju","yangpyeonggun":"yangpyeong",
  "yangpyong":"yangpyeong","yangpyonggun":"yangpyeong",
  "yangsansi":"yangsan","yangso":"yangseo",
  "yangsong":"yangseong","yangyanggun":"yangyang",
  "yannawa":"yan nawa","yannina":"ioannina",
  "yanshuei":"yanshui","yanya":"ioannina",
  "yanze":"janze","yaotu":"yaotsu",
  "yapanaya":"jaffna","yaquina":"newport",
  "yaroslavskaya":"yaroslavl","yarra south":"south yarra",
  "yarun":"bribie","yasio":"yashio",
  "yatimata":"yachimata","yatiyo":"yachiyo",
  "yatusiro":"yatsushiro","yaumatei":"yau ma tei",
  "yaunde":"yaounde","yavan":"yovon",
  "yavapai arizona":"yavapai","yavapai co":"yavapai",
  "yazhpanam":"jaffna","ybl":"campbell river",
  "ybr":"brandon","ycb":"cambridge bay",
  "ycd":"nanaimo","ycg":"castlegar",
  "yco":"kugluktuk","ydl":"dease lake",
  "ye liu":"yehliu","yecheongun":"yecheon",
  "yechon":"yecheon","yechongun":"yecheon",
  "yeda":"jeddah","yeddo":"tokyo",
  "yedo":"tokyo","yefren":"yafran",
  "yeg":"edmonton","yeh liu":"yehliu",
  "yehud":"yehud monosson","yekaterinodar":"krasnodar",
  "yekaterinoslav":"dnipro","yekibastuz":"ekibastuz",
  "yela":"rossel","yelabuga":"elabuga",
  "yelamu":"saint francisco","yeliou":"yehliu",
  "yeliu":"yehliu","yellowhammer":"alabama",
  "yellowknife nwt":"yellowknife","yellowstone np":"yellowstone national park",
  "yen chao":"yanchao","yen cheng":"yancheng",
  "yen shui":"yanshui","yenan":"yanan",
  "yenbai":"yen bai","yenchao":"yanchao",
  "yencheng":"yancheng","yenipazar":"novi pazar",
  "yenki":"yanji","yenping":"nanping",
  "yenpu":"yanpu","yenshou":"yanshou",
  "yenshui":"yanshui","yentai":"yantai",
  "yeojusi":"yeoju","yeoncheongun":"yeoncheon",
  "yeongamgun":"yeongam","yeongcheonsi":"yeongcheon",
  "yeongdeokgun":"yeongdeok","yeongdeungpogu":"yeongdeungpo",
  "yeongdogu":"yeongdo","yeongdonggun":"yeongdong",
  "yeonggwanggun":"yeonggwang","yeongilgun":"yeongil",
  "yeongjongdo":"yeongjong","yeongjusi":"yeongju",
  "yeongtonggu":"yeongtong","yeongwolgun":"yeongwol",
  "yeongyanggun":"yeongyang","yeonjegu":"yeonje",
  "yeonpyeongdo":"yeonpyeong","yeonsugu":"yeonsu",
  "yeosusi":"yeosu","yeouidong":"yeouido",
  "yerba buena":"saint francisco","yerba buena california":"saint francisco",
  "yergogu":"giurgiu","yermalner":"melville",
  "yermasoyia":"germasogeia","yeroskipou":"geroskipou",
  "yerushalayim":"jerusalem","yerwa":"maiduguri",
  "yerwada":"yerawada","yesangun":"yesan",
  "yessentuki":"essentuki","yeungkong":"yangjiang",
  "yev":"inuvik","yevlax":"yevlakh",
  "yezd":"yazd","yezo":"hokkaido",
  "yfc":"fredericton","yfs":"fort simpson",
  "ygj":"yonago","yhk":"gjoa haven",
  "yhz":"halifax","yialousa":"yenierenkoy",
  "yibuti":"djibouti","yidateni na":"cantwell",
  "yigu":"yigo","yili":"ili",
  "ying ge":"yingge","ying ko":"yingge",
  "yingina":"great lake","yingko":"yingge",
  "yingkow":"yingkou","yiruk":"wilsons promontory",
  "yka":"kamloops","ykm":"yakima",
  "ykn":"yankton","yks":"yakutsk",
  "yll":"lloydminster","ylw":"kelowna",
  "yma":"yuma","ymj":"moose jaw",
  "ymm":"fort mcmurray","ynp":"yellowstone national park",
  "yny":"yangyang","ynys mon":"anglesey",
  "yogya":"yogyakarta","yoiti":"yoichi",
  "yoj":"high level","yoju":"yeoju",
  "yojusi":"yeoju","yokaichi":"yokkaichi",
  "yokayo california":"ukiah california","yokjido":"yokji",
  "yokkaiti":"yokkaichi","yokosibahikari":"yokoshibahikari",
  "yoksam":"yeoksam","yokuhama":"yokohama",
  "yomchang":"yeomchang","yonchon":"yeoncheon",
  "yonchongun":"yeoncheon","yong an":"yongan",
  "yong he":"yonghe","yong kang":"yongkang",
  "yongam":"yeongam","yongamgun":"yeongam",
  "yongbuk":"yeongbuk","yongchon":"yeongcheon",
  "yongchonsi":"yeongcheon","yongdo":"yeongdo",
  "yongdogu":"yeongdo","yongdok":"yeongdeok",
  "yongdokgun":"yeongdeok","yongdong":"yeongdong",
  "yongdonggun":"yeongdong","yongdungpo":"yeongdeungpo",
  "yongdungpogu":"yeongdeungpo","yonggwang":"yeonggwang",
  "yonggwanggun":"yeonggwang","yongil":"yeongil",
  "yonginsi":"yongin","yongjong":"yeongjong",
  "yongjongdo":"yeongjong","yongju":"yeongju",
  "yongjung":"yeongjung","yongjusi":"yeongju",
  "yongmui":"yangmei","yongsangu":"yongsan",
  "yongtong":"yeongtong","yongtonggu":"yeongtong",
  "yongwol":"yeongwol","yongwolgun":"yeongwol",
  "yongyang":"yeongyang","yonje":"yeonje",
  "yonjegu":"yeonje","yonnam":"yeonnam",
  "yonpyong":"yeonpyeong","yonpyongdo":"yeonpyeong",
  "yonsan":"yeonsan","yonsu":"yeonsu",
  "yonsugu":"yeonsu","yooichi":"yoichi",
  "yopal colombia":"yopal","yorks":"yorkshire",
  "yosii":"yoshii","yosika":"yoshika",
  "yosikawa":"yoshikawa","yosimi":"yoshimi",
  "yosino":"yoshino","yosinogari":"yoshinogari",
  "yosinogawa":"yoshinogawa","yositomi":"yoshitomi",
  "yosu":"yeosu","yosusi":"yeosu",
  "yotukaido":"yotsukaido","youichi":"yoichi",
  "youido":"yeouido","youngdeungpo":"yeongdeungpo",
  "yow":"ottawa","ypa":"prince albert",
  "ype":"peace river","ypr":"prince rupert",
  "ypw":"powell river","yqd":"the pas",
  "yqf":"red deer","yql":"lethbridge",
  "yqm":"moncton","yqq":"comox",
  "yqr":"regina","yqu":"grande prairie",
  "yqz":"quesnel","yr eglwys newydd":"whitchurch",
  "yr wyddgrug":"mold","yrt":"rankin inlet",
  "ysabel":"saint isabel","ysyk kol":"issyk kul",
  "yth":"thompson","yu ching":"yujing",
  "yu jing":"yujing","yu king wan":"discovery bay",
  "yu li":"yuli","yu shan":"yushan",
  "yuan li":"yuanli","yuan lin":"yuanlin",
  "yuan shan":"yuanshan","yuanchang":"yuanzhang",
  "yuanjhang":"yuanzhang","yubaville california":"marysville california",
  "yubetu":"yubetsu","yuchih":"yuchi",
  "yuching":"yujing","yue tan":"sun moon lake",
  "yuehlu":"yuelu","yuehyang":"yueyang",
  "yuenlong":"yuen long","yuhsi":"yuxi",
  "yuhu":"yufu","yuklam":"yulin",
  "yukuhasi":"yukuhashi","yul":"montreal",
  "yum":"yuma","yun lim":"yunlin",
  "yun lin":"yunlin","yunbenun":"magnetic",
  "yung an":"yongan","yung ho":"yonghe",
  "yung kang":"yongkang","yungan":"yongan",
  "yungching":"yongjing","yungchow":"yongzhou",
  "yungho":"yonghe","yungkang":"yongkang",
  "yungshuewan":"yung shue wan","yunlim":"yunlin",
  "yunnanfu":"kunming","yunusabad":"yunusobod",
  "yunyen":"yunyan","yupei":"yubei",
  "yurakuchou":"yurakucho","yuri honzyou":"yuri honjo",
  "yurihonzyo":"yurihonjo","yurmala":"jurmala",
  "yurong":"mrs macquaries pt","yusef abad":"yousef abad",
  "yuseonggu":"yuseong","yusong":"yuseong",
  "yusonggu":"yuseong","yuubari":"yubari",
  "yuugawara":"yugawara","yuutuilthat":"ucluelet",
  "yuzhnaya avstraliya":"south australia","yuzhnosakhalinsk":"yuzhno sakhalinsk",
  "yvq":"norman wells","yvr":"vancouver",
  "ywg":"winnipeg","ywl":"williams lake",
  "yxc":"cranbrook","yxe":"saskatoon",
  "yxh":"medicine hat","yxj":"fort saint john",
  "yxs":"prince george","yxt":"terrace",
  "yxx":"abbotsford","yxy":"whitehorse",
  "yyc":"calgary","yyd":"smithers",
  "yye":"fort nelson","yyj":"victoria",
  "yyt":"saint johns","yyz":"toronto",
  "yzf":"yellowknife","yzp":"sandspit",
  "yzt":"pt hardy","yzz":"trail",
  "zabaykalskiy":"zabaykalsky","zabeln":"sabile",
  "zabelsdorf":"niebuszewo","zabern":"saverne",
  "zac":"zacatecas","zacatecas mexico":"zacatecas",
  "zachodniopomorskie":"west pomeranian","zaci":"valladolid",
  "zacinto":"zakynthos","zaculeu":"huehuetenango",
  "zadarska":"zadar","zagabria":"zagreb",
  "zagorsk":"sergiyev posad","zagrab":"zagreb",
  "zagrebacka":"zagreb","zagrebe":"zagreb",
  "zahidan":"zahedan","zahleh":"zahle",
  "zahreb":"zagreb","zakarpatska":"zakarpattia",
  "zalengei":"zalingei","zalinjay":"zalingei",
  "zaly":"nzerekore","zam":"zamora",
  "zambie":"zambia","zangoza":"sanguesa",
  "zante":"zakynthos","zaociao":"zaoqiao",
  "zapadnaya avstraliya":"western australia","zapadni australie":"western australia",
  "zapala neuquen":"zapala","zapopan jalisco":"zapopan",
  "zaporizka":"zaporizhzhia","zaporozhye":"zaporizhzhia",
  "zapotlan el grande":"ciudad guzman","zara":"zadar",
  "zaragoza":"saragossa","zarautz":"zarauz",
  "zarzecze":"uzupis","zasavska":"central sava",
  "zayla":"zeila","zazzau":"zaria",
  "zcl":"zacatecas","zebu":"cebu",
  "zeebruges":"zeebrugge","zeeland":"zealand",
  "zeelandia":"anping","zenadth kes":"torres strait",
  "zengan":"zanjan","zenrahokudo":"jeollabuk",
  "zenranando":"jeollanam","zenta":"senta",
  "zentuzi":"zentsuji","zestoa":"cestona",
  "zhambyl":"jambyl","zhana uzen":"zhanaozen",
  "zhang hua":"changhua","zhanghua":"changhua",
  "zhdanov":"mariupol","zheleznica":"zheleznitsa",
  "zhetisu":"jetisu","zhetysai":"zhetysay",
  "zhikatse":"shigatse","zhitomir":"zhytomyr",
  "zhodzina":"zhodino","zhong he":"zhonghe",
  "zhong li":"zhongli","zhong shan":"zhongshan",
  "zhong xi":"zhongxi","zhong zheng":"zhongzheng",
  "zhongdian":"shangri la","zhulyany":"zhuliany",
  "zhuosi":"zhuoxi","zhytomyrska":"zhytomyr",
  "zi guan":"ziguan","ziemia lubuska":"lubusz",
  "zifta":"zefta","zih":"zihuatanejo",
  "zihguan":"ziguan","zihuatanejo guerrero":"zihuatanejo",
  "zilah":"zalau","zilinsky":"zilina",
  "zillenmarkt":"zalau","zimbabue":"zimbabwe",
  "zimpel":"sepolno","zinnik":"soignies",
  "zinsekikogen":"jinsekikogen","zion np":"zion national park",
  "zips":"spis","zipser neudorf":"spisska nova ves",
  "ziqua":"zaghouan","zistovi":"svishtov",
  "zitawa":"zittau","ziyugaoka":"jiyugaoka",
  "zizkow":"zizkov","zizur nagusia":"zizur mayor",
  "zlinsky":"zlin","zlitan":"zliten",
  "zlitin":"zliten","zlo":"manzanillo",
  "zmt":"masset","znaim":"znojmo",
  "zne":"newman","zolyom":"zvolen",
  "zombor":"sombor","zona metropolitana de guadalajara":"guadalajara",
  "zootown montana":"missoula montana","zoppot":"sopot",
  "zoug":"zug","zqn":"queenstown",
  "zse":"saint pierre","zsolna":"zilina",
  "zuerich":"zurich","zufar":"dhofar",
  "zuid holland":"south holland","zulfi":"az zulfi",
  "zullichau":"sulechow","zumaia":"zumaya",
  "zumpango de ocampo":"zumpango","zunmod":"zuunmod",
  "zuo ying":"zuoying","zuo zhen":"zuozhen",
  "zuojhen":"zuozhen","zurigo":"zurich",
  "zurique":"zurich","zusi":"zushi",
  "zuwila":"zuwaylah","zuwwarah":"zuwara",
  "zwara":"zuwara","zweden":"sweden",
  "zwierzyniec vilnius":"zverynas","zwikaw":"zwickau",
  "zwitserland":"switzerland","zwittau":"svitavy",
  "zydeco capital of the world":"opelousas","zyoetu":"joetsu",
  "zyonan":"jonan","zyoto":"joto",
  "zyousyuu":"gunma","zyouyou":"joyo",
  "zypern":"cyprus","zyrmuny":"zirmunai",
  /* 2026-12-27 補足地名表示：亞洲羅馬拼音／舊拼、歐洲 & 形式與郡縮寫及威爾斯／蓋爾／愛爾蘭名、美洲／非洲／南亞舊名與行政顯示形（無重複、無鏈） */
  "siaoliuciou":"liuqiu","sanchung":"sancheong",
  "arishan":"alishan","jhuosi":"zhuoxi","jhuolan":"zhuolan",
  "jhangjhih":"changzhi","hachiodi":"hachioji","himedi":"himeji",
  "fudisawa":"fujisawa","numadu":"numazu","simidu":"shimizu",
  "iiduka":"iizuka","tyuo":"chuo","lewchew":"okinawa",
  "fujisan":"mount fuji","harazyuku":"harajuku","kichijouji":"kichijoji",
  "siki":"shiki","chungchong":"chungcheong",
  "cholla":"jeolla","kyongsang":"gyeongsang","munkyong":"mungyeong",
  "tokto":"dokdo","milyang":"miryang","hamheung":"hamhung",
  "cheongjin":"chongjin","shinuiju":"sinuiju","gaeseong":"kaesong",
  "ganggye":"kanggye","raseon":"nason","najin":"nason",
  "neimenggu":"inner mongolia","teochew":"chaozhou","meichow":"meizhou",
  "paotow":"baotou","chuhoi":"zhuhai","tsamkong":"zhanjiang",
  "nantung":"nantong","huaiyin":"huaian","chiahsing":"jiaxing",
  "pangpu":"bengbu","tunxi":"huangshan","hsuancheng":"xuancheng",
  "chihchow":"chizhou","changchiakou":"zhangjiakou","shuochow":"shuozhou",
  "silingol":"xilingol","penhsih":"benxi","tantung":"dandong",
  "ssuping":"siping","paishan":"baishan","yenpien":"yanbian",
  "yenchi":"yanji","chiamussu":"jiamusi","chihsi":"jixi",
  "moutanchiang":"mudanjiang","ichun":"yichun","chitaiho":"qitaihe",
  "tahinganling":"daxinganling","pingtingshan":"pingdingshan","luoho":"luohe",
  "sanmenhsia":"sanmenxia","shangchiu":"shangqiu","chiyuan":"jiyuan",
  "huangshih":"huangshi","hsiaokan":"xiaogan","hsienning":"xianning",
  "chingmen":"jingmen","iyang":"yiyang","hsianghsi":"xiangxi",
  "pinghsiang":"pingxiang","chiuchiang":"jiujiang","chuanchow":"quanzhou",
  "chinhwa":"jinhua","chiangmen":"jiangmen","chaoching":"zhaoqing",
  "yangchiang":"yangjiang","chingyuan":"qingyuan","kueikang":"guigang",
  "paiseh":"baise","hochow":"hezhou","hochih":"hechi",
  "chungtso":"chongzuo","tanzhou":"danzhou","teyang":"deyang",
  "kuangyuan":"guangyuan","ipin":"yibin","pachung":"bazhong",
  "pichieh":"bijie","lintsang":"lincang","chuhsiung":"chuxiong",
  "hsishuangpanna":"xishuangbanna","nuchiang":"nujiang","tiching":"diqing",
  "jihkaze":"shigatse","nagchu":"nagqu","tungchuan":"tongchuan",
  "shanglo":"shangluo","chinchang":"jinchang","paiyin":"baiyin",
  "chingyang":"qingyang","tinghsih":"dingxi","lungnan":"longnan",
  "linhsia":"linxia","kannan":"gannan","haidung":"haidong",
  "shihchuishan":"shizuishan","wuchung":"wuzhong","chungwei":"zhongwei",
  "yautsimmong":"yau tsim mong","saikung":"sai kung","kwaitsing":"kwai tsing",
  "tokwawan":"to kwa wan","kaitak":"kai tak","bukitbatok":"bukit batok",
  "bukittimah":"bukit timah","marineparade":"marine parade","blakang mati":"sentosa",
  "saranggong":"serangoon","kuala trengganu":"kuala terengganu","negri sembilan":"negeri sembilan",
  "johore":"johor","north borneo":"sabah","petalingjaya":"petaling jaya",
  "subangjaya":"subang jaya","bukitmertajam":"bukit mertajam","sungaipetani":"sungai petani",
  "bukit fraser":"frasers hill","kroh":"pengkalan hulu","tjiandjoer":"cianjur",
  "djapara":"jepara","grissee":"gresik","sidoardjo":"sidoarjo",
  "samarang":"semarang","acheh":"aceh","bantam":"banten",
  "banca":"bangka","madoera":"madura","boeroe":"buru",
  "yloilo":"iloilo","bigan":"vigan","tolong":"bayawan",
  "compostela valley":"davao de oro","mindoro occidental":"occidental mindoro","mindoro oriental":"oriental mindoro",
  "samutsongkhram":"samut songkhram","nakhonratchasima":"nakhon ratchasima","petchabun":"phetchabun",
  "prachuapkhirikhan":"prachuap khiri khan","kamphaengphet":"kamphaeng phet","nakhonsawan":"nakhon sawan",
  "uthaithani":"uthai thani","chainat":"chai nat","nakhonnayok":"nakhon nayok",
  "prachinburi":"prachin buri","sakaeo":"sa kaeo","nongkhai":"nong khai",
  "buengkan":"bueng kan","nongbualamphu":"nong bua lamphu","sakonnakhon":"sakon nakhon",
  "nakhonphanom":"nakhon phanom","roiet":"roi et","amnatcharoen":"amnat charoen",
  "koh yao yai":"ko yao yai","koh yao noi":"ko yao noi","koh kood":"ko kut",
  "koh si chang":"ko sichang","chaam":"cha am",
  "bangsaen":"bang saen","sri racha":"si racha","siracha":"si racha",
  "cherng talay":"choeng thale","tonsai":"ton sai","wieng haeng":"wiang haeng",
  "banmethuot":"buon ma thuot","buonmathuot":"buon ma thuot","ninhbinh":"ninh binh",
  "quangninh":"quang ninh","vinhphuc":"vinh phuc","backan":"north kan",
  "tuyenquang":"tuyen quang","thaibinh":"thai binh","quangbinh":"quang binh",
  "quangtri":"quang tri","thuathienhue":"thua thien hue","quangngai":"quang ngai",
  "khanhhoa":"khanh hoa","ninhthuan":"ninh thuan","binhthuan":"binh thuan",
  "binhphuoc":"binh phuoc","binhduong":"binh street","tiengiang":"tien giang",
  "vinhlong":"vinh long","dongthap":"dong thap","kiengiang":"kien giang",
  "haugiang":"hau giang","catba":"cat ba","halong bay":"ha long bay",
  "giadinh":"gia dinh","gove":"nhulunbuy","turanganui":"gisborne",
  "suvarov":"suwarrow","gardner":"nikumaroro","caroline":"millennium",
  "pleasant":"nauru","taongi":"bokak","dublon":"tonoas",
  "ngeremlengui":"ngaremlengui","savage":"niue","loochoo":"ryukyu",
  "fenchihu":"fenqihu","fencihu":"fenqihu","musha":"wushe",
  "keroh":"pengkalan hulu","darlac":"dak lak","chumatien":"zhumadian",
  "chinchung":"jinzhong","hoyuan":"heyuan","tzuyang":"ziyang",
  "tsuni":"zunyi","chiehyang":"jieyang","chanchiang":"zhanjiang",
  "chiuchow":"chaozhou","tsingyun":"qingyuan","toisan":"taishan",
  "hoisan":"taishan","fort bayard":"zhanjiang","hoikow":"haikou",
  "kiungchow":"haikou","zayton":"quanzhou","lungchow":"longzhou",
  "sidzuoka":"shizuoka","simoda":"shimoda","misima":"mishima",
  "fuzieda":"fujieda","fuzinomiya":"fujinomiya","gotenba":"gotemba",
  "kisaradu":"kisarazu","kimizu":"kimitsu","higashimatuyama":"higashimatsuyama",
  "hujimi":"fujimi","hujimino":"fujimino","mooka":"moka",
  "simoduma":"shimotsuma","zyoso":"joso","hitatiota":"hitachiota",
  "tukubamirai":"tsukubamirai","higashimatushima":"higashimatsushima","nonoiti":"nonoichi",
  "fuehuki":"fuefuki","sinshiro":"shinshiro","settu":"settsu",
  "tanbasasayama":"tambasasayama","minamiawazi":"minamiawaji","kasiba":"kashiba",
  "singu":"shingu","setouti":"setouchi","higasihiroshima":"higashihiroshima",
  "hatukaichi":"hatsukaichi","hohu":"hofu","sanyoonoda":"sanyo onoda",
  "zentuji":"zentsuji","tikushino":"chikushino","kikuiti":"kikuchi",
  "miyakonozio":"miyakonojyo","northants":"northamptonshire","wilts":"wiltshire",
  "berks":"berkshire","oxon":"oxfordshire","cambs":"cambridgeshire",
  "staffs":"staffordshire","warks":"warwickshire","worcs":"worcestershire",
  "glos":"gloucestershire","leics":"leicestershire","middx":"middlesex",
  "east yorks":"east yorkshire","west yorks":"west yorkshire","north yorks":"north yorkshire",
  "south yorks":"south yorkshire","gtr manchester":"greater manchester","gtr london":"greater london",
  "west mids":"west midlands","tyne wear":"tyne and wear","argyll bute":"argyll and bute",
  "dumfries galloway":"dumfries and galloway","perth kinross":"perth and kinross","east cheshire":"cheshire east",
  "east dunbarton":"east dunbartonshire","west dunbarton":"west dunbartonshire","north lanark":"north lanarkshire",
  "south lanark":"south lanarkshire","north ayr":"north ayrshire","south ayr":"south ayrshire",
  "east ayr":"east ayrshire","east renfrew":"east renfrewshire","northumb":"northumberland",
  "dorsetshire":"dorset","devonshire":"devon","somersetshire":"somerset",
  "cornwallshire":"cornwall","sir ddinbych":"denbighshire","sir fynwy":"monmouthshire",
  "sir fon":"anglesey","bridge morgannwg":"vale of glamorgan","castell nedd pt talbot":"neath pt talbot",
  "tor faen":"torfaen","trallwng":"welshpool","lerpwl":"liverpool",
  "morgannwg ganol":"mid glamorgan","de morgannwg":"south glamorgan","gorllewin morgannwg":"west glamorgan",
  "dun de":"dundee","pt righ":"portree","drochaid a chota":"coatbridge",
  "an ard ruigh":"airdrie","cair chaladain":"kirkcaldy","liurabhaig":"lerwick",
  "caol loch aillse":"kyle of lochalsh","an aghaidh mhor":"aviemore","dun breatann":"dumbarton",
  "comhairle nan eilean siar":"western isles","na h eileanan siar":"western isles","moireibh":"moray",
  "earra ghaidheal agus bod":"argyll and bute","hamaltan":"hamilton","ceann a ghiuthsaich":"kingussie",
  "an dun":"down","tir eoghain":"tyrone","an muileann gcearr":"mullingar",
  "ath luain":"athlone","ceanannas":"kells","cluain dolcain":"clondalkin",
  "baile nua na mainistreach":"newtownabbey","an caislean riabhach":"castlereagh","machaire fiolta":"magherafelt",
  "cill chaoil":"kilkeel","pt an pheire":"portaferry","domhnach daoi":"donaghadee",
  "an comar":"comber","maigh rath":"moira","baile raghnaill":"randalstown",
  "bealach clair":"ballyclare","gleann ghormlaithe":"glengormley","dun donaill":"dundonald",
  "ceathru aodha dhuibh":"carryduff","tamhnaigh saint":"saintfield","baile na hinse":"ballynahinch",
  "an chrois ghearr":"crossgar","cuige uladh":"ulster","cuige laighean":"leinster",
  "cuige mumhan":"munster","cuige chonnacht":"connacht","frankfurt am main":"frankfurt",
  "mulheim an der ruhr":"mulheim","ludwigs hafen am rhein":"ludwigs hafen","esslingen am neckar":"esslingen",
  "kempten allgau":"kempten","haute normandie":"upper normandy","basse normandie":"lower normandy",
  "lyons":"lyon","lambal":"lamb avenue","kastell paol":"saint pol de leon",
  "nica":"nice","ziburu":"ciboure","mompelgard":"montbeliard",
  "bisanz":"besancon","dunkirchen":"dunkirk","robaais":"roubaix",
  "toerkonje":"tourcoing","valencijn":"valenciennes","kamerijk":"cambrai",
  "atrecht":"arras","dowaai":"douai","saint omaars":"saint omer",
  "grevelingen":"gravelines","saint winoksbergen":"bergues","hazebroek":"hazebrouck",
  "broekburg":"bourbourg","saint fiurenzu":"saint florent","prupia":"propriano",
  "comunidad de madrid":"community of madrid","gernika":"gernika lumo","guernica":"gernika lumo",
  "oion":"oyon","bera":"vera de bidasoa","tatari":"sassari",
  "salighera":"alghero","cartanissetta":"caltanissetta","castruggiuvanni":"enna",
  "muorica":"modica","inowrazlaw":"inowroclaw","gdunsk":"gdansk",
  "gdynio":"gdynia","wejrowo":"wejherowo","kartuze":"kartuzy",
  "koscerzna":"koscierzyna","laborg":"lebork","slepsk":"slupsk",
  "chonice":"chojnice","kwidzen":"kwidzyn","dixmude":"diksmuide",
  "la panne":"de panne","coxyde":"koksijde","veianen":"vianden",
  "glion":"ilanz","puntraschigna":"pontresina","engiadina":"engadine",
  "region hovedstaden":"capital region of denmark","region midtjylland":"central denmark","sodermanlands":"sodermanland",
  "ostergotlands":"ostergotland","west gotalands":"west gotaland","wasa":"vaasa",
  "nykarleby":"uusikaarlepyy","south savo":"south savonia","north savo":"north savonia",
  "keski pohjanmaa":"central ostrobothnia","johkamohkki":"jokkmokk","vahtjer":"gallivare",
  "jiellevarri":"gallivare","dearna":"tarnaby","lusspie":"storuman",
  "suorssa":"sorsele","ubmeje":"umea","julevu":"lulea",
  "gihttel":"kittila","harsttak":"harstad","ahkanjarga":"narvik",
  "badaddjo":"bodo","snoasa":"snasa","aarborte":"hattfjelldal",
  "porsa":"porsanger","gaivuotna":"kafjord","more romsdal":"more og romsdal",
  "aust agder":"east agder","sor trondelag":"south trondelag","sogn og fjordane":"sogn and fjordane",
  "iglo":"spisska nova ves","toketerebes":"trebisov","fehertemplom":"bela crkva",
  "maramarossziget":"sighetu marmatiei","karansebes":"caransebes","temeswar":"timisoara",
  "tirane":"tirana","russe":"ruse","rowno":"rivne",
  "charkow":"kharkiv","dnjepropetrowsk":"dnipro","saporoschje":"zaporizhzhia",
  "nikolajew":"mykolaiv","cherson":"kherson","poltawa":"poltava",
  "tscherkassy":"cherkasy","winniza":"vinnytsia","schytomyr":"zhytomyr",
  "makeyevka":"makiivka","witebsk":"vitebsk","kalinkavichy":"kalinkovichi",
  "horki":"gorki","vyaleyka":"vileyka","shchuchyn":"shchuchin",
  "wilna":"vilnius","narwa":"narva","mohn":"muhu",
  "ormso":"vormsi","runo":"ruhnu","ponewesch":"panevezys",
  "moscheiken":"mazeikiai","keidany":"kedainiai","telschen":"telsiai",
  "wilkomir":"ukmerge","plungen":"plunge","krottingen":"kretinga",
  "druskeniki":"druskinin kai","rakischki":"rokiskis","birsen":"birzai",
  "wilkowischken":"vilkaviskis","rossieny":"raseiniai","polangen":"palanga",
  "schaken":"sakiai","janischki":"joniskis","kelmen":"kelme",
  "koschedary":"kaisiadorys","kupischki":"kupiskis","schoden":"skuodas",
  "malaty":"moletai","nicomedia":"kocaeli","an nasira":"nazareth",
  "al jubail":"jubail","al kharj":"kharj","al mahwit":"mahwit",
  "al amerat":"amerat","al musannah":"musannah","as suwaiq":"suwaiq",
  "al buraimi":"buraimi","dubay":"dubai","dubayy":"dubai","al manama":"manama",
  "madinat hamad":"hamad","ayaguz":"ayagoz","brighton hove":"brighton and hove",
  "bath north east somerset":"bath and north east somerset","bournemouth christchurch poole":"bournemouth christchurch and poole","redcar cleveland":"redcar and cleveland",
  "windsor maidenhead":"windsor and maidenhead","hammersmith fulham":"hammersmith and fulham","kensington chelsea":"kensington and chelsea",
  "barking dagenham":"barking and dagenham","northld":"northumberland","co durham":"county durham",
  "northeast lincolnshire":"north east lincolnshire","contae aontroma":"antrim","contae ard mhacha":"armagh",
  "contae cheatharlach":"carlow","contae an chabhain":"cavan","contae chorcai":"cork",
  "contae dhoire":"derry","contae dhun na ngall":"donegal","contae an duin":"down",
  "contae fhear manach":"fermanagh","contae na gaillimhe":"galway","contae chiarrai":"kerry",
  "contae chill dara":"kildare","contae chill chainnigh":"kilkenny","contae laoise":"laois",
  "contae liatroma":"leitrim","contae luimnigh":"limerick","contae an longfoirt":"longford",
  "contae lu":"louth","contae mhaigh eo":"mayo","contae na mi":"meath",
  "contae mhuineachain":"monaghan","contae uibh fhaili":"offaly","contae ros comain":"roscommon",
  "contae shligigh":"sligo","contae thiobraid arann":"tipperary","contae thir eoghain":"tyrone",
  "contae phort lairge":"waterford","contae na hiarmhi":"westmeath","contae loch garman":"wexford",
  "contae chill mhantain":"wicklow","contae bhaile atha cliath":"dublin","obar bhrothaig":"arbroath",
  "baile adainn":"haddington","siorrachd lannraig":"lanarkshire","siorrachd obar dheathain":"aberdeenshire",
  "siorrachd chataibh":"sutherland","ros is cromba":"ross and cromarty","siorrachd earra ghaidheal":"argyllshire",
  "na hearadh":"harris","an t eilean sgitheanach":"skye","uibhist a tuath":"north uist",
  "uibhist a deas":"south uist","beinn na faoghla":"benbecula","leodhas":"lewis",
  "an t eilean muileach":"mull","colbhasa":"colonsay",
  "colla":"coll","eige":"eigg","canaigh":"canna",
  "eilean south muc":"muck","arrainn":"arran","a chorn":"cornwall",
  "ynys manaw":"isle of man","cernyw":"cornwall","sir gaer":"cheshire",
  "sir amwythig":"shropshire","sir henffordd":"herefordshire","sir gaerloyw":"gloucestershire",
  "gwlad yr haf":"somerset","dyfnaint":"devon","sir rydychen":"oxfordshire",
  "sir gaergrawnt":"cambridgeshire","region de murcia":"of murcia","region de bruxelles capitale":"brussels capital",
  "brussels hoofdstedelijk gewest":"brussels capital","vlaams gewest":"flemish","waals gewest":"walloon",
  "region wallonne":"walloon","region flamande":"flemish","flandre":"flanders",
  "lovisa":"loviisa","tusby":"tuusula","hyvinge":"hyvinkaa",
  "fredrikshamn":"hamina","south t michel":"mikkeli","brahestad":"raahe",
  "deartna":"tarnaby","garasavvon":"karesuando","lattevarri":"lannavaara",
  "arviesjavvrie":"arvidsjaur","sjadtavaellie":"sundsvall","orrestaare":"ornskoldsvik",
  "herjedaelie":"harjedalen","stuehkie":"stockholm","salamina":"salamis",
  "marathonas":"marathon","misisipi":"mississippi","pensilvania":"pennsylvania",
  "caroline du north":"north carolina","caroline du south":"south carolina","virginie occidentale":"west virginia",
  "floride":"florida","carolina do north":"north carolina","carolina do south":"south carolina",
  "dakota do north":"north dakota","dakota do south":"south dakota","virginia ocidental":"west virginia",
  "novo mexico":"new mexico","nova jersey":"new jersey","nova inglaterra":"new england",
  "westvirginia":"west virginia","commonwealth of virginia":"virginia","commonwealth of massachusetts":"massachusetts",
  "commonwealth of kentucky":"kentucky","commonwealth of pennsylvania":"pennsylvania","ilha de rodes":"rhode",
  "estado de rhode":"rhode","state of rhode":"rhode","state of new york":"new york",
  "nova york":"new york","el pueblo de nuestra senora la reina de los angeles de porciuncula":"los angeles","el pueblo de los angeles":"los angeles",
  "saint antone":"saint antonio","west palm":"west palm beach","and borough of juneau":"juneau",
  "municipality of anchorage":"anchorage","and borough of sitka":"sitka","and borough of wrangell":"wrangell",
  "and borough of yakutat":"yakutat","wade hampton":"kusilvak","and county of saint francisco":"saint francisco",
  "and county of denver":"denver","and county of honolulu":"honolulu","and county of broomfield":"broomfield",
  "city of indianapolis":"indianapolis","government of nashville":"nashville","louisville jefferson":"louisville",
  "lexington fayette":"lexington","augusta richmond":"augusta","columbus muscogee":"columbus",
  "athens clarke":"athens","macon bibb":"macon","butte silver bow":"butte",
  "anaconda deer lodge":"anaconda","ormsby":"carson","borough of manhattan":"manhattan",
  "borough of staten":"staten","boriquen":"puerto rico","ciudad de saint juan":"saint juan",
  "saint john virgin":"saint john","samoa americana":"american samoa","willingtown":"wilmington",
  "fort duquesne":"pittsburgh","whites fort":"knoxville","rosss landing":"chattanooga",
  "east alabama":"montgomery","lefleurs bluff":"jackson","fort boise":"boise",
  "great salt lake":"salt lake","crow creek crossing":"cheyenne","sutters fort":"sacramento",
  "harrisburg alaska":"juneau","anvil":"nome",
  "guadalupe victoria texas":"victoria","fort miro":"monroe","charleston louisiana":"lake charles",
  "thibodeauxville":"thibodaux","territoire du yukon":"yukon","yukon territory":"yukon",
  "ville de montreal":"montreal","ville de laval":"laval",
  "ville de gatineau":"gatineau","saint john newfoundland":"saint johns","fredericton nouveau brunswick":"fredericton",
  "moncton nouveau brunswick":"moncton","halifax nouvelle ecosse":"halifax","charlottetown ile du prince edouard":"charlottetown",
  "pt churchill":"churchill","victoria colombie britannique":"victoria","richmond colombie britannique":"richmond",
  "surrey colombie britannique":"surrey","vancouver colombie britannique":"vancouver","greater sudbury":"sudbury",
  "pt arthur ontario":"thunder bay","cornwall ontario":"cornwall","stratford ontario":"stratford",
  "woodstock ontario":"woodstock","hull quebec":"gatineau","aylmer quebec":"gatineau",
  "salaberry de valleyfield":"valleyfield","alma quebec":"alma","saint georges quebec":"saint georges",
  "kirkland quebec":"kirkland","berlin ontario":"kitchener","muddy york":"toronto",
  "fort frontenac":"kingston","sandwich ontario":"windsor","red river settlement":"winnipeg",
  "pile of bones":"regina","granville vancouver":"vancouver","fort victoria british columbia":"victoria",
  "parrtown":"saint john","fredericstown":"fredericton","le coude":"moncton",
  "pt la joye":"charlottetown","wrightstown":"gatineau","ville de sherbrooke":"sherbrooke",
  "ville de saguenay":"saguenay","ville de levis":"levis","ville de trois rivieres":"trois rivieres",
  "edo de mexico":"state of mexico","edomex":"state of mexico","federal mexico":"mexico",
  "baja california north":"baja california","veracruz de ignacio de la llave":"veracruz","leon de los aldama":"leon",
  "acapulco de juarez":"acapulco","cordoba veracruz":"cordoba","victoria de durango":"durango",
  "obregon sonora":"ciudad obregon","nogales sonora":"nogales","ciudad de puebla":"puebla",
  "ciudad de oaxaca":"oaxaca","ciudad de veracruz":"veracruz","ciudad de merida":"merida",
  "ciudad de guadalajara":"guadalajara","ciudad de monterrey":"monterrey","ciudad de cancun":"cancun",
  "estado de jalisco":"jalisco","estado de nuevo leon":"nuevo leon","estado de chihuahua":"chihuahua",
  "estado de veracruz":"veracruz","estado de quintana roo":"quintana roo","estado de baja california south":"baja california south",
  "british honduras":"belize","ciudad de la habana":"havana","habana":"havana",
  "santiago de cuba cuba":"santiago de cuba","pinar south rio cuba":"pinar south rio","saint pedro de macoris republica dominicana":"saint pedro de macoris",
  "la romana republica dominicana":"la romana","republique dhaiti":"haiti","spanish town jamaica":"spanish",
  "old harbour jamaica":"old harbour","dominique":"dominica","grenade":"grenada",
  "saint vincent et les grenadines":"saint vincent and the grenadines","saint christophe et nieves":"saint kitts and nevis","saint jean antigua":"saint johns",
  "antigua et barbuda":"antigua and barbuda","puerto espana":"pt of spain","vierges britanniques":"british virgin islands",
  "danish west indies":"u south virgin","islas virgenes de los estados unidos":"u south virgin","george town cayman":"george",
  "iles caimans":"cayman islands","hamilton bermuda":"hamilton","saint juan argentina":"saint juan",
  "saint luis argentina":"saint luis","la rioja argentina":"la rioja","saint fernando south valle de catamarca":"catamarca",
  "bariloche rio negro":"saint carlos de bariloche","saint rosa la pampa":"saint rosa","santiago chile":"santiago",
  "libertador general bernardo ohiggins":"ohiggins","region metropolitana":"santiago","region de los lagos":"los lagos",
  "region de los rios":"los rios","region de antofagasta":"antofagasta","region de magallanes":"magallanes",
  "magallanes y de la antartica chilena":"magallanes","saint jose de cucuta":"cucuta","cordoba colombia":"cordoba",
  "santiago de guayaquil":"guayaquil","saint domingo de los colorados":"saint domingo","trinidad bolivia":"trinidad",
  "nuestra senora saint maria de la asuncion":"asuncion","saint lorenzo paraguay":"saint lorenzo","concepcion paraguay":"concepcion",
  "saint felipe y santiago de montevideo":"montevideo","mercedes uruguay":"mercedes","minas uruguay":"minas",
  "saint jose de mayo":"saint jose","florida uruguay":"florida","trinidad uruguay":"trinidad",
  "colonia south sacramento uruguay":"colonia south sacramento","saint cristobal venezuela":"saint cristobal","guanabara":"rio de janeiro",
  "salvador bahia":"salvador","saint salvador da bahia":"salvador","saint maria de belem":"belem",
  "cidade da parahyba":"joao pessoa","federal brasil":"federal","territorio do acre":"acre",
  "territorio de rondonia":"rondonia","territorio do amapa":"amapa","territorio de roraima":"roraima",
  "provincia de buenos aires":"buenos aires","provincia de cordoba":"cordoba","provincia de saint fe":"saint fe",
  "provincia de saint juan":"saint juan","provincia de saint luis":"saint luis","provincia de la rioja":"la rioja",
  "provincia de saint cruz":"saint cruz","provincia de tierra south fuego":"tierra south fuego","departamento de la libertad":"la libertad",
  "departamento de saint martin":"saint martin","departamento de madre de dios":"madre de dios","south valle south cauca":"valle south cauca",
  "estado de saint paulo":"saint paulo","estado do rio de janeiro":"rio de janeiro","estado do para":"para",
  "estado do rio grande do south":"rio grande do south","swazilandia":"eswatini","souaziland":"eswatini",
  "saint thomas and prince":"saint tome and principe","guinee bissau":"guinea bissau","republica centroafricana":"central african",
  "republique du congo":"republic of the congo","congo democratique":"democratic republic of the congo","drive congo":"democratic republic of the congo",
  "abisinia":"ethiopia","french somaliland":"djibouti","cote francaise des somalis":"djibouti",
  "rhodesie du north":"zambia","south west africain":"namibia","deutsch sudwestafrika":"namibia",
  "suid afrika":"south africa","south afrika":"south africa","malagasy":"madagascar",
  "republique malgache":"madagascar","al djazair":"algeria","haute volta":"burkina faso",
  "alto volta":"burkina faso","chade":"chad","dahomey":"benin",
  "costa de oro":"ghana","albertville congo":"kalemie","salisbury rhodesia":"harare",
  "hartley rhodesia":"chegutu","saint antonio do zaire":"soyo","saint paulo da assuncao de loanda":"luanda",
  "le cap":"cape","queenstown south africa":"komani","east london south africa":"kugompo",
  "victoria cameroon":"limbe","bathurst gambia":"banjul","praia cabo verde":"praia",
  "baudouinville":"moba","banzyville":"mobaye mbongo","ponthierville":"ubundu",
  "leverville":"lusanga","kindu pt empain":"kindu","cabo avenue":"cape coast",
  "saint jorge da mina":"elmina","old calabar":"calabar","ngokro":"yamoussoukro",
  "rio fresco":"rufisque","saint isabel malabo":"malabo","saint carlos luba":"luba",
  "rosetta egypt":"rashid","victoria seychelles":"victoria","saint denis reunion":"saint denis",
  "wilaya dalger":"algiers","wilaya doran":"oran","wilaya de constantine":"constantine",
  "wilaya dannaba":"annaba","wilaya de bejaia":"bejaia","wilaya de tlemcen":"tlemcen",
  "wilaya de tizi ouzou":"tizi ouzou","gouvernorat de tunis":"tunis","gouvernorat de sfax":"sfax",
  "gouvernorat de sousse":"sousse","gouvernorat de kairouan":"kairouan","gouvernorat de bizerte":"bizerte",
  "waltair":"visakhapatnam","hubli dharwad":"hubballi dharwad","tinnevelly":"tirunelveli",
  "fyzabad":"ayodhya","mughalsarai":"pandit deen dayal upadhyaya nagar","deen dayal upadhyaya nagar":"pandit deen dayal upadhyaya nagar",
  "ahmednagar":"ahilyanagar","masulipatam":"machilipatnam","sahibzada ajit singh nagar":"mohali",
  "montgomery pakistan":"sahiwal","northern areas pakistan":"gilgit baltistan","amar kot":"umerkot",
  "mahanuvara":"kandy","patan nepal":"lalitpur","tanna":"thane",
  "gulshanabad":"nashik","chanda maharashtra":"chandrapur","bhagyanagar":"hyderabad",
  "indur":"nizamabad","palamuru":"mahbubnagar","conjeeveram":"kanchipuram",
  "kolachi":"karachi","takshashila":"taxila","hyderabad telangana":"hyderabad",
  "hyderabad sindh":"hyderabad","gujrat punjab":"gujrat","mirpur azad kashmir":"mirpur",
  "bharatpur nepal":"bharatpur","lalitpur nepal":"lalitpur","state of maharashtra":"maharashtra",
  "state of north":"north","state of madhya":"madhya","state of west bengal":"west bengal",
  "state of tamil nadu":"tamil nadu","state of andhra":"andhra","state of uttarakhand":"uttarakhand",
  "state of himachal":"himachal","state of arunachal":"arunachal","province of khyber pakhtunkhwa":"khyber pakhtunkhwa",
  "province of balochistan":"balochistan","dhaka bibhag":"dhaka","chattogram bibhag":"chattogram",
  "barishal bibhag":"barishal","sylhet bibhag":"sylhet","no 1 nepal":"koshi",
  "no 2 nepal":"madhesh","far western province nepal":"sudurpashchim","west cheshire":"cheshire west and chester",
  "isle of anglesey":"anglesey","y rhyl":"rhyl"
,
  /* 2026-12-27 第二輪補足：各地小城市舊名／當地名／行政區顯示形（無重複、無鏈） */
  "kankyo":"hamgyong","kokai":"hwanghae","kogen":"gangwon",
  "zenra":"jeolla","keisho":"gyeongsang","chusei":"chungcheong",
  "funabasi":"funabashi","fudioka":"fujioka","oomiya":"saitama",
  "oobu":"obu","oosaki":"osaki","ooshu":"oshu",
  "oomuta":"omuta","oomihachiman":"omihachiman","urawa":"saitama",
  "yono":"saitama","guisui":"hohhot","xinhailian":"lianyungang",
  "luda":"dalian","dukou":"panzhihua","dayong":"zhangjiajie",
  "jingsha":"jingzhou","puqi":"chibi","zhicheng":"yidu",
  "tongza":"wuzhishan","tiefa":"diaobingshan","beining":"beizhen",
  "xiangfan":"xiangyang","migeum":"namyangju","onyang":"asan",
  "donggwangyang":"gwangyang","songtan":"pyeongtaek","mizusawa":"oshu",
  "haramachi":"minamisoma","maebaru":"itoshima","fukue":"goto",
  "fukuma":"fukutsu","tsuyazaki":"fukutsu","jojima":"kurume",
  "mizuma":"kurume","tanushimaru":"kurume","senmaya":"ichinoseki",
  "murone":"ichinoseki","hanaizumi":"ichinoseki","sawauchi":"nishiwaga",
  "ishidoriya":"hanamaki","ohasama":"hanamaki","isawa":"oshu",
  "mikkabi":"hamamatsu","misakubo":"hamamatsu","ryuyo":"iwata",
  "osuka":"kakegawa","hamaoka":"omaezaki","kawane":"shimada",
  "oigawa":"yaizu","chureki":"zhongli","heichin":"pingzhen",
  "shinoku":"xinwu","daikei":"daxi","ryutan":"longtan",
  "chikuto":"zhudong","chikunan":"zhunan","tofun":"toufen",
  "rinko":"linkou","sankyo":"sanxia","shinten":"xindian",
  "sekitei":"shiding","heirin":"pinglin","shinsho":"xinzhuang",
  "shaden":"sha tin","nioigamine":"victoria peak","aobadani":"happy valley",
  "chek chue":"stanley","heung kong tsai":"aberdeen","junk bay":"tseung kwan o",
  "un long":"yuen long","tjepu":"cepu","bodjonegoro":"bojonegoro",
  "toeban":"tuban","djepara":"jepara","poerwodadi":"purwodadi",
  "tjiamis":"ciamis","koeningan":"kuningan","soemedang":"sumedang",
  "poerwakarta":"purwakarta","tjilegon":"cilegon","sukarnopura":"jayapura",
  "sunda kelapa":"jakarta","tanjung penaga":"george","prang besar":"putrajaya",
  "batang berjuntai":"bestari jaya","elopura":"sandakan","sungai renggam":"shah alam",
  "tanjung tin":"pt dickson","nakorn pathom":"nakhon pathom","nakorn nayok":"nakhon nayok",
  "nakorn phanom":"nakhon phanom","kampaengpet":"kamphaeng phet","setul":"satun",
  "tha chin":"samut sakhon","cap saint jacques":"vung tau","tonkin":"northern vietnam",
  "cochinchina":"southern vietnam","annam":"central vietnam","ke cho":"hanoi",
  "aukang":"hougang","patoc":"penarrubia","libog":"saint domingo",
  "quipia":"jovellar","bayag":"calanasan","cabugaoan":"kabugao",
  "tawit":"pudtol","udyong":"orion","atoc":"atok",
  "cabayan":"kabayan","capangan":"kapangan","quibungan":"kibungan",
  "bigaa":"balagtas","quingua":"plaridel","langangan":"saint praxedes",
  "nueva segovia":"lal lo","indan":"vinzons","mambulao":"jose panganiban",
  "mabatobato":"ocampo","parubcan":"presentacion","calolbon":"saint andres",
  "jimoto":"gigmoto","cavite viejo":"kawit","tejeros":"rosario",
  "potia":"alfonso lista","quiangan":"kiangan","nagpartian":"burgos",
  "angaki":"quirino","bauguen":"salcedo","lapog":"saint juan",
  "angadanan viejo":"alicia","antatet":"luna","callang":"saint manuel",
  "camarag":"echague","bagnotan":"bacnotan","baoang":"bauang",
  "namacpacan":"luna","guiling guiling":"siniloan","kalamba":"calamba",
  "lilio":"liliw","malabanan":"binan","pinagsangahan":"pagsanjan",
  "paquil":"pakil","tabuco":"cabuyao","trenchera":"alaminos",
  "tambobon":"malabon","bitulok":"gabaldon","lumabang":"solano",
  "imugan":"saint fe","irirun":"calintaan","subaan":"saint teodoro",
  "bacuit":"el nido","magalan":"magalang","sexmoan":"sasmuan",
  "balincaguin":"mabini","bulaoen":"sison","salasa":"bugallon",
  "binangonan de lampon":"infanta","hingoso":"general luna","laguimanoc":"padre burgos",
  "despujols":"saint andres","busaingan":"saint magdalena","montufar":"prieto diaz",
  "nalupa nuevo":"barbaza","batuanan":"alicia","lutod lutod":"president roxas",
  "opon":"lapu lapu","lauaan":"lawaan","badiang":"carles",
  "cavancalan":"kabankalan","ginigaran":"hinigaran","jimamailan":"himamaylan",
  "saravia":"enrique b magalona","ayuquitan":"amlan","guijulungan":"guihulngan",
  "payabon":"bindoy","binuntuan":"las navas","laguan":"laoang",
  "bangajon":"gandara","hibatang":"calbayog","magsohong":"saint margarita",
  "pinabagdao":"pinabacdao","cabalian":"saint juan","mina ano":"remedios t romualdez",
  "maluko":"manolo fortich","sigaboy":"governor generoso","karomatan":"sultan naga dimaporo",
  "dansalan":"marawi","tatarikan":"pagayawan","dinaig":"datu odin sinsuat",
  "nuling":"sultan kudarat","tumbao":"kabuntalan","dulawan":"datu piang",
  "maganoy":"shariff aguak","pagagawan":"datu montawal","quinoguitan":"kinoguitan",
  "tagnipa":"el salvador","marungas":"hadji panglima tahil","tongkil":"banguingui",
  "anao aon":"saint francisco","cabuntog":"general luna","jinatuan":"hinatuan",
  "oteiza":"marihatag","balimbing":"panglima sugala","bacungan":"leon b postigo",
  "lubungan":"katipunan","ponot":"jose dalman","liargo":"ramon magsaysay",
  "travancore cochin":"kerala","bejawada":"vijayawada","ellore":"eluru",
  "chicacole":"srikakulam","vizagapatam":"visakhapatnam","karimganj":"sribhumi",
  "nowgong":"nagaon","cambay":"khambhat","dharwar":"dharwad",
  "alwaye":"aluva","casrod":"kasaragod","changanacherry":"changanassery",
  "cherpalchery":"cherpulassery","chirayinkil":"chirayinkeezhu","cranganore":"kodungallur",
  "mannantoddy":"mananthavady","mannarghat":"mannarkad","parur":"paravur",
  "sherthalai":"cherthala","sultans battery":"sultan bathery","thamaracherry":"thamarassery",
  "verapoly":"varapuzha","bhelsa":"vidisha","mandu":"mandavgarh",
  "rassen":"raisen","saugor":"sagar","bhir":"beed",
  "campoolie":"khopoli","edlabad":"muktainagar","ellichpur":"achalpur",
  "mominabad":"ambajogai","nagpore":"nagpur","oomrawutty":"amravati",
  "yanaon":"yanam","jullunder":"jalandhar","nawanshahr":"shaheed bhagat singh nagar",
  "ropar":"rupnagar","ajaymeru":"ajmer","jessulmere":"jaisalmer",
  "thindukkal":"dindigul","aarkadu":"arcot","aarani":"arni",
  "coombaconum":"kumbakonam","idaippadi":"edappadi","karuvur":"karur",
  "kombammeddu":"koyambedu","negapatnam":"nagapattinam","thiruvarangam":"srirangam",
  "talaivasal":"thalaivasal","thirumaraikkadu":"vedaranyam","tranquebar":"tharangambadi",
  "trinomalee":"tiruvannamalai","virudupatti":"virudhunagar","wandiwash":"vandavasi",
  "adlapur":"adilabad","khambammettu":"khammam","palamoor":"mahabubnagar",
  "chandernagore":"chandannagar","chinsurah":"chuchura","contai":"kanthi",
  "krishnagar":"krishnanagar","angul":"anugola","athagarh":"athagada",
  "banpur":"banapur","baramba":"badamba","bolangir":"balangir",
  "bolagarh":"bolagada","boudhgarh":"boudhagada","deogarh":"debagada",
  "jatni":"jatani","junagarh":"junagada","khondmal":"kandhamal",
  "khurda":"khordha","nayagarh":"nayagada","sonepur":"sonpur",
  "sundargarh":"sundaragada","talcher":"talacher","anantapuramu":"anantapur",
  "bagalkot":"bagalkote","chikmagalur":"chikkamagaluru","salwankot":"sialkot",
  "nerunkot":"hyderabad","fort sandeman":"zhob","khangarh":"jacobabad",
  "shal kot":"quetta","preshapur":"peshawar","ajodhan":"pakpattan",
  "pushkalavati":"charsadda","thar and parker":"tharparkar","bhai pheru":"phool nagar",
  "karachi central":"nazimabad","karachi west":"orangi","amarkot":"umerkot",
  "hindu bagh":"muslim bagh","jehangirpura":"sheikhupura","bikrampur":"munshiganj",
  "jahangir nagar":"dhaka","bhulua":"noakhali","narikel jinjira":"saint martin",
  "sagarnaiya":"chhagalnaiya","shamshernagar":"feni","tipperah":"cumilla",
  "roshnabad":"cumilla","baidyanathtala":"mujibnagar","silhet":"sylhet",
  "chandradwip":"barishal","khilafatabad":"jashore","khalifatabad":"bagerhat",
  "sudharampur":"noakhali","satgharia":"satkhira","harikela":"rangamati",
  "bowlar char":"nijhum dwip","idilpur":"madaripur","maheshwardi":"narsingdi",
  "bhabaniganj":"gaibandha","singhajani":"jamalpur","shahbazpur":"bhola",
  "senkadagala":"kandy","neercolombo":"negombo","pulastinagara":"polonnaruwa",
  "taprobane":"sri lanka","serendib":"sri lanka","madhes":"madhesh",
  "currajong":"parkes","dumbletown":"beverly hills","emu bay":"burnie",
  "galinyala":"pt lincoln","waihopi":"invercargill","petre":"whanganui",
  "pt nicholson":"wellington","pot mosbi":"pt moresby","bayerisch schwaben":"swabia",
  "regierungsbezirk oberbayern":"upper bavaria","regierungsbezirk niederbayern":"lower bavaria","regierungsbezirk oberpfalz":"upper palatinate",
  "regierungsbezirk oberfranken":"upper franconia","regierungsbezirk mittelfranken":"middle franconia","regierungsbezirk unterfranken":"lower franconia",
  "regierungsbezirk schwaben":"swabia","regierungsbezirk arnsberg":"arnsberg","regierungsbezirk dusseldorf":"dusseldorf",
  "regierungsbezirk koln":"cologne","regierungsbezirk munster":"munster","landkreis munchen":"munich",
  "landkreis augsburg":"augsburg","landkreis regensburg":"regensburg","landkreis wurzburg":"wurzburg",
  "landkreis bamberg":"bamberg","landkreis rosenheim":"rosenheim","kreis recklinghausen":"recklinghausen",
  "landkreis hannover":"hanover","landkreis gottingen":"gottingen","landkreis luneburg":"luneburg",
  "landkreis cuxhaven":"cuxhaven","landkreis rostock":"rostock","landkreis gorlitz":"gorlitz",
  "landkreis meissen":"meissen","muenchen":"munich","wuerzburg":"wurzburg",
  "muenster":"munster","saarbruecken":"saarbrucken","colonia agrippina":"cologne",
  "vindobona":"vienna","aquincum":"budapest","thessalonica":"thessaloniki",
  "stamboul":"istanbul","brussa":"bursa","attaleia":"antalya",
  "amed":"diyarbakir","baghesh":"bitlis","melitene":"malatya",
  "mamuretulaziz":"elazig","zenjan":"zanjan","basses alpes":"alpes de haute provence",
  "basses pyrenees":"pyrenees atlantiques","charente inferieure":"charente maritime","cotes du north":"cotes darmor",
  "loire inferieure":"loire atlantique","seine inferieure":"seine maritime","pirineus orientals":"pyrenees orientales",
  "nauta garona":"haute garonne","bocas de rose":"bouches du rhone","aups maritims":"alpes maritimes",
  "pirinio atlantikoak":"pyrenees atlantiques","nauts pireneus":"hautes pyrenees","nafarroa beherea":"lower navarre",
  "rossello":"roussillon","euskal herria":"basque country","principado de asturias":"asturias",
  "comunidad foral de navarra":"navarre","palma de mallorca":"palma","lizarra":"estella",
  "santurtzi":"santurce","leioa":"lejona","markina xemein":"marquina",
  "vilagarcia de arousa":"villagarcia de arosa","tui":"tuy","torrent":"torrente",
  "burjassot":"burjasot","aldaia":"aldaya","val daosta":"aosta valley",
  "south sardegna":"south sardinia","monza east della brianza":"monza and brianza","pesaro east urbino":"pesaro and urbino",
  "reggio nellemilia":"reggio emilia","reggio di calabria":"reggio calabria","toblach":"dobbiaco",
  "deutschnofen":"nova ponente","welschnofen":"nova levante","anpezo":"cortina dampezzo",
  "gorz":"gorizia","videm":"udine","isola distria":"izola",
  "argyrocastro":"gjirokaster","kreis neustettin":"szczecinek",
  "kreis belgard":"bialogard","schivelbein":"swidwin","dramburg":"drawsko pomorskie",
  "polzin":"polczyn zdroj","arnswalde":"choszczno","schonlanke":"trzcianka",
  "czarnikau":"czarnkow","samter":"szamotuly","schwerin an der warthe":"skwierzyna",
  "meseritz":"miedzyrzecz","fraustadt":"wschowa","sprottau":"szprotawa",
  "schwiebus":"swiebodzin","neusalz":"nowa sol","lowenberg":"lwowek slaski",
  "greiffenberg":"gryfow slaski","landeshut":"kamienna gora","freiburg in schlesien":"swiebodzice",
  "striegau":"strzegom","munsterberg":"ziebice","habelschwerdt":"bystrzyca klodzka",
  "leobschutz":"glubczyce","gross strehlitz":"strzelce opolskie","kreuzburg":"kluczbork",
  "lublinitz":"lubliniec","pless":"pszczyna","bielitz":"bielsko biala",
  "wadowitz":"wadowice","gdingen":"gdynia","riesenburg":"prabuty",
  "rosenberg in westpreussen":"susz","litzmannstadt":"lodz","plotzk":"plock",
  "karthaus":"kartuzy","butow":"bytow","stargard in pommern":"stargard",
  "portmadoc":"porthmadog","dolgelly":"dolgellau","bridge y pwl":"pontypool",
  "bannau brycheiniog":"brecon beacons","sir conwy":"conwy","baile dhubhthaich":"tain",
  "inbhir ghordain":"invergordon","ullapul":"ullapool","dun bheagain":"dunvegan",
  "cille chuithbeirt":"kirkcudbright","an geal char":"galashiels","hamhaig":"hawick",
  "bearaig a tuath":"north berwick","baile south feusgan":"musselburgh","baile dhun leibhe":"livingston",
  "gleann iucha":"linlithgow","inbhir ghrainnse":"grangemouth","pt ghlaschu":"pt glasgow",
  "leitir ceanain":"letterkenny","beal atha seanaidh":"ballyshannon","cuil rathain":"coleraine",
  "an srabh ban":"strabane","bealach clar":"ballyclare","droichead thuama":"toomebridge",
  "oilean an ghuail":"coalisland","lios na sceiche":"lisnaskea","dun geimhin":"dungiven",
  "pt rois":"portrush","pt stiobhaird":"portstewart","muileann na buaise":"bushmills",
  "rath mealtain":"ramelton","an clochan liath":"dungloe","gleann cholm cille":"glencolmcille",
  "srath an urlair":"stranorlar","cora droma ruisc":"carrick on shannon","carraig mhachaire rois":"carrickmacross",
  "baile atha fhirdhia":"ardee","cairlinn":"carlingford","overtornea":"ylitornio",
  "altta":"alta","girkonjar":"kirkenes","guaresavvon":"karesuando",
  "uumaja":"umea","narviika":"narvik","honnesvagga":"honnings road",
  "flushing":"vlissingen","bois le duc":"south hertogenbosch","arnheim":"arnhem",
  "audenarde":"oudenaarde","grammont":"geraardsbergen","murten":"morat",
  "freiburg im uchtland":"fribourg","salonika":"thessaloniki","jannina":"ioannina",
  "lerin":"florina","mesolongi":"missolonghi","leucas":"lefkada",
  "ithaki":"ithaca","stampalia":"astypalaia","scarpanto":"karpathos",
  "retimo":"rethymno","el kahira":"cairo","assouan":"aswan",
  "akka":"acre","tabariyah":"tiberias","bir as saba":"beersheba",
  "isdud":"ashdod","tarabulus al sham":"tripoli","kisrawan":"keserwan",
  "al batra":"petra","qurtubah":"cordoba","gharnatah":"granada",
  "ishbiliyah":"seville","tulaytulah":"toledo","malaqah":"malaga",
  "al mariyah":"almeria","mursiyah":"murcia","balansiyah":"valencia",
  "barshilunah":"barcelona","al ushbunah":"lisbon","batalyaws":"badajoz",
  "majrit":"madrid","qadis":"cadiz","al jazirah al khadra":"algeciras",
  "jabal tariq":"gibraltar","laqant":"alicante","qartajannah":"cartagena",
  "rundah":"ronda","sabtah":"ceuta","malilah":"melilla",
  "shafshawen":"chefchaouen","as sawirah":"essaouira","khuribkah":"khouribga",
  "azammur":"azemmour","barkan":"berkane","safru":"sefrou",
  "walili":"volubilis","qusantinah":"constantine","tabsah":"tebessa",
  "tizi wazzu":"tizi ouzou","warqalah":"ouargla","burj bu aririj":"bordj bou arreridj",
  "hasi masud":"hassi messaoud","hasi ar raml":"hassi rmel","saint bu zayd":"saint bouzid",
  "zaghwan":"zaghouan","tarabulus al west":"tripoli","zuwarah":"zuwara",
  "bin qardan":"ben guerdane","ghapan":"kapan","mingacevir":"mingachevir",
  "agdam":"aghdam","terter":"tartar","kelbecer":"kalbajar",
  "lacin":"lachin","zengilan":"zangilan","beyleqan":"beylagan",
  "shamkhor":"shamkir","helenendorf":"goygol","qax":"qakh",
  "zaqatala":"zagatala","balaken":"balakan","aulie ata":"taraz",
  "novy uzen":"zhanaozen","rishtan":"rishton","tash kumyr":"tash komur",
  "bayram ali":"bayramaly","pol east khomri":"pul east khumri","shiberghan":"sheberghan",
  "westfalen":"westphalia","pfalz":"palatinate","franken":"franconia",
  "ostfriesland":"east frisia","powiat szczecinecki":"szczecinek","powiat koszalinski":"koszalin",
  "powiat kolobrzeski":"kolobrzeg","powiat slupski":"slupsk","powiat bytowski":"bytow",
  "powiat leborski":"lebork","powiat wejherowski":"wejherowo","powiat kartuski":"kartuzy",
  "powiat chojnicki":"chojnice","powiat zlotowski":"zlotow","powiat drawski":"drawsko pomorskie",
  "powiat bialogardzki":"bialogard","powiat goleniowski":"goleniow","powiat stargardzki":"stargard",
  "powiat gryfinski":"gryfino","kreis koslin":"koszalin","kreis stolp":"slupsk",
  "kreis schlochau":"czluchow","kreis cammin":"kamien pomorski","kreis greifenhagen":"gryfino",
  "schlochau":"czluchow","naugard":"nowogard","greifenhagen":"gryfino",
  "misdroy":"miedzyzdroje","warnsdorf":"varnsdorf","rumburg":"rumburk",
  "nixdorf":"mikulasovice","deutsch gabel":"jablonne street podjestedi","haida":"novy bor",
  "bensen":"benesov nad ploucnici","friedland in bohmen":"frydlant","kratzau":"chrastava",
  "eisenbrod":"zelezny brod","nimburg":"nymburk","leitomischl":"litomysl",
  "landskron":"lanskroun","littau":"litovel","oderberg":"bohumin",
  "trzynietz":"trinec","plattensee":"lake balaton","neusiedler see":"lake neusiedl",
  "szatmar":"satu mare","herkulesfurdo":"baile herculane","margitta":"marghita",
  "philippopel":"plovdiv","adrianopel":"edirne","essegg":"osijek",
  "eschikagou":"chicago","encinal de saint antonio":"oakland","poverty flats california":"redding",
  "saint carlos de monterey":"monterey","presidio real de saint barbara":"saint barbara","nuestra senora de los angeles":"los angeles",
  "pueblo de saint diego":"saint diego","saint luis misuri":"saint louis","ville de detroit":"detroit",
  "juneautown":"milwaukee","kilbourntown":"milwaukee","philadelphie":"philadelphia",
  "nova iorque":"new york","chenango pt":"binghamton","anne arundel":"annapolis",
  "fort hawkins":"macon","chickasaw bluffs":"memphis","franks ford":"frankfort",
  "pt lawrence":"toledo","kentville illinois":"rockford","fort pimiteoui":"peoria",
  "chouteaus landing":"kansas","lancaster nebraska":"lincoln","villa de saint fernando de bexar":"saint antonio",
  "walnut hills mississippi":"vicksburg","post of rapides":"alexandria","fountain colony":"colorado springs",
  "brownsville utah":"ogden","coulson montana":"billings","hell street":"missoula",
  "centralia dakota":"fargo","pigs eye landing":"saint paul","marysville oregon":"corvallis",
  "fairhaven washington":"bellingham","barnettes cache":"fairbanks","la florida":"florida",
  "pennsylvanie":"pennsylvania","nouveau hampshire":"new hampshire","york ontario":"toronto",
  "fort york":"toronto","berlin canada":"kitchener","shipmans corners":"saint catharines",
  "scotts plains":"peterborough","new johnstown":"cornwall","fort william ontario":"thunder bay",
  "upper fort garry":"winnipeg","isbisters settlement":"prince albert","fort augustus alberta":"edmonton",
  "gastown":"vancouver","granville british columbia":"vancouver","fort thompson british columbia":"kamloops",
  "east three":"inuvik","spanish river nova scotia":"sydney","greens shore":"summerside",
  "fort nashwaak":"fredericton","grand falls newfoundland":"grand falls windsor","nuevo brunswick":"new brunswick",
  "isla south principe eduardo":"prince edward island","ilha do principe eduardo":"prince edward island","estado de aguascalientes":"aguascalientes",
  "estado de campeche":"campeche","estado de coahuila de zaragoza":"coahuila","estado de durango":"durango",
  "estado de guerrero":"guerrero","estado de michoacan de ocampo":"michoacan","estado de nayarit":"nayarit",
  "estado de puebla":"puebla","estado de saint luis potosi":"saint luis potosi","estado de sinaloa":"sinaloa",
  "estado de tabasco":"tabasco","estado de tlaxcala":"tlaxcala","estado de yucatan":"yucatan",
  "territorio de baja california south":"baja california south","rancho tia juana":"tijuana","villa south pitic":"hermosillo",
  "culiacan rosales":"culiacan","saint anna de tampico":"tampico","saint juan bautista tabasco":"villahermosa",
  "xalapa enriquez":"xalapa","estado do parana":"parana","estado de goias":"goias",
  "estado do ceara":"ceara","estado do espirito saint":"espirito saint","estado do mato grosso":"mato grosso",
  "estado de alagoas":"alagoas","estado do rio grande do north":"rio grande do north","estado de rondonia":"rondonia",
  "estado do tocantins":"tocantins","estado de roraima":"roraima","estado de minas gerais":"minas gerais",
  "territorio federal do amapa":"amapa","territorio federal do guapore":"rondonia","do rio de janeiro":"rio de janeiro",
  "do para":"para","provincia de pernambuco":"pernambuco","da paraiba":"paraiba",
  "provincia de sergipe":"sergipe","do espirito saint":"espirito saint","provincia de saint catarina":"saint catarina",
  "provincia de mato grosso":"mato grosso","do amazonas":"amazonas","cidade mauricia":"recife",
  "vila do forte de nossa senhora da assuncao":"fortaleza","saint luis do maranhao":"saint luis","volta da empresa":"rio branco",
  "vila de nossa senhora da luz dos pinhais":"curitiba","vila do desterro":"florianopolis","chapada do corisco":"teresina",
  "nossa senhora da conceicao dos guarulhos":"guarulhos","saint antonio do paraibuna":"juiz de fora","santana dos olhos dagua":"feira de santana",
  "colonia blumenau":"blumenau","rio preto saint paulo":"saint jose do rio preto","provincia de catamarca":"catamarca",
  "south chaco":"chaco","provincia de entre rios":"entre rios","provincia de jujuy":"jujuy",
  "provincia de mendoza":"mendoza","south neuquen":"neuquen","provincia de salta":"salta",
  "provincia de tucuman":"tucuman","territorio nacional de misiones":"misiones","territorio nacional south neuquen":"neuquen",
  "territorio nacional south chubut":"chubut","saint maria south buen ayre":"buenos aires","puerto de la laguna de los padres":"mar south plata",
  "cordoba de la nueva andalucia":"cordoba","bajada south parana":"parana","saint luis de la punta de los venados":"saint luis",
  "santiago south estero south nuevo maestrazgo":"santiago south estero","confluencia neuquen":"neuquen","pueblo de luis":"trelew",
  "region de atacama":"atacama","region de valparaiso":"valparaiso","region de nuble":"nuble",
  "south biobio":"biobio","region de aysen south general carlos ibanez south campo":"aysen","valle south paraiso":"valparaiso",
  "la chimba antofagasta":"antofagasta","fuerte recabarren":"temuco","sandy pt magallanes":"punta arenas",
  "santiago de castro":"castro","saint martin de la concha":"quillota","saint jose de buena vista de curico":"curico",
  "saint andres de angol":"angol","saint jose de logrono":"melipilla","nueva bilbao":"constitucion",
  "reina luisa south parral":"parral","saint ambrosio de ballenary":"vallenar","saint isidro de vicuna":"vicuna",
  "departamento de ancash":"ancash","departamento de arequipa":"arequipa","departamento de cajamarca":"cajamarca",
  "south cusco":"cusco","departamento de huanuco":"huanuco","departamento de ica":"ica",
  "departamento de lambayeque":"lambayeque","departamento de loreto":"loreto","departamento de pasco":"pasco",
  "departamento de puno":"puno","departamento de tumbes":"tumbes","departamento de cuzco":"cusco",
  "trujillo de nueva castilla":"trujillo","saint miguel de piura":"piura","saint pablo de los napeanos":"iquitos",
  "villa de valverde de ica":"ica","saint carlos de puno":"puno","saint cruz de los motilones de tarapoto":"tarapoto",
  "saint juan de la frontera de los chachapoyas":"chachapoyas","villa de pasco":"cerro de pasco","saint catalina de guadalcazar south valle de moquegua":"moquegua",
  "saint pedro de lambayeque":"lambayeque","jaen de bracamoros":"jaen","south atlantico":"atlantico",
  "departamento de bolivar":"bolivar","departamento de caldas":"caldas","departamento de casanare":"casanare",
  "south cesar":"cesar","departamento de cordoba":"cordoba","south guainia":"guainia",
  "south huila":"huila","south meta":"meta","south putumayo":"putumayo",
  "south quindio":"quindio","departamento de santander":"santander","south tolima":"tolima",
  "south vichada":"vichada","intendencia south meta":"meta","intendencia south arauca":"arauca",
  "comisaria south vaupes":"vaupes","intendencia south caqueta":"caqueta","intendencia south casanare":"casanare",
  "saint lorenzo de aburra":"medellin","barrancas de saint nicolas":"barranquilla","saint bonifacio de ibague":"ibague",
  "nuestra senora de la concepcion south valle de neiva":"neiva","villa holguin":"armenia","ciudad de los saint reyes south valle de upar":"valledupar",
  "saint jeronimo de buenavista":"monteria","santiago de tunja":"tunja","saint francisco de quibdo":"quibdo",
  "saint miguel de mocoa":"mocoa","puerto inirida":"inirida","saint andres de tumaco":"tumaco",
  "guadalajara de buga":"buga","saint jorge de cartago":"cartago","suacha":"soacha",
  "saint sebastian de mariquita":"mariquita","nueva pamplona":"pamplona","la tora":"barrancabermeja",
  "mompos":"mompox","saint juan bautista de la cienaga":"cienaga","ciudad de puerto rico":"saint juan",
  "nuestra senora de guadalupe de ponce":"ponce","villa south capitan correa":"arecibo","dulce nombre de jesus de caguas":"caguas",
  "saint fernando de la carolina":"carolina","saint carlos de la aguadilla":"aguadilla","santiago de fajardo":"fajardo",
  "santiago cuba":"santiago de cuba","puerto principe cuba":"camaguey","gloriosa saint clara":"saint clara",
  "villa fernandina de jagua":"cienfuegos","saint salvador de bayamo":"bayamo","saint carlos y saint severino de matanzas":"matanzas",
  "santiago de la vega":"spanish","bahia de manteca":"montego bay","puerto anton":"pt antonio",
  "pt republicain":"pt au prince","guarico":"cap haitien","fort dauphin haiti":"fort liberte",
  "islas lucayas":"bahamas","lucayan":"bahamas","charlestown bahamas":"nassau",
  "carenage saint lucie":"castries","charlotte town dominica":"roseau","saint juan de antigua":"saint johns",
  "bassin saint croix":"christiansted","paardenbaai":"oranjestad","le carenage saint barthelemy":"gustavia",
  "cul de sac royal":"fort de france","saint pierre de la martinique":"saint pierre","saint rosa de arima":"arima",
  "stabroek":"georgetown","real de minas de saint miguel de tegucigalpa":"tegucigalpa","valladolid de comayagua":"comayagua",
  "nojpeten":"flores","villa de la santisima trinidad de sonsonate":"sonsonate","saint fernando de masaya":"masaya",
  "blewfields":"bluefields","cubujuqui":"heredia","villa hermosa costa rica":"alajuela",
  "nuestra senora de la asuncion de panama":"panama","santiago de veraguas":"santiago","nuestra senora de la anunciacion de nueva valencia south rey":"valencia",
  "saint jose de maracay":"maracay","angostura south orinoco":"ciudad bolivar","saint judas tadeo de maturin":"maturin",
  "santiago de los caballeros de merida":"merida","saint juan de ambato":"ambato","saint pedro de riobamba":"riobamba",
  "saint pablo de manta":"manta","saint mateo de las esmeraldas":"esmeraldas","saint vicente martir de latacunga":"latacunga",
  "villa de oropeza":"cochabamba","puerto bahia bolivia":"cobija","villa south salto":"salto",
  "villa independencia uruguay":"fray bentos","pueblo ceballos":"rivera","pueblo de los treinta y tres":"treinta y tres",
  "villa de saint fernando de la florida":"florida","santisima trinidad de los porongos":"trinidad","waset":"luxor",
  "bajjah":"beja","madaniyin":"medenine","silyanah":"siliana",
  "biskirah":"biskra","al asnam":"chlef","al buwayrah":"bouira",
  "ayn ad dafla":"ain defla","milah":"mila","al wadi algeria":"el oued",
  "khanshalah":"khenchela","an naamah":"naama","ilizi":"illizi",
  "maknas":"meknes","khuribgah":"khouribga","al khamisat":"khemisset",
  "as samarah":"smara","shafshawun":"chefchaouen","ad duwaym":"ed dueim",
  "ad dalanj":"dilling","oromiyaa":"oromia","benshangul gumuz":"benishangul gumuz",
  "nazareth ethiopia":"adama","wolaita sodo":"sodo","shire inda selassie":"shire",
  "roha":"lalibela","samara ethiopia":"semera","zway":"batu",
  "akordat":"agordat","ubuk":"obock","jamaame":"jamame",
  "beled xaawo":"beled hawo","ceelwaaq":"el wak","buaale":"buale",
  "waajid":"wajid","qoryooley":"qoryoley","buuloburde":"bulo burde",
  "laasqoray":"lasqoray","xarardheere":"harardhere","masaku":"machakos",
  "mavoko":"athi river","mkoa wa dar es salaam":"dar es salaam","mkoa wa geita":"geita",
  "mkoa wa kagera":"kagera","mkoa wa kigoma":"kigoma","mkoa wa kilimanjaro":"kilimanjaro",
  "mkoa wa manyara":"manyara","mkoa wa mbeya":"mbeya","mkoa wa mtwara":"mtwara",
  "mkoa wa njombe":"njombe","mkoa wa rukwa":"rukwa",
  "mkoa wa shinyanga":"shinyanga","mkoa wa singida":"singida","mkoa wa tabora":"tabora",
  "mkoa wa tanga":"tanga","kigoma ujiji":"kigoma",
  "pt alice":"entebbe","ngaundere":"ngaoundere","fort foureau":"kousseri",
  "ubinu":"benin","oda ghana":"akim oda","saint pedro ivory coast":"saint pedro",
  "ducor":"monrovia","cape palmas":"harper","granville":"freetown",
  "konakry":"conakry","bissagos":"bijagos","sigi cor":"ziguinchor",
  "luga":"louga","kedugu":"kedougou","xaaso":"kayes",
  "bobo":"bobo dioulasso","nyamey":"niamey","fort beaufort":"kwamaqoma",
  "cradock":"nxuba","maclear":"nqanqarhu","queenstown eastern cape":"komani",
  "bisho":"bhisho","messina south africa":"musina","bochum limpopo":"senwabarwana",
  "engcobo":"ngcobo","hectorspruit":"emjejane","malelane":"malalane",
  "amsterdam mpumalanga":"emvelo","aliwal north":"maletswai","mount ayliff":"maxesibeni",
  "jamestown eastern cape":"james calata","graaff reinet":"robert sobukwe","kirkwood":"nqweba",
  "willowvale":"gatyana","kentane":"centane","peddie":"ngqushwa",
  "groenpunt":"green pt","kaap agulhas":"cape agulhas","welwitschia":"khorixas",
  "lobatsi":"lobatse","salisbury zimbabwe":"harare","fort victoria zimbabwe":"masvingo",
  "mrewa":"murehwa","chipinga":"chipinge","nkana":"kitwe",
  "broken hill zambia":"kabwe","bancroft zambia":"chililabombwe","chiveve":"beira",
  "antonio enes":"angoche","vila pereira de eca":"ondjiva","fort dauphin madagascar":"taolagnaro",
  "iharana":"vohemar","rose hill mauritius":"beau bassin rose hill","phoenix mauritius":"vacoas phoenix",
  "abakiliki":"abakaliki",
  "abbotsford british columbia":"abbotsford",
  "abu rudays":"abu rudeis",
  "abu tij":"abu tig",
  "abu zunaymah":"abu zenima",
  "abudwak":"cabudwaaq",
  "ad dahmani":"dahmani",
  "ad dalaah":"dhalaa",
  "adachi tokyo":"adachi",
  "addu maldives":"seenu",
  "adelaide australia":"adelaide",
  "adelaide south australia":"adelaide",
  "adh dhahibah":"dehiba",
  "adowa":"adwa",
  "aduwa":"adwa",
  "afamiya":"apamea",
  "afgoye":"afgooye",
  "agedabia":"ajdabiya",
  "agnetheln":"agnita",
  "aguascalientes aguascalientes":"aguascalientes",
  "ahmedabad india":"ahmedabad",
  "aidussina":"ajdovscina",
  "aila":"aqaba",
  "airai palau":"airai",
  "aiwo nauru":"aiwo",
  "ajdabia":"ajdabiya",
  "akihabara tokyo":"akihabara",
  "akize":"dax",
  "akkerman":"bilhorod dnistrovskyi",
  "akron ohio":"akron",
  "akudah":"akouda",
  "akwa akpa":"calabar",
  "al abyar":"abiar",
  "al ajaylat":"ajaylat",
  "al areesh":"arish",
  "al arusah":"el aroussa",
  "al ashir min ramadan":"10th of ramadan city",
  "al athrun":"lathrun",
  "al ayn as sukhna":"ain sokhna",
  "al ayyat":"ayyat",
  "al badari":"badari",
  "al badrashayn":"badrasheen",
  "al balyana":"balyana",
  "al bardi":"bardia",
  "al bayadiyah":"bayadiya",
  "al fashn":"fashn",
  "al fawwar":"faouar",
  "al ghanayim":"ghanayim",
  "al hamul":"hamul",
  "al hawamadiyah":"hawamdia",
  "al husayniyah":"husseiniya",
  "al jamaliyah":"gamalia",
  "al jamm":"el jem",
  "al jarissah":"jerissa",
  "al jaziyah":"el djazia",
  "al jufrah":"jufra",
  "al khankah":"khanka",
  "al kharrub":"el khroub",
  "al ludd":"lod",
  "al mahalla al kubra":"mahalla el kubra",
  "al manzalah":"manzala",
  "al maraghah":"maragha",
  "al masilah":"msila",
  "al matamma":"matamma",
  "al matlawi":"metlaoui",
  "al matwiyah":"metouia",
  "al mazzunah":"mazzouna",
  "al metemma":"metemma",
  "al miknasi":"meknassy",
  "al minyah":"minya",
  "al mudaybi":"mudaybi",
  "al nif":"alnif",
  "al obeid":"el obeid",
  "al qalah al kabirah":"kalaa kebira",
  "al qalah al khasba":"kalaa khasba",
  "al qalah as saghirah":"kalaa seghira",
  "al qatrun":"qatrun",
  "al qattar":"guettar",
  "al qinayat":"qenayat",
  "al qubbah":"gubba",
  "al qurayyat":"qurayyat",
  "al qurnah":"qurana",
  "al qusiyah":"qusiya",
  "alapi tuvalu":"alapi",
  "albany western australia":"albany",
  "albury new south wales":"albury",
  "alice springs northern territory":"alice springs",
  "alicesprings":"alice springs",
  "allegheny county pennsylvania":"allegheny",
  "ama gasaki":"amagasaki",
  "amarillo texas":"amarillo",
  "ambo kiribati":"ambo",
  "amdun":"amdoun",
  "americansamoa":"american samoa",
  "ampel":"ambla",
  "an nabaruh":"nabaruh",
  "an nador":"nador",
  "an nafidah":"enfidha",
  "an nawfaliyah":"nawfaliya",
  "an seong":"anseong",
  "anaba":"annaba",
  "anabar nauru":"anabar",
  "anaheim california":"anaheim",
  "ancarano":"ankaran",
  "ancyra":"ankara",
  "anetan nauru":"anetan",
  "ang mo kio singapore":"ang mo kio",
  "annain":"annan",
  "antartus":"tartus",
  "antigua east barbuda":"antigua and barbuda",
  "antigua und barbuda":"antigua and barbuda",
  "anuradhapura sri lanka":"anuradhapura",
  "ao mori":"aomori",
  "aqmescit":"simferopol",
  "aquae sulis":"bath",
  "ar rajmah":"rajma",
  "ar ramla":"ramla",
  "ar rayaynah":"rayayna",
  "ar riqab":"regueb",
  "ar ris":"arris",
  "ar rudayyif":"redeyef",
  "ar ruhiyah":"rouhia",
  "ar rujban":"rujban",
  "aracaju sergipe":"aracaju",
  "arakawa tokyo":"arakawa",
  "aranyosgyeres":"campia turzii",
  "aranyosmarot":"zlate moravce",
  "arba mintch":"arba minch",
  "ard rosain":"ardrossan",
  "arfud":"erfoud",
  "argentinie":"argentina",
  "argirocastro":"gjirokaster",
  "arorangi cook":"arorangi",
  "arue french polynesia":"arue",
  "as salhiyah":"salhia",
  "as sawasi":"souassi",
  "as sbikhah":"sbikha",
  "as sinbillawayn":"sinbellawein",
  "as sukrah":"soukra",
  "asakusa tokyo":"asakusa",
  "ash shabbah":"chebba",
  "ash shabikah":"chebika",
  "ash shalaf":"chlef",
  "ash shuwayrif":"shwayrif",
  "ashkidah":"ashkida",
  "ashmun":"ashmoun",
  "askelon":"ashkelon",
  "asmarah":"asmara",
  "assiout":"assiut",
  "asyout":"assiut",
  "atafu tokelau":"atafu",
  "atfu":"edfu",
  "ath trasna":"newmarket",
  "atlanta georgia":"atlanta",
  "auckland aotearoa":"auckland",
  "auckland new zealand":"auckland",
  "auki solomon":"auki",
  "auspitz":"hustopece",
  "austin texas":"austin",
  "avatele niue":"avatele",
  "awlad awf":"ouled aouf",
  "awlad fadil":"ouled fadel",
  "awlad haffuz":"ouled haffouz",
  "awlad hamlah":"ouled hamla",
  "awlad qasim":"ouled gacem",
  "awlad rahmum":"ouled rahmoun",
  "awlad shamikh":"ouled chamekh",
  "awlad si sulayman":"ouled si slimane",
  "awlad zawi":"ouled zouai",
  "awsem":"awsim",
  "ayn abid":"ain abid",
  "ayn al bayda":"ain beida",
  "ayn babush":"ain babouche",
  "ayn bin bayda":"ain ben beida",
  "ayn darahim":"ain draham",
  "ayn fakrun":"ain fakroun",
  "ayn jalulah":"ain djeloula",
  "ayn karmah":"ain kerma",
  "ayn karshah":"ain kercha",
  "ayn makhluf":"ain makhlouf",
  "ayn mlila":"ain mlila",
  "ayn raqadah":"ain regada",
  "ayn samarah":"ain smara",
  "ayn tutah":"ain touta",
  "ayn yaqut":"ain yagout",
  "ayutthaya thailand":"ayutthaya",
  "az zahra":"ezzahra",
  "az zawia":"zawiya",
  "az zintan":"zintan",
  "az zubarah":"zubarah",
  "azru":"azrou",
  "azzah":"gaza",
  "baalbeck":"baalbek",
  "baardheere":"bardhere",
  "baargaal":"bargaal",
  "baaria":"bagheria",
  "bachar":"bechar",
  "bad altheide":"polanica zdroj",
  "bad charlottenbrunn":"jedlina zdroj",
  "bad flinsberg":"swieradow zdroj",
  "bad kube":"baku",
  "bad kudowa":"kudowa zdroj",
  "bad landeck":"ladek zdroj",
  "bad reinerz":"duszniki zdroj",
  "bad salzbrunn":"szczawno zdroj",
  "bad warmbrunn":"cieplice slaskie zdroj",
  "bago myanmar":"bago",
  "bahama":"bahamas",
  "baharden":"baharly",
  "bahir ash sharqi":"behir chergui",
  "baile ada":"haddington",
  "baile dhubh":"dufftown",
  "baile nan granndach":"grantown",
  "bairiki kiribati":"bairiki",
  "bakhdida":"qaraqosh",
  "balikpapan indonesia":"balikpapan",
  "ballarat victoria":"ballarat",
  "baltah bu awan":"balta bou aouane",
  "bamakou":"bamako",
  "bamblah":"bembla",
  "banbh":"banff",
  "bandar seri begawan brunei":"bandar seri begawan",
  "bander abbas":"bandar abbas",
  "bandung indonesia":"bandung",
  "banghi":"bangui",
  "bangkok thailand":"bangkok",
  "bangor northern ireland":"bangor",
  "bangor wales":"bangor",
  "bani hamidan":"beni hamidene",
  "bani khaddash":"beni khedache",
  "bani mazar":"beni mazar",
  "banina":"benina",
  "banjoul":"banjul",
  "bannan":"bennane",
  "baqaltah":"bekalta",
  "baqouba":"baqubah",
  "barbade":"barbados",
  "barikah":"barika",
  "barishal bangladesh":"barishal",
  "barrigada guam":"barrigada",
  "basarabia":"bessarabia",
  "basyun":"basyoun",
  "batam indonesia":"batam",
  "battambang cambodia":"battambang",
  "batticaloa sri lanka":"batticaloa",
  "baucau east timor":"baucau",
  "baysun":"boysun",
  "bcharre":"bsharri",
  "bdin":"vidin",
  "beau bassin":"beau bassin rose hill",
  "bedjaia":"bejaia",
  "bedok singapore":"bedok",
  "beersheva":"beersheba",
  "bei jing":"beijing",
  "beijing china":"beijing",
  "bekdash":"garabogaz",
  "bela woda":"weisswasser",
  "belem para":"belem",
  "belenyes":"beius",
  "belo horizonte minas gerais":"belo horizonte",
  "ben gurir":"ben guerir",
  "bendigo victoria":"bendigo",
  "bengaluru india":"bengaluru",
  "benguella":"benguela",
  "beni souef":"beni suef",
  "beraun":"beroun",
  "beroea":"veria",
  "berytus":"beirut",
  "beskra":"biskra",
  "bet lehem":"bethlehem",
  "bethlen":"beclean",
  "betio kiribati":"betio",
  "bexar county texas":"bexar",
  "bien hoa vietnam":"bien hoa",
  "bikenibeu kiribati":"bikenibeu",
  "bil khayr":"belkhir",
  "bilin":"bilina",
  "bilqas":"belqas",
  "bin ghazi":"benghazi",
  "bint bayyah":"bint bayya",
  "biorra":"birr",
  "bir al ahmar":"bir lahmar",
  "bir al hafi":"bir el hafey",
  "bir ash shuhada":"bir chouhada",
  "biratnagar nepal":"biratnagar",
  "birgunj nepal":"birgunj",
  "birkat as sab":"birket el sab",
  "birmingham alabama":"birmingham",
  "birnin konni":"birni nkonni",
  "biskrah":"biskra",
  "bissao":"bissau",
  "bistritz romania":"bistrita",
  "bitsch":"bitche",
  "biyala":"biala",
  "bnei berak":"bnei brak",
  "boa vista roraima":"boa vista",
  "bogh mor":"bowmore",
  "bogota distrito capital":"bogota",
  "bohmisch trubau":"ceska trebova",
  "boise idaho":"boise",
  "bolivarian republic of venezuela":"venezuela",
  "borkowy":"burg spreewald",
  "bosaaso":"bosaso",
  "bosing":"pezinok",
  "boskowitz":"boskovice",
  "boston massachusetts":"boston",
  "bostra":"bosra",
  "bourail new caledonia":"bourail",
  "braganza":"braganca",
  "brazilie":"brazil",
  "brenndorf":"bod",
  "briesen":"wabrzezno",
  "brisbane qld":"brisbane",
  "brisbane queensland":"brisbane",
  "bronx county new york":"bronx",
  "broome western australia":"broome",
  "broos":"orastie",
  "broward county florida":"broward",
  "brownsville texas":"brownsville",
  "brwsel":"brussels",
  "brynbuga":"usk",
  "bu al hilat":"boulhilat",
  "bu aradah":"bou arada",
  "bu arfah":"bouarfa",
  "bu cheon":"bucheon",
  "bu fishah":"bouficha",
  "bu hajar":"bouhjar",
  "bu hajlah":"bou hajla",
  "bu mahl":"boumhel",
  "bu mahrah ahmad":"boumahra ahmed",
  "bu mardas":"boumerdes",
  "bu nuwwarah":"bounouara",
  "bu salim":"bousalem",
  "bu shquf":"bouchegouf",
  "buala solomon":"buala",
  "bucaidh":"buckie",
  "bucheon south korea":"bucheon",
  "buchsweiler":"bouxwiller",
  "budua":"budva",
  "bugeac":"budjak",
  "bulaq ad dakrur":"bulaq el dakrur",
  "bulaydah":"blida",
  "bumaln dadis":"boumalne dades",
  "bun abhann dalla":"cushendall",
  "bunbury western australia":"bunbury",
  "bundaberg queensland":"bundaberg",
  "bunkyo tokyo":"bunkyo",
  "buolbmat":"polmak",
  "burj bu urayrij":"bordj bou arreridj",
  "burnaby british columbia":"burnaby",
  "burnie tasmania":"burnie",
  "burntpine norfolk":"burntpine",
  "burriana":"borriana",
  "busan south korea":"busan",
  "busselton western australia":"busselton",
  "butwal nepal":"butwal",
  "byaroza":"bereza",
  "byronbay":"byron bay",
  "cabo corso":"cape coast",
  "cabool":"kabul",
  "caddo parish louisiana":"caddo",
  "cairns qld":"cairns",
  "cairns queensland":"cairns",
  "caisteal dhughlais":"castle douglas",
  "calcasieu parish louisiana":"calcasieu",
  "caloocan metro manila":"caloocan",
  "caloocan philippines":"caloocan",
  "cambridge england":"cambridge",
  "campeche campeche":"campeche",
  "campinas saint paulo":"campinas",
  "campo grande mato grosso do south":"campo grande",
  "can tho vietnam":"can tho",
  "canberra act":"canberra",
  "canberra australia":"canberra",
  "canberra australian capital territory":"canberra",
  "carevo selo":"delcevo",
  "carolina del north":"north carolina",
  "carolina del south":"south carolina",
  "carrick fergus":"carrickfergus",
  "castell newydd emlyn":"newcastle emlyn",
  "castelnuovo montenegro":"herceg novi",
  "cathair saidbhin":"cahersiveen",
  "cealsaidh":"kelso",
  "ceanannas mor":"kells",
  "ceann phadraig":"peterhead",
  "ceann toirc":"kanturk",
  "cebu philippines":"cebu",
  "ceinewydd":"new quay",
  "ceith":"keith",
  "central coast new south wales":"central coast",
  "cettigne":"cetinje",
  "chai chai":"xai xai",
  "chalan kanoa northern mariana":"chalan kanoa",
  "chanak":"canakkale",
  "chandler arizona":"chandler",
  "chang chun":"changchun",
  "chang sha":"changsha",
  "chang won":"changwon",
  "changsha china":"changsha",
  "charjui":"turkmenabat",
  "charlotte north carolina":"charlotte",
  "charlottetown prince edward":"charlottetown",
  "charshangy":"koytendag",
  "chattanooga tennessee":"chattanooga",
  "chattogram bangladesh":"chattogram",
  "cheng du":"chengdu",
  "chengdu china":"chengdu",
  "chennai india":"chennai",
  "cheong ju":"cheongju",
  "chesapeake virginia":"chesapeake",
  "chester england":"chester",
  "chia yi":"chiayi",
  "chiang mai thailand":"chiang mai",
  "chiang rai thailand":"chiang rai",
  "chiayi taiwan":"chiayi",
  "chiba japan":"chiba",
  "chihuahua chihuahua":"chihuahua",
  "chili":"chile",
  "chiyoda tokyo":"chiyoda",
  "choibalsan mongolia":"choibalsan",
  "chong qing":"chongqing",
  "chongjin north korea":"chongjin",
  "chongqing china":"chongqing",
  "chotieborsch":"chotebor",
  "christchurch new zealand":"christchurch",
  "chula vista california":"chula vista",
  "chuo tokyo":"chuo",
  "chystiakove":"torez",
  "cill mocheallog":"kilmallock",
  "cill orglain":"killorglin",
  "ciudad de asuncion":"asuncion",
  "ciudad de bogota":"bogota",
  "ciudad de brasilia":"brasilia",
  "ciudad de buenos aires":"buenos aires",
  "ciudad de caracas":"caracas",
  "ciudad de guatemala de la asuncion":"guatemala",
  "ciudad de la paz":"la paz",
  "ciudad de la plata":"la plata",
  "ciudad de lima":"lima",
  "ciudad de managua":"managua",
  "ciudad de medellin":"medellin",
  "ciudad de mendoza":"mendoza",
  "ciudad de montevideo":"montevideo",
  "ciudad de montreal":"montreal",
  "ciudad de quito":"quito",
  "ciudad de saint cruz de la sierra":"saint cruz de la sierra",
  "ciudad de saint salvador":"saint salvador",
  "ciudad de santiago de chile":"santiago",
  "ciudad de tegucigalpa":"tegucigalpa",
  "ciudad de toronto":"toronto",
  "ciudad de valparaiso":"valparaiso",
  "ciudad de vancouver":"vancouver",
  "ciudad victoria tamaulipas":"ciudad victoria",
  "clark county nevada":"clark",
  "clarmont ferrand":"clermont ferrand",
  "cleveland ohio":"cleveland",
  "coffs harbor":"coffs harbour",
  "coffs harbour new south wales":"coffs harbour",
  "colima colima":"colima",
  "collier county florida":"collier",
  "collin county texas":"collin",
  "coloane macau":"coloane",
  "colombo sri lanka":"colombo",
  "commonwealth of dominica":"dominica",
  "commonwealth of the bahamas":"bahamas",
  "comuna de antofagasta":"antofagasta",
  "comuna de concepcion":"concepcion",
  "comuna de santiago":"santiago",
  "comuna de temuco":"temuco",
  "comuna de valparaiso":"valparaiso",
  "conakri":"conakry",
  "condado de allegheny":"allegheny",
  "condado de bronx":"bronx",
  "condado de broward":"broward",
  "condado de contra costa":"contra costa",
  "condado de cuyahoga":"cuyahoga",
  "condado de el paso":"el paso",
  "condado de fairfax":"fairfax",
  "condado de fort bend":"fort bend",
  "condado de hennepin":"hennepin",
  "condado de honolulu":"honolulu",
  "condado de mchenry":"mchenry",
  "condado de mecklenburg":"mecklenburg",
  "condado de miami dade":"miami dade",
  "condado de monmouth":"monmouth",
  "condado de palm beach":"palm beach",
  "condado de passaic":"passaic",
  "condado de riverside":"riverside",
  "condado de sacramento":"sacramento",
  "condado de saint bernardino":"saint bernardino",
  "condado de saint clara":"saint clara",
  "condado de salt lake":"salt lake",
  "condado de westchester":"westchester",
  "condado de williamson":"williamson",
  "contra costa county california":"contra costa",
  "cook county illinois":"cook",
  "cookislands":"cook islands",
  "cooperative republic of guyana":"guyana",
  "corona california":"corona",
  "cotai macau":"cotai",
  "cotyaeum":"kutahya",
  "county of allegheny":"allegheny",
  "county of bronx":"bronx",
  "county of broward":"broward",
  "county of contra costa":"contra costa",
  "county of cuyahoga":"cuyahoga",
  "county of dallas":"dallas",
  "county of dupage":"dupage",
  "county of el paso":"el paso",
  "county of fairfax":"fairfax",
  "county of fort bend":"fort bend",
  "county of hennepin":"hennepin",
  "county of honolulu":"honolulu",
  "county of los angeles":"los angeles",
  "county of maricopa":"maricopa",
  "county of mchenry":"mchenry",
  "county of mecklenburg":"mecklenburg",
  "county of miami dade":"miami dade",
  "county of monmouth":"monmouth",
  "county of palm beach":"palm beach",
  "county of passaic":"passaic",
  "county of riverside":"riverside",
  "county of sacramento":"sacramento",
  "county of saint bernardino":"saint bernardino",
  "county of saint clara":"saint clara",
  "county of saint diego":"saint diego",
  "county of salt lake":"salt lake",
  "county of tarrant":"tarrant",
  "county of westchester":"westchester",
  "county of williamson":"williamson",
  "crevillente":"crevillent",
  "crughywel":"crickhowell",
  "cuiaba mato grosso":"cuiaba",
  "cuideru":"cudillero",
  "curitiba parana":"curitiba",
  "cuyahoga county ohio":"cuyahoga",
  "cythera":"kythira",
  "da lat vietnam":"da lat",
  "da lian":"dalian",
  "da nang vietnam":"da nang",
  "dae jeon":"daejeon",
  "daegu south korea":"daegu",
  "daejeon south korea":"daejeon",
  "dahawarah":"dahouara",
  "dail bheitidh":"dalbeattie",
  "dail chait":"dalkeith",
  "dakota del north":"north dakota",
  "dakota del south":"south dakota",
  "dallas county texas":"dallas",
  "dallas texas":"dallas",
  "damna":"dahme",
  "daqash":"degache",
  "dar al baida":"casablanca",
  "darkhan mongolia":"darkhan",
  "darvaza":"darwaza",
  "darwin australia":"darwin",
  "darwin northern territory":"darwin",
  "davao philippines":"davao",
  "dawhah":"doha",
  "dayarb najm":"diarb negm",
  "dededo guam":"dededo",
  "deir ez zour":"deir ez zor",
  "delhi india":"delhi",
  "denpasar indonesia":"denpasar",
  "denton county texas":"denton",
  "denver colorado":"denver",
  "departamento de amambay":"amambay",
  "departamento de antioquia":"antioquia",
  "departamento de apurimac":"apurimac",
  "departamento de arauca":"arauca",
  "departamento de artigas":"artigas",
  "departamento de atlantico":"atlantico",
  "departamento de atlantida":"atlantida",
  "departamento de ayacucho":"ayacucho",
  "departamento de beni":"beni",
  "departamento de boaco":"boaco",
  "departamento de boqueron":"boqueron",
  "departamento de boyaca":"boyaca",
  "departamento de caaguazu":"caaguazu",
  "departamento de caazapa":"caazapa",
  "departamento de callao":"callao",
  "departamento de canelones":"canelones",
  "departamento de canindeyu":"canindeyu",
  "departamento de caqueta":"caqueta",
  "departamento de carazo":"carazo",
  "departamento de cauca":"cauca",
  "departamento de cerro square":"cerro square",
  "departamento de cesar":"cesar",
  "departamento de chimaltenango":"chimaltenango",
  "departamento de chinandega":"chinandega",
  "departamento de chiquimula":"chiquimula",
  "departamento de choco":"choco",
  "departamento de choluteca":"choluteca",
  "departamento de chontales":"chontales",
  "departamento de cochabamba":"cochabamba",
  "departamento de comayagua":"comayagua",
  "departamento de copan":"copan",
  "departamento de cordillera":"cordillera",
  "departamento de cortes":"cortes",
  "departamento de cundinamarca":"cundinamarca",
  "departamento de cusco":"cusco",
  "departamento de durazno":"durazno",
  "departamento de el paraiso":"el paraiso",
  "departamento de el progreso":"el progreso",
  "departamento de escuintla":"escuintla",
  "departamento de esteli":"esteli",
  "departamento de francisco morazan":"francisco morazan",
  "departamento de gracias a dios":"gracias a dios",
  "departamento de guainia":"guainia",
  "departamento de guaira":"guaira",
  "departamento de guaviare":"guaviare",
  "departamento de huancavelica":"huancavelica",
  "departamento de huehuetenango":"huehuetenango",
  "departamento de huila":"huila",
  "departamento de intibuca":"intibuca",
  "departamento de itapua":"itapua",
  "departamento de izabal":"izabal",
  "departamento de jinotega":"jinotega",
  "departamento de junin":"junin",
  "departamento de jutiapa":"jutiapa",
  "departamento de la guajira":"guajira",
  "departamento de lavalleja":"lavalleja",
  "departamento de lempira":"lempira",
  "departamento de madriz":"madriz",
  "departamento de maldonado":"maldonado",
  "departamento de managua":"managua",
  "departamento de masaya":"masaya",
  "departamento de matagalpa":"matagalpa",
  "departamento de montevideo":"montevideo",
  "departamento de moquegua":"moquegua",
  "departamento de narino":"narino",
  "departamento de neembucu":"neembucu",
  "departamento de ocotepeque":"ocotepeque",
  "departamento de olancho":"olancho",
  "departamento de oruro":"oruro",
  "departamento de pando":"pando",
  "departamento de paraguari":"paraguari",
  "departamento de paysandu":"paysandu",
  "departamento de peten":"peten",
  "departamento de piura":"piura",
  "departamento de potosi":"potosi",
  "departamento de presidente hayes":"presidente hayes",
  "departamento de putumayo":"putumayo",
  "departamento de quetzaltenango":"quetzaltenango",
  "departamento de quiche":"quiche",
  "departamento de quindio":"quindio",
  "departamento de retalhuleu":"retalhuleu",
  "departamento de rio saint juan":"rio saint juan",
  "departamento de risaralda":"risaralda",
  "departamento de rivas":"rivas",
  "departamento de rivera":"rivera",
  "departamento de rocha":"rocha",
  "departamento de sacatepequez":"sacatepequez",
  "departamento de saint andres y providencia":"saint andres and providencia",
  "departamento de salto":"salto",
  "departamento de solola":"solola",
  "departamento de soriano":"soriano",
  "departamento de suchitepequez":"suchitepequez",
  "departamento de tacna":"tacna",
  "departamento de tacuarembo":"tacuarembo",
  "departamento de tarija":"tarija",
  "departamento de tolima":"tolima",
  "departamento de totonicapan":"totonicapan",
  "departamento de treinta y tres":"treinta y tres",
  "departamento de ucayali":"ucayali",
  "departamento de vaupes":"vaupes",
  "departamento de vichada":"vichada",
  "departamento de yoro":"yoro",
  "departamento de zacapa":"zacapa",
  "dermwas":"dayr mawas",
  "dernah":"derna",
  "derweze":"darwaza",
  "devonport tasmania":"devonport",
  "dhaka bangladesh":"dhaka",
  "dharan nepal":"dharan",
  "dibba al baya":"dibba",
  "dicsoszentmarton":"tarnaveni",
  "didush murad":"didouche mourad",
  "dignano":"vodnjan",
  "dikirmis":"dekernes",
  "dili east timor":"dili",
  "dili timor east":"dili",
  "dimashq ash sham":"damascus",
  "dimnat":"demnate",
  "diredawa":"dire dawa",
  "distrito de columbia":"district of columbia",
  "diwaniya":"diwaniyah",
  "djijelli":"jijel",
  "djimma":"jimma",
  "djogja":"yogyakarta",
  "dobong seoul":"dobong",
  "dobrisch":"dobris",
  "dobrylug":"doberlug kirchhain",
  "dodekanisa":"dodecanese",
  "dominicaanse republiek":"dominican",
  "dominion of canada":"canada",
  "dong du cheon":"dongducheon",
  "dong guan":"dongguan",
  "dongdaemun seoul":"dongdaemun",
  "dongguan china":"dongguan",
  "dongjak seoul":"dongjak",
  "dorylaeum":"eskisehir",
  "dumbea new caledonia":"dumbea",
  "dun barr":"dunbar",
  "dun maonmhui":"dunmanway",
  "dundee scotland":"dundee",
  "dunedin new zealand":"dunedin",
  "dunqula":"dongola",
  "dupage county illinois":"dupage",
  "durango durango":"durango",
  "durham england":"durham",
  "duval county florida":"duval",
  "dux":"duchcov",
  "dzerzhynsk":"toretsk",
  "dzyarzhynsk":"dzerzhinsk",
  "east baton rouge parish louisiana":"east baton rouge",
  "easttimor":"east timor",
  "ebeye marshall":"ebeye",
  "eboracum":"york",
  "edogawa tokyo":"edogawa",
  "egernforde":"eckernforde",
  "egina":"aegina",
  "egri palanka":"kriva palanka",
  "eibenschitz":"ivancice",
  "eilath":"eilat",
  "eisenmarkt":"hunedoara",
  "eizariya":"al eizariya",
  "el ayoun":"laayoune",
  "el bireh":"al bireh",
  "el facher":"el fasher",
  "el fayoum":"faiyum",
  "el minya":"minya",
  "el paso county texas":"el paso",
  "el paso texas":"el paso",
  "elesd":"alesd",
  "elisabethstadt":"dumbraveni",
  "elizavetgrad":"kropyvnytskyi",
  "elk grove california":"elk grove",
  "equador":"ecuador",
  "er riyad":"riyadh",
  "erdenet mongolia":"erdenet",
  "eski qirim":"staryi krym",
  "esperance western australia":"esperance",
  "estado anzoategui":"anzoategui",
  "estado apure":"apure",
  "estado aragua":"aragua",
  "estado barinas":"barinas",
  "estado carabobo":"carabobo",
  "estado cojedes":"cojedes",
  "estado da bahia":"bahia",
  "estado da paraiba":"paraiba",
  "estado de arizona":"arizona",
  "estado de baja california":"baja california",
  "estado de california":"california",
  "estado de chiapas":"chiapas",
  "estado de coahuila":"coahuila",
  "estado de colima":"colima",
  "estado de colorado":"colorado",
  "estado de florida":"florida",
  "estado de guanajuato":"guanajuato",
  "estado de hidalgo":"hidalgo",
  "estado de mato grosso":"mato grosso",
  "estado de mato grosso do south":"mato grosso do south",
  "estado de michoacan":"michoacan",
  "estado de morelos":"morelos",
  "estado de nevada":"nevada",
  "estado de nueva york":"new york",
  "estado de oaxaca":"oaxaca",
  "estado de pernambuco":"pernambuco",
  "estado de queretaro":"queretaro",
  "estado de saint catarina":"saint catarina",
  "estado de sergipe":"sergipe",
  "estado de sonora":"sonora",
  "estado de tamaulipas":"tamaulipas",
  "estado de texas":"texas",
  "estado de zacatecas":"zacatecas",
  "estado delta amacuro":"delta amacuro",
  "estado do acre":"acre",
  "estado do amapa":"amapa",
  "estado do maranhao":"maranhao",
  "estado do piaui":"piaui",
  "estado falcon":"falcon",
  "estado la guaira":"la guaira",
  "estado lara":"lara",
  "estado libre asociado de puerto rico":"puerto rico",
  "estado libre y soberano de chiapas":"chiapas",
  "estado libre y soberano de guerrero":"guerrero",
  "estado libre y soberano de jalisco":"jalisco",
  "estado libre y soberano de mexico":"state of mexico",
  "estado libre y soberano de michoacan":"michoacan",
  "estado libre y soberano de nuevo leon":"nuevo leon",
  "estado libre y soberano de oaxaca":"oaxaca",
  "estado libre y soberano de puebla":"puebla",
  "estado libre y soberano de sinaloa":"sinaloa",
  "estado libre y soberano de sonora":"sonora",
  "estado libre y soberano de veracruz":"veracruz",
  "estado libre y soberano de yucatan":"yucatan",
  "estado miranda":"miranda",
  "estado monagas":"monagas",
  "estado nueva esparta":"nueva esparta",
  "estado plurinacional de bolivia":"bolivia",
  "estado portuguesa":"portuguesa",
  "estado tachira":"tachira",
  "estado vargas":"la guaira",
  "estado yaracuy":"yaracuy",
  "estado zulia":"zulia",
  "estados unidos da america":"united states",
  "estados unidos de america":"united states",
  "etats unis damerique":"united states",
  "euboia":"euboea",
  "eugene oregon":"eugene",
  "eunpyeong seoul":"eunpyeong",
  "ewa beach hawaii":"ewa beach",
  "exin":"kcynia",
  "faaa french polynesia":"faaa",
  "fadiouth":"joal fadiouth",
  "fairfax county virginia":"fairfax",
  "faisalabad pakistan":"faisalabad",
  "fakaofo tokelau":"fakaofo",
  "faleula samoa":"faleula",
  "farjiwah":"ferdjioua",
  "farnanah":"fernana",
  "farrais":"forres",
  "faryanah":"feriana",
  "fasana":"fazana",
  "fayid":"fayed",
  "federal capital territory":"abuja",
  "federation of saint christopher and nevis":"saint kitts and nevis",
  "federative republic of brazil":"brazil",
  "felek":"avrig",
  "fguig":"figuig",
  "fianona":"plomin",
  "fienna":"vienna",
  "fiiq":"fiq",
  "fkarinah":"fkirina",
  "florianopolis saint catarina":"florianopolis",
  "flying fish cove christmas island":"flying fish cove",
  "fo shan":"foshan",
  "fogarasch":"fagaras",
  "fontana california":"fontana",
  "fort bend county texas":"fort bend",
  "fort lauderdale florida":"fort lauderdale",
  "fort worth texas":"fort worth",
  "fortaleza ceara":"fortaleza",
  "foshan china":"foshan",
  "frankstadt":"frenstat pod radhostem",
  "freiwaldau":"jesenik",
  "fremont california":"fremont",
  "frenchpolynesia":"french polynesia",
  "friedek mistek":"frydek mistek",
  "fuar shruth":"coldstream",
  "fuku oka":"fukuoka",
  "fuku shima":"fukushima",
  "fuku yama":"fukuyama",
  "fukuoka japan":"fukuoka",
  "fulton county georgia":"fulton",
  "funa bashi":"funabashi",
  "funafuti tuvalu":"funafuti",
  "fusanah":"foussana",
  "fushanah":"fouchana",
  "fuvahmulah maldives":"fuvahmulah",
  "fuwa":"fuwwah",
  "gadaref":"gedaref",
  "gadarif":"gedaref",
  "galgoc":"hlohovec",
  "galkayo":"galkacyo",
  "gallabat":"galabat",
  "galle sri lanka":"galle",
  "gallesano":"galizana",
  "gangbuk seoul":"gangbuk",
  "gangdong seoul":"gangdong",
  "gangnam seoul":"gangnam",
  "gangseo seoul":"gangseo",
  "garapan northern mariana":"garapan",
  "garden grove california":"garden grove",
  "garland texas":"garland",
  "garsif":"guercif",
  "gawurdak":"magdanly",
  "gaza city":"gaza",
  "gazandjyk":"bereket",
  "geelong vic":"geelong",
  "geelong victoria":"geelong",
  "geo je":"geoje",
  "geok tepe":"gokdepe",
  "george town malaysia":"george",
  "geraldton western australia":"geraldton",
  "germanicia":"kahramanmaras",
  "geumcheon seoul":"geumcheon",
  "ghamrasin":"ghomrassen",
  "ghanadah":"ghenada",
  "ghannush":"ghannouch",
  "ghardimaw":"ghardimaou",
  "gherian":"gharyan",
  "gilbert arizona":"gilbert",
  "gim hae":"gimhae",
  "gim po":"gimpo",
  "ginza tokyo":"ginza",
  "gitschin":"jicin",
  "gizo solomon":"gizo",
  "gleann arma":"glenarm",
  "go yang":"goyang",
  "goding":"hodonin",
  "goiania goias":"goiania",
  "gold coast qld":"gold coast",
  "gold coast queensland":"gold coast",
  "goldcoast":"gold coast",
  "gollub":"golub dobrzyn",
  "goroka papua new guinea":"goroka",
  "gottesberg":"boguszow gorce",
  "goyang south korea":"goyang",
  "grand prairie texas":"grand prairie",
  "grand rapids michigan":"grand rapids",
  "gravenstein":"graasten",
  "greensboro north carolina":"greensboro",
  "groden":"val gardena",
  "grottau":"hradek nad nisou",
  "grozisco":"sonnenwalde",
  "guaire":"gorey",
  "guangzhou china":"guangzhou",
  "guarulhos saint paulo":"guarulhos",
  "guayana":"guyana",
  "guelmin":"guelmim",
  "gui lin":"guilin",
  "gui yang":"guiyang",
  "gujranwala pakistan":"gujranwala",
  "gun po":"gunpo",
  "guro seoul":"guro",
  "gwa cheon":"gwacheon",
  "gwanak seoul":"gwanak",
  "gwang ju":"gwangju",
  "gwang myeong":"gwangmyeong",
  "gwangjin seoul":"gwangjin",
  "gwangju south korea":"gwangju",
  "gyanafalva":"jennersdorf",
  "ha er bin":"harbin",
  "habirah":"hebira",
  "hachi oji":"hachioji",
  "haffuz":"haffouz",
  "hagatna guam":"hagatna",
  "hai kou":"haikou",
  "hajab al uyun":"hajeb el ayoun",
  "hakupu niue":"hakupu",
  "hama matsu":"hamamatsu",
  "hamhag":"hawick",
  "hamhung north korea":"hamhung",
  "hamilton new zealand":"hamilton",
  "hammah buziyan":"hama bouziane",
  "hammam susah":"hammam sousse",
  "hana hawaii":"hana",
  "hangzhou china":"hangzhou",
  "hanoi vietnam":"hanoi",
  "hanshir tumghani":"hanchir toumghani",
  "harajuku tokyo":"harajuku",
  "harawah":"harawa",
  "harris county texas":"harris",
  "hasi al farid":"hassi el ferid",
  "hassake":"hasaka",
  "hastings new zealand":"hastings",
  "hat yai thailand":"hat yai",
  "hatszeg":"hateg",
  "havai":"hawaii",
  "haveluloto tonga":"haveluloto",
  "hawai":"hawaii",
  "hawasa":"hawassa",
  "haydarah":"haidra",
  "hayingen":"hayange",
  "haynasch":"ainazi",
  "hazawah":"hazoua",
  "he fei":"hefei",
  "he yuan":"heyuan",
  "hefa":"haifa",
  "heldsdorf":"halchiu",
  "heltau":"cisnadie",
  "henderson nevada":"henderson",
  "hennepin county minnesota":"hennepin",
  "herat afghanistan":"herat",
  "hervey bay queensland":"hervey bay",
  "herzlia":"herzliya",
  "hevron":"hebron",
  "hialeah florida":"hialeah",
  "hierosolyma":"jerusalem",
  "hikutavake niue":"hikutavake",
  "hime ji":"himeji",
  "hira kata":"hirakata",
  "hiro shima":"hiroshima",
  "hiroshima japan":"hiroshima",
  "ho chi minh vietnam":"ho chi minh",
  "hobart tas":"hobart",
  "hobart tasmania":"hobart",
  "hochiminh":"ho chi minh",
  "hohenmauth":"vysoke myto",
  "hohenstadt":"zabreh",
  "holics":"holic",
  "holitz":"holice",
  "holleschau":"holesov",
  "honiara solomon":"honiara",
  "honigberg":"harman",
  "honolulu county hawaii":"honolulu",
  "horitz":"horice",
  "horowitz":"horovice",
  "houston texas":"houston",
  "hsinchu taiwan":"hsinchu",
  "hu he hao te":"hohhot",
  "hudaidah":"hodeidah",
  "hue vietnam":"hue",
  "hulhumale maldives":"hulhumale",
  "hultschin":"hlucin",
  "humra":"humera",
  "hunndaidh":"huntly",
  "huntington beach california":"huntington beach",
  "huntsville alabama":"huntsville",
  "hyderabad india":"hyderabad",
  "hyderabad pakistan":"hyderabad",
  "i cheon":"icheon",
  "iaci":"acireale",
  "ibn ziyad":"ibn ziad",
  "ichi kawa":"ichikawa",
  "ichi nomiya":"ichinomiya",
  "idra":"hydra",
  "ifran":"ifrane",
  "ihnasiya":"ihnasya",
  "ikebukuro tokyo":"ikebukuro",
  "ile de paques":"easter",
  "ile ibinu":"benin city",
  "ilhas baamas":"bahamas",
  "ilili american samoa":"ilili",
  "illichivsk":"chornomorsk",
  "in cheon":"incheon",
  "inbhir eighe":"eyemouth",
  "inbhir gharbhain":"girvan",
  "inbhir irbhinn":"irvine",
  "inbhir losaidh":"lossiemouth",
  "incheon south korea":"incheon",
  "incoronata":"kornat",
  "indianapolis indiana":"indianapolis",
  "indore india":"indore",
  "ipoh malaysia":"ipoh",
  "irving texas":"irving",
  "isangel vanuatu":"isangel",
  "isla del principe eduardo":"prince edward island",
  "islamabad pakistan":"islamabad",
  "islas bahamas":"bahamas",
  "istip":"stip",
  "itabashi tokyo":"itabashi",
  "ivatsevichy":"ivacevichi",
  "izbat al burj":"izbat el burg",
  "jaar":"ja ar",
  "jabal allah khamisi":"djeballah khemissi",
  "jablunkau":"jablunkov",
  "jacksonville florida":"jacksonville",
  "jadaliyan":"jedelienne",
  "jaffna sri lanka":"jaffna",
  "jaipur india":"jaipur",
  "jakarta indonesia":"jakarta",
  "jalalabad afghanistan":"jalalabad",
  "jalalabat":"jalal abad",
  "jaluit marshall":"jaluit",
  "jammal":"jemmal",
  "jarotschin":"jarocin",
  "jauer":"jawor",
  "jeon ju":"jeonju",
  "jersey city new jersey":"jersey",
  "ji nan":"jinan",
  "jiang men":"jiangmen",
  "jidd hafs":"jidhafs",
  "jie yang":"jieyang",
  "jilmah":"jilma",
  "jima":"jimma",
  "jimnah":"jemna",
  "jin ju":"jinju",
  "jirja":"girga",
  "jizah":"giza",
  "joao pessoa paraiba":"joao pessoa",
  "johor bahru malaysia":"johor bahru",
  "johorbahru":"johor bahru",
  "jongno seoul":"jongno",
  "jounie":"jounieh",
  "jrada":"jerada",
  "juhaynah":"juhayna",
  "jungnang seoul":"jungnang",
  "jurong east singapore":"jurong east",
  "jurong west singapore":"jurong west",
  "kabarole":"fort portal",
  "kabes":"gabes",
  "kabul afghanistan":"kabul",
  "kafr ad dawwar":"kafr el dawar",
  "kafr al battikh":"kafr el battikh",
  "kafr el shaikh":"kafr el sheikh",
  "kafr sad":"kafr saad",
  "kago shima":"kagoshima",
  "kailua kona hawaii":"kailua kona",
  "kaiseri":"kayseri",
  "kalabshah":"kalabsha",
  "kalakhang maynila":"metro manila",
  "kalawa":"calau",
  "kale i sultaniye":"canakkale",
  "kalgoorlie western australia":"kalgoorlie",
  "kaliub":"qalyub",
  "kalkilya":"qalqilya",
  "kamenets podolsk":"kamianets podilskyi",
  "kamjenc":"kamenz",
  "kamloops british columbia":"kamloops",
  "kampot cambodia":"kampot",
  "kampuchea":"cambodia",
  "kana zawa":"kanazawa",
  "kanada":"canada",
  "kandahar afghanistan":"kandahar",
  "kandy sri lanka":"kandy",
  "kanpur india":"kanpur",
  "kaohsiung taiwan":"kaohsiung",
  "kapaa hawaii":"kapaa",
  "karachi pakistan":"karachi",
  "karasubazar":"bilohirsk",
  "karbalaa":"karbala",
  "kardho":"qardho",
  "karkelbeck":"karkle",
  "karthoum":"khartoum",
  "kasfarit":"kasfareet",
  "katherine northern territory":"katherine",
  "kathmandu nepal":"kathmandu",
  "katsushika tokyo":"katsushika",
  "kattenhofen":"cattenom",
  "kawa goe":"kawagoe",
  "kawa guchi":"kawaguchi",
  "kawa saki":"kawasaki",
  "kawasaki japan":"kawasaki",
  "kawm umbu":"kom ombo",
  "keaau hawaii":"keaau",
  "keelung taiwan":"keelung",
  "kegel":"keila",
  "kep cambodia":"kep",
  "kermanchah":"kermanshah",
  "kevevara":"kovin",
  "khartoum bahri":"khartoum north",
  "khasab":"khassab",
  "khnifrah":"khenifra",
  "khon kaen thailand":"khon kaen",
  "khulna bangladesh":"khulna",
  "kili marshall":"kili",
  "kimbe papua new guinea":"kimbe",
  "king county washington":"king",
  "kingston norfolk":"kingston",
  "kinsasa":"kinshasa",
  "kirakira solomon":"kirakira",
  "kiralyhelmec":"kralovsky chlmec",
  "kirdasah":"kirdasa",
  "kitakyushu japan":"kitakyushu",
  "kleinkopisch":"copsa mica",
  "knoxville tennessee":"knoxville",
  "ko be":"kobe",
  "kobe japan":"kobe",
  "kokopo papua new guinea":"kokopo",
  "kolkata india":"kolkata",
  "kolonia micronesia":"kolonia",
  "kommunarsk":"alchevsk",
  "kone new caledonia":"kone",
  "koniah":"konya",
  "koniginhof":"dvur kralove nad labem",
  "konitz":"chojnice",
  "koprulu":"veles",
  "koror palau":"koror",
  "kostanai":"kostanay",
  "kota kinabalu malaysia":"kota kinabalu",
  "kotakinabalu":"kota kinabalu",
  "koto tokyo":"koto",
  "kotonou":"cotonou",
  "koumassi":"kumasi",
  "koutonou":"cotonou",
  "kowloon hong kong":"kowloon",
  "koysinjaq":"koy sanjaq",
  "kralup":"kralupy nad vltavou",
  "krasnoarmiisk":"pokrovsk",
  "krasnodon":"sorokyne",
  "kremennaya":"kreminna",
  "kretingen":"kretinga",
  "kronstadt romania":"brasov",
  "krummhubel":"karpacz",
  "kruschwitz":"kruszwica",
  "kuala belait brunei":"kuala belait",
  "kuala lumpur malaysia":"kuala lumpur",
  "kuching malaysia":"kuching",
  "kuma moto":"kumamoto",
  "kun ming":"kunming",
  "kunduz afghanistan":"kunduz",
  "kura shiki":"kurashiki",
  "kuria muria":"hallaniyat",
  "kut al amara":"kut",
  "kutahia":"kutahya",
  "kwun tong hong kong":"kwun tong",
  "kyo to":"kyoto",
  "kyoto japan":"kyoto",
  "la sa":"lhasa",
  "labasa fiji":"labasa",
  "lae papua new guinea":"lae",
  "lahore pakistan":"lahore",
  "lakepa niue":"lakepa",
  "lamsan":"lamsane",
  "lamtah":"lamta",
  "langenbielau":"bielawa",
  "langenols":"olszyna",
  "laredo texas":"laredo",
  "las pinas metro manila":"las pinas",
  "las pinas philippines":"las pinas",
  "las vegas nevada":"las vegas",
  "lauban":"luban",
  "launceston tas":"launceston",
  "launceston tasmania":"launceston",
  "lautoka fiji":"lautoka",
  "ledetsch":"ledec nad sazavou",
  "lefkas":"lefkada",
  "leipnik":"lipnik nad becvou",
  "lemotges":"limoges",
  "leone american samoa":"leone",
  "leulumoega samoa":"leulumoega",
  "lexington kentucky":"lexington",
  "li jiang":"lijiang",
  "limnos":"lemnos",
  "lincoln england":"lincoln",
  "lisichansk":"lysychansk",
  "llambed":"lampeter",
  "llanandras":"presteigne",
  "lobositz":"lovosice",
  "locarbaidh":"lockerbie",
  "londinium":"london",
  "longfort":"longford",
  "lorda":"lourdes",
  "los angeles california":"los angeles",
  "los angeles county california":"los angeles",
  "lothringen":"lorraine",
  "luang prabang laos":"luang prabang",
  "luben":"lubin",
  "lubij":"lobau",
  "lucknow india":"lucknow",
  "luganville vanuatu":"luganville",
  "luhacowitz":"luhacovice",
  "lungsod ng caloocan":"caloocan",
  "lungsod ng cebu":"cebu",
  "lungsod ng davao":"davao",
  "lungsod ng las pinas":"las pinas",
  "lungsod ng makati":"makati",
  "lungsod ng malabon":"malabon",
  "lungsod ng mandaluyong":"mandaluyong",
  "lungsod ng marikina":"marikina",
  "lungsod ng maynila":"manila",
  "lungsod ng muntinlupa":"muntinlupa",
  "lungsod ng navotas":"navotas",
  "lungsod ng paranaque":"paranaque",
  "lungsod ng pasay":"pasay",
  "lungsod ng pasig":"pasig",
  "lungsod ng quezon":"quezon",
  "lungsod ng taguig":"taguig",
  "lungsod ng valenzuela":"valenzuela",
  "lussingrande":"veli losinj",
  "lussinpiccolo":"mali losinj",
  "lyksborg":"glucksburg",
  "maan":"ma an",
  "macapa amapa":"macapa",
  "maceio alagoas":"maceio",
  "mackay queensland":"mackay",
  "madang papua new guinea":"madang",
  "madaniyn":"medenine",
  "madinat al kuwait":"kuwait city",
  "madinat as sadat":"sadat city",
  "madison wisconsin":"madison",
  "mae bashi":"maebashi",
  "mafrak":"mafraq",
  "maghaghah":"maghagha",
  "mahina french polynesia":"mahina",
  "mahon":"mao",
  "mahrisch krumau":"moravsky krumlov",
  "mahrisch schonberg":"sumperk",
  "mahrisch trubau":"moravska trebova",
  "mahrisch weisskirchen":"hranice",
  "mahruqah":"mahruqa",
  "mahweet":"mahwit",
  "maighean ratha":"mountrath",
  "mainistir laoise":"abbeyleix",
  "majaz al bab":"medjez el bab",
  "majaz amar":"medjez amar",
  "majil bil abbas":"mejel bel abbes",
  "majuro marshall":"majuro",
  "makassar indonesia":"makassar",
  "makati metro manila":"makati",
  "makati philippines":"makati",
  "makka al mukarramah":"mecca",
  "maktar":"makthar",
  "malabon metro manila":"malabon",
  "malacca malaysia":"malacca",
  "malacka":"malacky",
  "male maldives":"male",
  "maliana east timor":"maliana",
  "mallulish":"malloulech",
  "manamah":"manama",
  "manaus amazonas":"manaus",
  "mancomunidad de dominica":"dominica",
  "mancomunidad de las bahamas":"bahamas",
  "mancunium":"manchester",
  "mandalay myanmar":"mandalay",
  "mandaluyong metro manila":"mandaluyong",
  "mangaia cook":"mangaia",
  "mangilao guam":"mangilao",
  "manila philippines":"manila",
  "manubah":"manouba",
  "manuf":"menouf",
  "manzil al habib":"menzel habib",
  "manzil bu zayyan":"menzel bouzaiene",
  "manzil tamim":"menzel temime",
  "mao ming":"maoming",
  "mapo seoul":"mapo",
  "maqale":"mekelle",
  "maradah":"marada",
  "marburgo":"maribor",
  "maricopa county arizona":"maricopa",
  "marikina metro manila":"marikina",
  "marith":"mareth",
  "marklissa":"lesna",
  "marosujvar":"ocna mures",
  "marwanah":"merouana",
  "masakin":"msaken",
  "mashtul as suq":"mashtul el souq",
  "masud bu jaryu":"messaoud boudjeriou",
  "mata utu wallis and futuna":"mata utu",
  "matavera cook":"matavera",
  "matmatah":"matmata",
  "matmatah al jadidah":"nouvelle matmata",
  "matsu do":"matsudo",
  "matsu yama":"matsuyama",
  "mawlamyine myanmar":"mawlamyine",
  "maydun":"midoun",
  "mayt ghamr":"mit ghamr",
  "mazaka":"kayseri",
  "mchenry county illinois":"mchenry",
  "mecklenburg county north carolina":"mecklenburg",
  "medan indonesia":"medan",
  "megisti":"kastellorizo",
  "meguro tokyo":"meguro",
  "mekeok palau":"mekeok",
  "melada":"molat",
  "melbourne vic":"melbourne",
  "melbourne victoria":"melbourne",
  "meleda":"mljet",
  "melneraggen":"melnrage",
  "memphis tennessee":"memphis",
  "mensk":"minsk",
  "mersina":"mersin",
  "mesa arizona":"mesa",
  "messico":"mexico",
  "mestghanem":"mostaganem",
  "miami dade county florida":"miami dade",
  "miami florida":"miami",
  "miaoli taiwan":"miaoli",
  "miava":"myjava",
  "mildura victoria":"mildura",
  "minato tokyo":"minato",
  "minuf":"menouf",
  "minya al qamh":"minya el qamh",
  "miskiyanah":"meskiana",
  "mitswa":"massawa",
  "miya zaki":"miyazaki",
  "modesto california":"modesto",
  "mofad":"moffat",
  "mok po":"mokpo",
  "monmouth county new jersey":"monmouth",
  "mont dore new caledonia":"mont dore",
  "monywa myanmar":"monywa",
  "moreno valley california":"moreno valley",
  "mori oka":"morioka",
  "moron mongolia":"moron",
  "morter":"murter",
  "moscfa":"moscow",
  "mount gambier south australia":"mount gambier",
  "mount hagen papua new guinea":"mount hagen",
  "mountgambier":"mount gambier",
  "mountisa":"mount isa",
  "msallatah":"msallata",
  "mua tonga":"mua",
  "muang lao":"laos",
  "mubarak al kabir":"mubarak al kabeer",
  "mueang thai":"thailand",
  "muileann cearr":"mullingar",
  "muknin":"moknine",
  "multan pakistan":"multan",
  "mumbai india":"mumbai",
  "munchengratz":"mnichovo hradiste",
  "municipio de belo horizonte":"belo horizonte",
  "municipio de saint paulo":"saint paulo",
  "muntinlupa metro manila":"muntinlupa",
  "muntinlupa philippines":"muntinlupa",
  "murnaq":"mornag",
  "murnaqiyah":"mornaguia",
  "murriali":"monreale",
  "murzak":"murzuq",
  "murzuk":"murzuq",
  "mustaganem":"mostaganem",
  "na ha":"naha",
  "nabulus":"nablus",
  "nadi fiji":"nadi",
  "nadur":"nador",
  "nafazah":"nefza",
  "naga no":"nagano",
  "naga saki":"nagasaki",
  "nago ya":"nagoya",
  "nagoya japan":"nagoya",
  "nagpur india":"nagpur",
  "nagymegyer":"velky meder",
  "nagysurany":"surany",
  "nagyszalonta":"salonta",
  "nagytapolcsany":"topolcany",
  "naj hammadi":"nag hammadi",
  "nakano tokyo":"nakano",
  "nakel":"naklo nad notecia",
  "nakhon ratchasima thailand":"nakhon ratchasima",
  "nampho":"nampo",
  "nampo north korea":"nampo",
  "nan chang":"nanchang",
  "nan jing":"nanjing",
  "nan ning":"nanning",
  "nanaimo british columbia":"nanaimo",
  "nanjing china":"nanjing",
  "nanumea tuvalu":"nanumea",
  "napier new zealand":"napier",
  "naqadah":"naqada",
  "naqamte":"nekemte",
  "nashville tennessee":"nashville",
  "nasiriya":"nasiriyah",
  "nasmah":"nesma",
  "nasr allah":"nasrallah",
  "nasr an nubah":"nasr el nuba",
  "nassau county new york":"nassau",
  "naszod":"nasaud",
  "natal rio grande do north":"natal",
  "natzeret":"nazareth",
  "navapolack":"novopolotsk",
  "navotas metro manila":"navotas",
  "naypyidaw myanmar":"naypyidaw",
  "neftezavodsk":"seyidi",
  "negombo sri lanka":"negombo",
  "neiafu tonga":"neiafu",
  "neidin":"kenmare",
  "nelson new zealand":"nelson",
  "nerima tokyo":"nerima",
  "nesselsdorf":"koprivnice",
  "neu mexiko":"new mexico",
  "neubad":"saulkrasti",
  "neubreisach":"neuf brisach",
  "neumarktl":"trzic",
  "neupaka":"nova paka",
  "neurode":"nowa ruda",
  "nevrokop":"gotse delchev",
  "new delhi india":"new delhi",
  "new orleans louisiana":"new orleans",
  "new plymouth new zealand":"new plymouth",
  "new south wales australia":"new south wales",
  "new tai pei":"new taipei",
  "new taipei taiwan":"new taipei",
  "new territories hong kong":"new territories",
  "new york new york":"new york",
  "newcaledonia":"new caledonia",
  "newcastle new south wales":"newcastle",
  "newcastle nsw":"newcastle",
  "newport news virginia":"newport news",
  "newport wales":"newport",
  "newzealand":"new zealand",
  "ngaraard palau":"ngaraard",
  "ngatangiia cook":"ngatangiia",
  "ngerulmud palau":"ngerulmud",
  "nha trang vietnam":"nha trang",
  "nhulunbuy northern territory":"nhulunbuy",
  "nidden":"nida",
  "nordkarolina":"north carolina",
  "norsup vanuatu":"norsup",
  "north las vegas nevada":"north las vegas",
  "northkorea":"north korea",
  "noumea new caledonia":"noumea",
  "nova escocia":"nova scotia",
  "novo brunswick":"new brunswick",
  "novo hampshire":"new hampshire",
  "nowon seoul":"nowon",
  "nqaws":"ngaous",
  "nueva guatemala de la asuncion":"guatemala",
  "nuku alofa tonga":"nuku alofa",
  "nukunonu tokelau":"nukunonu",
  "nuuuli american samoa":"nuuuli",
  "o saka":"osaka",
  "oaxaca oaxaca":"oaxaca",
  "obair lobhair":"aberlour",
  "obair pheallaidh":"aberfeldy",
  "oberehnheim":"obernai",
  "obok":"obock",
  "ocean view hawaii":"ocean view",
  "oceanside california":"oceanside",
  "odaiba tokyo":"odaiba",
  "oilean chiarrai":"castleisland",
  "oka yama":"okayama",
  "oka zaki":"okazaki",
  "opcine":"opicina",
  "orange new south wales":"orange",
  "orchard singapore":"orchard",
  "ordenes":"ordes",
  "oriental republic of uruguay":"uruguay",
  "orjonikidzeabad":"vahdat",
  "orlando florida":"orlando",
  "orleans parish louisiana":"orleans",
  "oromiyeh":"urmia",
  "oroszvar":"rusovce",
  "osaka japan":"osaka",
  "ossero":"osor",
  "ostrau":"ostrava",
  "ota tokyo":"ota",
  "otura":"stara tura",
  "oubari":"ubari",
  "overland park kansas":"overland park",
  "ovieu":"oviedo",
  "oxford england":"oxford",
  "oxnard california":"oxnard",
  "pa ju":"paju",
  "paea french polynesia":"paea",
  "pago pago american samoa":"pago pago",
  "pahoa hawaii":"pahoa",
  "paia hawaii":"paia",
  "paita new caledonia":"paita",
  "pakse laos":"pakse",
  "palembang indonesia":"palembang",
  "palikir micronesia":"palikir",
  "palm beach county florida":"palm beach",
  "palmas tocantins":"palmas",
  "palmerston north new zealand":"palmerston north",
  "palmerston northern territory":"palmerston",
  "palmerstonnorth":"palmerston north",
  "pandrof":"parndorf",
  "papara french polynesia":"papara",
  "papuanewguinea":"papua new guinea",
  "paraguai":"paraguay",
  "paranaque metro manila":"paranaque",
  "paranaque philippines":"paranaque",
  "paro bhutan":"paro",
  "pasay metro manila":"pasay",
  "pasig metro manila":"pasig",
  "pasig philippines":"pasig",
  "passaic county new jersey":"passaic",
  "pateros metro manila":"pateros",
  "pathein myanmar":"pathein",
  "pattaya thailand":"pattaya",
  "paxos":"paxi",
  "pekanbaru indonesia":"pekanbaru",
  "pembroke pines florida":"pembroke pines",
  "penang malaysia":"penang",
  "penjikent":"panjakent",
  "perasto":"perast",
  "perlepe":"prilep",
  "perovsk":"kyzylorda",
  "perpinha":"perpignan",
  "perth australia":"perth",
  "perth scotland":"perth",
  "perth western australia":"perth",
  "perwelk":"pervalka",
  "peshawar pakistan":"peshawar",
  "petah tiqwa":"petah tikva",
  /* 以色列希伯來音譯（2026-12-29 Audino 例）：原文 Petaẖ Tiqva、
     HaMerkaz，反查英文 Petah Tikva、Center District（norm=central）；
     同類 HaTzafon=North District、HaDarom=South District */
  "petah tiqva":"petah tikva","hamerkaz":"central",
  "hatzafon":"north","hadarom":"south",
  "petaling jaya malaysia":"petaling jaya",
  "petroschen":"petrosani",
  "pfatten":"vadena",
  "phikwe":"selebi phikwe",
  "philadelphia pennsylvania":"philadelphia",
  "phnom penh cambodia":"phnom penh",
  "phoenix arizona":"phoenix",
  "phuentsholing bhutan":"phuentsholing",
  "phuket thailand":"phuket",
  "pilgrams":"pelhrimov",
  "pima county arizona":"pima",
  "pinal county arizona":"pinal",
  "pinellas county florida":"pinellas",
  "pingvellir":"thingvellir",
  "pirae french polynesia":"pirae",
  "piskitelep":"simeria",
  "pivdenne":"yuzhne",
  "plano texas":"plano",
  "pleschen":"pleszew",
  "plurinational state of bolivia":"bolivia",
  "po cheon":"pocheon",
  "po hang":"pohang",
  "pokhara nepal":"pokhara",
  "politschka":"policka",
  "polkwitz":"polkowice",
  "poltoratsk":"ashgabat",
  "polwe":"polva",
  "ponta negra":"pointe noire",
  "pontypwl":"pontypool",
  "port lyautey":"kenitra",
  "porthedland":"pt hedland",
  "portmacquarie":"pt macquarie",
  "portmoresby":"pt moresby",
  "porto alegre rio grande do south":"porto alegre",
  "porto velho rondonia":"porto velho",
  "prachatitz":"prachatice",
  "prathet thai":"thailand",
  "preil":"preila",
  "pridnestrovie":"transnistria",
  "proskuriv":"khmelnytskyi",
  "province of alberta":"alberta",
  "province of british columbia":"british columbia",
  "province of manitoba":"manitoba",
  "province of new brunswick":"new brunswick",
  "province of newfoundland and labrador":"newfoundland and labrador",
  "province of nova scotia":"nova scotia",
  "province of ontario":"ontario",
  "province of prince edward":"prince edward island",
  "province of quebec":"quebec",
  "province of saskatchewan":"saskatchewan",
  "provincia de alajuela":"alajuela",
  "provincia de artemisa":"artemisa",
  "provincia de azuay":"azuay",
  "provincia de camaguey":"camaguey",
  "provincia de canar":"canar",
  "provincia de carchi":"carchi",
  "provincia de cartago":"cartago",
  "provincia de chaco":"chaco",
  "provincia de chimborazo":"chimborazo",
  "provincia de chiriqui":"chiriqui",
  "provincia de chubut":"chubut",
  "provincia de ciego de avila":"ciego de avila",
  "provincia de cienfuegos":"cienfuegos",
  "provincia de cocle":"cocle",
  "provincia de corrientes":"corrientes",
  "provincia de cotopaxi":"cotopaxi",
  "provincia de darien":"darien",
  "provincia de el oro":"el oro",
  "provincia de esmeraldas":"esmeraldas",
  "provincia de galapagos":"galapagos",
  "provincia de granma":"granma",
  "provincia de guanacaste":"guanacaste",
  "provincia de guantanamo":"guantanamo",
  "provincia de guayas":"guayas",
  "provincia de guna yala":"guna yala",
  "provincia de heredia":"heredia",
  "provincia de herrera":"herrera",
  "provincia de holguin":"holguin",
  "provincia de imbabura":"imbabura",
  "provincia de la altagracia":"la altagracia",
  "provincia de la habana":"havana",
  "provincia de la pampa":"la pampa",
  "provincia de la romana":"la romana",
  "provincia de la vega":"la vega",
  "provincia de las tunas":"las tunas",
  "provincia de limon":"limon",
  "provincia de loja":"loja",
  "provincia de manabi":"manabi",
  "provincia de matanzas":"matanzas",
  "provincia de mayabeque":"mayabeque",
  "provincia de misiones":"misiones",
  "provincia de morona santiago":"morona santiago",
  "provincia de napo":"napo",
  "provincia de neuquen":"neuquen",
  "provincia de orellana":"orellana",
  "provincia de panama":"panama",
  "provincia de pastaza":"pastaza",
  "provincia de pichincha":"pichincha",
  "provincia de puntarenas":"puntarenas",
  "provincia de saint cristobal":"saint cristobal",
  "provincia de saint domingo de los tsachilas":"saint domingo de los tsachilas",
  "provincia de saint elena":"saint elena",
  "provincia de saint pedro de macoris":"saint pedro de macoris",
  "provincia de samana":"samana",
  "provincia de sancti spiritus":"sancti spiritus",
  "provincia de santiago de cuba":"santiago de cuba",
  "provincia de sucumbios":"sucumbios",
  "provincia de tungurahua":"tungurahua",
  "provincia de veraguas":"veraguas",
  "provincia de villa clara":"villa clara",
  "provincia de zamora chinchipe":"zamora chinchipe",
  "przelautsch":"prelouc",
  "pt augusta south australia":"pt augusta",
  "pt lincoln south australia":"pt lincoln",
  "pt macquarie new south wales":"pt macquarie",
  "pt moresby papua new guinea":"pt moresby",
  "pt pirie south australia":"pt pirie",
  "pt vila vanuatu":"pt vila",
  "punaauia french polynesia":"punaauia",
  "punakha bhutan":"punakha",
  "pune india":"pune",
  "pyeong taek":"pyeongtaek",
  "pyongyang north korea":"pyongyang",
  "qacha nek":"qacha south nek",
  "qalat al andalus":"kalaat el andalous",
  "qallalah":"guellala",
  "qalma":"guelma",
  "qalqilyah":"qalqilya",
  "qamislo":"qamishli",
  "qammart":"gammarth",
  "qararam quqah":"grarem gouga",
  "qasantina":"constantine",
  "qasr hilal":"ksar hellal",
  "qasr sbahi":"ksar sbahi",
  "qatabah":"qa tabah",
  "qing dao":"qingdao",
  "qing yuan":"qingyuan",
  "qsaybat al madyuni":"ksibet el mediouni",
  "qsaybat susah":"ksibet sousse",
  "qubillat":"goubellat",
  "queensland australia":"queensland",
  "quetta pakistan":"quetta",
  "quezon metro manila":"quezon",
  "quezon philippines":"quezon",
  "qum":"qom",
  "qundar":"kondar",
  "qurayat":"qurayyat",
  "qurbah":"korba",
  "qurumbaliyah":"grombalia",
  "qusur as saf":"ksour essef",
  "quy nhon vietnam":"quy nhon",
  "rabianah":"rabiana",
  "radis":"rades",
  "ragusa vecchia":"cavtat",
  "rajshahi bangladesh":"rajshahi",
  "rakiraki fiji":"rakiraki",
  "rakka":"raqqa",
  "rakonitz":"rakovnik",
  "ramadah":"remada",
  "ramle":"ramla",
  "rancho cucamonga california":"rancho cucamonga",
  "ras al uyun":"ras el aioun",
  "ras sudr":"ras sidr",
  "rasienie":"raseiniai",
  "rath luirc":"charleville",
  "raudnitz":"roudnice nad labem",
  "rawalpindi pakistan":"rawalpindi",
  "recife pernambuco":"recife",
  "region de arequipa":"arequipa",
  "region de arica y parinacota":"arica and parinacota",
  "region de ayacucho":"ayacucho",
  "region de aysen del general carlos ibanez del campo":"aysen",
  "region de cajamarca":"cajamarca",
  "region de coquimbo":"coquimbo",
  "region de cusco":"cusco",
  "region de huancavelica":"huancavelica",
  "region de huanuco":"huanuco",
  "region de junin":"junin",
  "region de la araucania":"araucania",
  "region de lambayeque":"lambayeque",
  "region de magallanes y de la antartica chilena":"magallanes",
  "region de moquegua":"moquegua",
  "region de piura":"piura",
  "region de puno":"puno",
  "region de tacna":"tacna",
  "region de tarapaca":"tarapaca",
  "region de tumbes":"tumbes",
  "region de ucayali":"ucayali",
  "region del biobio":"biobio",
  "reichenweier":"riquewihr",
  "reps":"rupea",
  "republic of argentina":"argentina",
  "republic of bolivia":"bolivia",
  "republic of chile":"chile",
  "republic of colombia":"colombia",
  "republic of costa rica":"costa rica",
  "republic of cuba":"cuba",
  "republic of ecuador":"ecuador",
  "republic of el salvador":"el salvador",
  "republic of guatemala":"guatemala",
  "republic of haiti":"haiti",
  "republic of honduras":"honduras",
  "republic of nicaragua":"nicaragua",
  "republic of panama":"panama",
  "republic of paraguay":"paraguay",
  "republic of peru":"peru",
  "republic of suriname":"suriname",
  "republic of trinidad and tobago":"trinidad and tobago",
  "republica argentina":"argentina",
  "republica bolivariana de venezuela":"venezuela",
  "republica de chile":"chile",
  "republica de colombia":"colombia",
  "republica de costa rica":"costa rica",
  "republica de cuba":"cuba",
  "republica de el salvador":"el salvador",
  "republica de guatemala":"guatemala",
  "republica de haiti":"haiti",
  "republica de honduras":"honduras",
  "republica de nicaragua":"nicaragua",
  "republica de panama":"panama",
  "republica federativa do brasil":"brazil",
  "republica oriental del uruguay":"uruguay",
  "republiek suriname":"suriname",
  "republik haiti":"haiti",
  "republique argentine":"argentina",
  "republique federative du bresil":"brazil",
  "reschitz":"resita",
  "rhufain":"rome",
  "ribeseya":"ribadesella",
  "rio branco acre":"rio branco",
  "risani":"rissani",
  "risano":"risan",
  "ritten":"renon",
  "riverside county california":"riverside",
  "rockhampton queensland":"rockhampton",
  "roppongi tokyo":"roppongi",
  "rossitz":"rosice",
  "rotorua new zealand":"rotorua",
  "rubezhnoe":"rubizhne",
  "rugenwalde":"darlowo",
  "ruwais":"ar ruays",
  "sabbioncello":"peljesac",
  "sabratah":"sabratha",
  "sachsisch regen":"reghin",
  "sacramento california":"sacramento",
  "sacramento county california":"sacramento",
  "saduwaykish":"sedouikech",
  "safajah":"safaga",
  "safotu samoa":"safotu",
  "sahil salim":"sahel selim",
  "sahlin":"sahline",
  "sai kung hong kong":"sai kung",
  "sai tama":"saitama",
  "saint ana california":"saint ana",
  "saint antonio texas":"saint antonio",
  "saint bernardino california":"saint bernardino",
  "saint bernardino county california":"saint bernardino",
  "saint clara county california":"saint clara",
  "saint clarita california":"saint clarita",
  "saint cristovao east nevis":"saint kitts and nevis",
  "saint diego county california":"saint diego",
  "saint esteve":"saint etienne",
  "saint johns county florida":"saint johns",
  "saint johns newfoundland and labrador":"saint johns",
  "saint juan de puerto rico":"saint juan",
  "saint juan metro manila":"saint juan",
  "saint luis maranhao":"saint luis",
  "saint tammany parish louisiana":"saint tammany",
  "saint ubes":"setubal",
  "saint vicente east granadinas":"saint vincent and the grenadines",
  "saipan northern mariana":"saipan",
  "saitama japan":"saitama",
  "sakai japan":"sakai",
  "sakkara":"saqqara",
  "salcraig":"selkirk",
  "salelologa samoa":"salelologa",
  "salinas california":"salinas",
  "salisburg":"mazsalaca",
  "sallawah annunah":"sellaoua announa",
  "salt lake county utah":"salt lake",
  "salvore":"savudrija",
  "samannoud":"samannud",
  "samarraa":"samarra",
  "samawa":"samawah",
  "samothraki":"samothrace",
  "samsoun":"samsun",
  "sanandadj":"sanandaj",
  "sandkrug":"smiltyne",
  "sangenjo":"sanxenxo",
  "sansego":"susak",
  "sapporo japan":"sapporo",
  "saqqarah":"saqqara",
  "saqultah":"sakolta",
  "sarabyum":"sarabium",
  "sarasota county florida":"sarasota",
  "sariasiya":"sariosiyo",
  "sarntal":"sarentino",
  "sathmar":"satu mare",
  "sattat":"settat",
  "savannakhet laos":"savannakhet",
  "savolax":"savonia",
  "sawakin":"suakin",
  "sayyadah":"sayada",
  "sbitlah":"sbeitla",
  "schlan":"slany",
  "schreiberhau":"szklarska poreba",
  "schrimm":"srem",
  "schroda":"sroda wielkopolska",
  "schubin":"szubin",
  "schwarzort":"juodkrante",
  "schwetz":"swiecie",
  "scottsdale arizona":"scottsdale",
  "seattle washington":"seattle",
  "sebasteia":"sivas",
  "seidenberg":"zawidow",
  "selebi pikwe":"selebi phikwe",
  "seltschan":"sedlcany",
  "selve":"silba",
  "semarang indonesia":"semarang",
  "semil":"semily",
  "sendai japan":"sendai",
  "seocho seoul":"seocho",
  "seodaemun seoul":"seodaemun",
  "seongbuk seoul":"seongbuk",
  "seongdong seoul":"seongdong",
  "seongnam south korea":"seongnam",
  "seoul south korea":"seoul",
  "sepahan":"isfahan",
  "serdica":"sofia",
  "seria brunei":"seria",
  "sesana":"sezana",
  "sesljan":"sistiana",
  "setagaya tokyo":"setagaya",
  "sevlus":"vynohradiv",
  "seyun":"sayun",
  "sfaks":"sfax",
  "sha tin hong kong":"sha tin",
  "shabwa":"shabwah",
  "shah alam malaysia":"shah alam",
  "shahhat":"shahat",
  "shalqum al id":"chelgoum laid",
  "sham shui po hong kong":"sham shui po",
  "shamurah":"chemora",
  "shan tou":"shantou",
  "shan wei":"shanwei",
  "shang hai":"shanghai",
  "shanghai china":"shanghai",
  "sharardah":"cherarda",
  "shariqah":"sharjah",
  "sharshal":"cherchell",
  "shebin el kom":"shibin el kom",
  "shen zhen":"shenzhen",
  "shenzhen china":"shenzhen",
  "shepparton victoria":"shepparton",
  "shibin al qanater":"shibin el kanater",
  "shibuya tokyo":"shibuya",
  "shinagawa tokyo":"shinagawa",
  "shinjuku tokyo":"shinjuku",
  "shishawah":"chichaoua",
  "shizu oka":"shizuoka",
  "shurban":"chourbane",
  "si heung":"siheung",
  "siem reap cambodia":"siem reap",
  "sigatoka fiji":"sigatoka",
  "sigave wallis and futuna":"sigave",
  "sighnaghi":"signagi",
  "sihanoukville cambodia":"sihanoukville",
  "sinuiju north korea":"sinuiju",
  "sissano":"sisan",
  "siyut":"assiut",
  "skikdah":"skikda",
  "smilten":"smiltene",
  "sogorb":"segorbe",
  "solomonislands":"solomon islands",
  "songpa seoul":"songpa",
  "soueida":"suwayda",
  "souhag":"sohag",
  "soussa":"sousse",
  "sra wartan":"sra ouertane",
  "srok khmer":"cambodia",
  "stanimaka":"asenovgrad",
  "starkenbach":"jilemnice",
  "starobelsk":"starobilsk",
  "state of alabama":"alabama",
  "state of alaska":"alaska",
  "state of arizona":"arizona",
  "state of arkansas":"arkansas",
  "state of california":"california",
  "state of colorado":"colorado",
  "state of connecticut":"connecticut",
  "state of delaware":"delaware",
  "state of florida":"florida",
  "state of hawaii":"hawaii",
  "state of idaho":"idaho",
  "state of illinois":"illinois",
  "state of indiana":"indiana",
  "state of iowa":"iowa",
  "state of kansas":"kansas",
  "state of kentucky":"kentucky",
  "state of louisiana":"louisiana",
  "state of maine":"maine",
  "state of maryland":"maryland",
  "state of michigan":"michigan",
  "state of minnesota":"minnesota",
  "state of mississippi":"mississippi",
  "state of missouri":"missouri",
  "state of montana":"montana",
  "state of nebraska":"nebraska",
  "state of nevada":"nevada",
  "state of new hampshire":"new hampshire",
  "state of new jersey":"new jersey",
  "state of new mexico":"new mexico",
  "state of north carolina":"north carolina",
  "state of north dakota":"north dakota",
  "state of ohio":"ohio",
  "state of oklahoma":"oklahoma",
  "state of oregon":"oregon",
  "state of south carolina":"south carolina",
  "state of south dakota":"south dakota",
  "state of tennessee":"tennessee",
  "state of texas":"texas",
  "state of utah":"utah",
  "state of vermont":"vermont",
  "state of west virginia":"west virginia",
  "state of wisconsin":"wisconsin",
  "state of wyoming":"wyoming",
  "stati uniti damerica":"united states",
  "stein schonau":"kamenicky senov",
  "stolpmunde":"ustka",
  "stomfa":"stupava",
  "strakonitz":"strakonice",
  "strelno":"strzelno",
  "su won":"suwon",
  "suai east timor":"suai",
  "sudkarolina":"south carolina",
  "suginami tokyo":"suginami",
  "sulug":"saluk",
  "sumida tokyo":"sumida",
  "sumusta":"samasta",
  "sun cheon":"suncheon",
  "sunshine coast queensland":"sunshine coast",
  "sunshinecoast":"sunshine coast",
  "suq al ahad":"souk lahad",
  "suq al jadid":"souk jedid",
  "suq naman":"souk naaman",
  "surabaya indonesia":"surabaya",
  "surat india":"surat",
  "surat thani thailand":"surat thani",
  "surfersparadise":"surfers paradise",
  "surra man raa":"samarra",
  "suva fiji":"suva",
  "suways":"suez",
  "suwon south korea":"suwon",
  "suzhou china":"suzhou",
  "svatovo":"svatove",
  "sverdlovsk ukraine":"dovzhansk",
  "sydney new south wales":"sydney",
  "sydney nsw":"sydney",
  "sylhet bangladesh":"sylhet",
  "syrte":"sirte",
  "szakolca":"skalica",
  "szelistye":"saliste",
  "szendro":"smederevo",
  "szenice":"senica",
  "szepsi":"moldava nad bodvou",
  "szered":"sered",
  "szilagysomlyo":"simleu silvaniei",
  "tabris":"tabriz",
  "tabulbah":"teboulba",
  "taburbah":"tebourba",
  "tabursuq":"teboursouk",
  "tacoma washington":"tacoma",
  "taez":"taiz",
  "tafileh":"tafilah",
  "taghardait":"ghardaia",
  "taguig metro manila":"taguig",
  "taguig philippines":"taguig",
  "tai po hong kong":"tai po",
  "tai yuan":"taiyuan",
  "taiarapu french polynesia":"taiarapu",
  "taichung taiwan":"taichung",
  "tainan taiwan":"tainan",
  "taipa macau":"taipa",
  "taipei taiwan":"taipei",
  "tajananat":"tadjenanet",
  "tajirwin":"tajerouine",
  "taka matsu":"takamatsu",
  "taka saki":"takasaki",
  "talmatsch":"talmaciu",
  "tamaghzah":"tameghza",
  "tamasah":"tmassa",
  "tamay al amdidi":"tamay el amdidi",
  "tamiyah":"tamiya",
  "tamlukah":"tamlouka",
  "tampa florida":"tampa",
  "tampines singapore":"tampines",
  "tamuning guam":"tamuning",
  "tamworth new south wales":"tamworth",
  "tanah melayu":"malaysia",
  "tangipahoa parish louisiana":"tangipahoa",
  "tannwald":"tanvald",
  "taoyuan taiwan":"taoyuan",
  "tarawa kiribati":"tarawa",
  "tarrant county texas":"tarrant",
  "tartlau":"prejmer",
  "taslica":"pljevlja",
  "tasmania australia":"tasmania",
  "tastur":"testour",
  "taunggyi myanmar":"taunggyi",
  "tauranga new zealand":"tauranga",
  "taurmina":"taormina",
  "tawargha":"tawergha",
  "tawnat":"taounate",
  "tazah":"taza",
  "tazult":"tazoult",
  "tbessa":"tebessa",
  "teaoraereke kiribati":"teaoraereke",
  "teresina piaui":"teresina",
  "terra nova east labrador":"newfoundland and labrador",
  "terranova pausania":"olbia",
  "terranova y labrador":"newfoundland and labrador",
  "territorio de yukon":"yukon",
  "territorios del noroeste":"northwest territories",
  "territorios do noroeste":"northwest territories",
  "thakhek laos":"thakhek",
  "thanh pho can tho":"can tho",
  "thanh pho da nang":"da nang",
  "thanh pho ha noi":"hanoi",
  "thanh pho ho chi minh":"ho chi minh",
  "thanh pho hue":"hue",
  "thebenneudorf":"devinska nova ves",
  "thimphu bhutan":"thimphu",
  "thomsons falls":"nyahururu",
  "thu dau mot vietnam":"thu dau mot",
  "thunder bay ontario":"thunder bay",
  "ti ji":"tiji",
  "tian jin":"tianjin",
  "tianjin china":"tianjin",
  "tibar":"thibar",
  "tilimsen":"tlemcen",
  "tinerhir":"tinghir",
  "tischnowitz":"tisnov",
  "titikaveka cook":"titikaveka",
  "tiyart":"tiaret",
  "tizi uzu":"tizi ouzou",
  "tkut":"tkout",
  "tlaxcala tlaxcala":"tlaxcala",
  "tlemsen":"tlemcen",
  "tofol micronesia":"tofol",
  "tokoro zawa":"tokorozawa",
  "toku shima":"tokushima",
  "tokyo japan":"tokyo",
  "tokyo to":"tokyo",
  "tolmino":"tolmin",
  "toluca estado de mexico":"toluca",
  "tong yeong":"tongyeong",
  "toowoomba queensland":"toowoomba",
  "toshima tokyo":"toshima",
  "townsville qld":"townsville",
  "townsville queensland":"townsville",
  "toya ma":"toyama",
  "toyo hashi":"toyohashi",
  "tra mhor":"tramore",
  "traghan":"traghen",
  "trapezounda":"trabzon",
  "traralgon victoria":"traralgon",
  "travis county texas":"travis",
  "trincomalee sri lanka":"trincomalee",
  "trinidad east tobago":"trinidad and tobago",
  "trinidad und tobago":"trinidad and tobago",
  "tsargrad":"istanbul",
  "tsiurupynsk":"oleshky",
  "tsuen wan hong kong":"tsuen wan",
  "tuasivi samoa":"tuasivi",
  "tubrouk":"tobruk",
  "tuchel":"tuchola",
  "tucson arizona":"tucson",
  "tuen mun hong kong":"tuen mun",
  "tukrah":"tukra",
  "tulach mhor":"tullamore",
  "tulkarem":"tulkarm",
  "tulmaythah":"tolmeita",
  "tulsa oklahoma":"tulsa",
  "turkheim":"turckheim",
  "turra":"turriff",
  "tuzah":"touza",
  "tveria":"tiberias",
  "tzia":"kea",
  "ubon ratchathani thailand":"ubon ratchathani",
  "udon thani thailand":"udon thani",
  "ueno tokyo":"ueno",
  "ugliano":"ugljan",
  "ui jeong bu":"uijeongbu",
  "ui wang":"uiwang",
  "uige":"uig",
  "ujda":"oujda",
  "ujman":"ajman",
  "ulaanbaatar mongolia":"ulaanbaatar",
  "ulbo":"olib",
  "ulsan south korea":"ulsan",
  "ulverstone tasmania":"ulverstone",
  "um durman":"omdurman",
  "umm al arayis":"moulares",
  "umm al qaywayn":"umm al quwain",
  "unie":"unije",
  "united mexican states":"mexico",
  "united states of america":"united states",
  "uqsur":"luxor",
  "uruguai":"uruguay",
  "ushuaia tierra del fuego":"ushuaia",
  "uswan":"aswan",
  "utsu nomiya":"utsunomiya",
  "vacoas":"vacoas phoenix",
  "vaiaku tuvalu":"vaiaku",
  "vaini tonga":"vaini",
  "vaitogi american samoa":"vaitogi",
  "valenzuela metro manila":"valenzuela",
  "valenzuela philippines":"valenzuela",
  "velikovec":"volkermarkt",
  "verbo":"vrbove",
  "verebely":"vrable",
  "vereinigte staaten von amerika":"united states",
  "verenigde staten van amerika":"united states",
  "verteneglio":"brtonigla",
  "veszprim":"veszprem",
  "viang chan":"vientiane",
  "victoria australia":"victoria",
  "vientiane laos":"vientiane",
  "viet south":"vietnam",
  "vinh vietnam":"vinh",
  "vipacco":"vipava",
  "vitoria espirito saint":"vitoria",
  "volcano hawaii":"volcano",
  "vonjama":"voinjama",
  "vung tau vietnam":"vung tau",
  "waals brabant":"walloon brabant",
  "wadi al layl":"oued ellil",
  "wadi an natrun":"wadi el natrun",
  "wadi fraghah":"oued fragha",
  "wadi maliz":"oued meliz",
  "wadi raf":"ouedhref",
  "wadi uthmaniyah":"oued athmania",
  "wadi zanati":"oued zenati",
  "wagga wagga new south wales":"wagga wagga",
  "waharan":"oran",
  "waimea hawaii":"waimea",
  "waka yama":"wakayama",
  "wallachisch klobouk":"valasske klobouky",
  "wallachisch meseritsch":"valasske mezirici",
  "wargla":"ouargla",
  "warrnambool victoria":"warrnambool",
  "warthbrucken":"kolo",
  "washoe county nevada":"washoe",
  "waslatiyah":"oueslatia",
  "wayne county michigan":"wayne",
  "wellington aotearoa":"wellington",
  "wellington new zealand":"wellington",
  "weno micronesia":"weno",
  "west island cocos":"west island",
  "west nomiya":"nishinomiya",
  "westchester county new york":"westchester",
  "wewak papua new guinea":"wewak",
  "whyalla south australia":"whyalla",
  "wichita kansas":"wichita",
  "wilayah persekutuan kuala lumpur":"kuala lumpur",
  "williamson county texas":"williamson",
  "winchester england":"winchester",
  "winston salem north carolina":"winston salem",
  "wischau":"vyskov",
  "wisowitz":"vizovice",
  "wojerecy":"hoyerswerda",
  "wolkendorf":"vulcan",
  "wollongong new south wales":"wollongong",
  "wong tai sin hong kong":"wong tai sin",
  "wongrowitz":"wagrowiec",
  "wonsan north korea":"wonsan",
  "woodlands singapore":"woodlands",
  "worcester massachusetts":"worcester",
  "wotje marshall":"wotje",
  "wsetin":"vsetin",
  "wu han":"wuhan",
  "wuhan china":"wuhan",
  "xi ning":"xining",
  "xia men":"xiamen",
  "yaffa":"jaffa",
  "yama guchi":"yamaguchi",
  "yang jiang":"yangjiang",
  "yang ju":"yangju",
  "yangcheon seoul":"yangcheon",
  "yangon myanmar":"yangon",
  "yaren nauru":"yaren",
  "yathrib":"medina",
  "yau tsim mong hong kong":"yau tsim mong",
  "yellowknife northwest territories":"yellowknife",
  "yenakievo":"yenakiieve",
  "yeo su":"yeosu",
  "yeongdeungpo seoul":"yeongdeungpo",
  "yericho":"jericho",
  "yigo guam":"yigo",
  "yin chuan":"yinchuan",
  "yishun singapore":"yishun",
  "yogyakarta indonesia":"yogyakarta",
  "yoko hama":"yokohama",
  "yokohama japan":"yokohama",
  "yolotan":"yoloten",
  "yong in":"yongin",
  "yongin south korea":"yongin",
  "yongsan seoul":"yongsan",
  "yonkers new york":"yonkers",
  "york england":"york",
  "yuen long hong kong":"yuen long",
  "yusuf as siddiq":"yusuf el seddik",
  "zacatecas zacatecas":"zacatecas",
  "zagurah":"zagora",
  "zanush":"zanouch",
  "zaramdin":"zeramdine",
  "zawiyat susah":"zaouiet sousse",
  "zefat":"safed",
  "zeiden":"codlea",
  "zempelburg":"sepolno krajenskie",
  "zerka":"zarqa",
  "zgonik":"sgonico",
  "zhan jiang":"zhanjiang",
  "zhao qing":"zhaoqing",
  "zhengzhou china":"zhengzhou",
  "zhorjelc":"gorlitz",
  "zhu hai":"zhuhai",
  "zillah":"zella",
  "zirud yusuf":"ziroud youcef",
  "zly komorow":"senftenberg",
  "zuara":"zuwara",
  /* 2026-12-30 西→東 UTC-12→+14 系統掃描補充：各地格/屬格、
     行政區前後綴剝除後剩下的當地名形（Helsingin、Københavns、
     Warszawy、Prahy、Athinaion、Qahirah…）對上反查英文名；
     只收無歧義同一地點，不收 Victoria/San Jose/Valencia 等同名異地。
     Baker/Howland（UTC-12）等島名見 keepIsland 守衛，不與同名城鎮混配。 */
  "mat su":"matanuska susitna","greater vancouver":"metro vancouver",
  "distrito capital de bogota":"bogota","region metropolitana de santiago":"santiago",
  "outer hebrides":"western isles","helsingin":"helsinki",
  "espoon":"espoo","vantaan":"vantaa",
  "tampereen":"tampere","turun":"turku",
  "oulun":"oulu","jyvaskylan":"jyvaskyla",
  "kuopion":"kuopio","lahden":"lahti",
  "porin":"pori","vaasan":"vaasa",
  "joensuun":"joensuu","lappeenrannan":"lappeenranta",
  "hameenlinnan":"hameenlinna","rovaniemen":"rovaniemi",
  "seinajoen":"seinajoki","mikkelin":"mikkeli",
  "kotkan":"kotka",
  "porvoon":"porvoo","kokkolan":"kokkola",
  "hyvinkaan":"hyvinkaa","lohjan":"lohja",
  "jarvenpaan":"jarvenpaa","rauman":"rauma",
  "kajaanin":"kajaani","keravan":"kerava",
  "kobenhavns":"copenhagen","goteborgs":"gothenburg",
  "malmos":"malmo","uppsalas":"uppsala",
  "orebros":"ore bridge","linkopings":"linkoping",
  "helsingborgs":"helsingborg","norrkopings":"norrkoping",
  "lunds":"lund","umeas":"umea",
  "gavles":"gavle","karlstads":"karlstad",
  "vaxjos":"vaxjo","halmstads":"halmstad",
  "sundsvalls":"sundsvall","luleas":"lulea",
  "ostersunds":"ostersund","faluns":"falun",
  "kalmars":"kalmar","kristianstads":"kristianstad",
  "karlskronas":"karlskrona","skovdes":"skovde",
  "uddevallas":"uddevalla","landskronas":"landskrona",
  "varbergs":"varberg","reykjavikurborg":"reykjavik",
  "akureyrarbaer":"akureyri","kopavogsbaer":"kopavogur",
  "hafnarfjardarkaupstadur":"hafnarfjordur","torshavnar":"torshavn",
  "nuup":"nuuk","tallinna":"tallinn",
  "rigas":"riga","liepajas":"liepaja",
  "jelgavas":"jelgava","jurmalas":"jurmala",
  "warszawy":"warsaw","krakowa":"krakow",
  "lodzi":"lodz","gdanska":"gdansk",
  "poznania":"poznan","wroclawia":"wroclaw",
  "szczecina":"szczecin","bydgoszczy":"bydgoszcz",
  "lublina":"lublin","bialegostoku":"bialystok",
  "katowic":"katowice","gdyni":"gdynia",
  "czestochowy":"czestochowa","radomia":"radom",
  "sosnowca":"sosnowiec","torunia":"torun",
  "kielc":"kielce","gliwic":"gliwice",
  "zabrza":"zabrze","bytomia":"bytom",
  "olsztyna":"olsztyn","rzeszowa":"rzeszow",
  "rybnika":"rybnik","tychow":"tychy",
  "plocka":"plock","elblaga":"elblag",
  "opola":"opole","walbrzycha":"walbrzych",
  "wloclawka":"wloclawek","tarnowa":"tarnow",
  "chorzowa":"chorzow","kalisza":"kalisz",
  "koszalina":"koszalin","legnicy":"legnica",
  "grudziadza":"grudziadz","slupska":"slupsk",
  "konina":"konin","lubina":"lubin",
  "gniezna":"gniezno","stargardu":"stargard",
  "suwalk":"suwalki","glogowa":"glogow",
  "pabianic":"pabianice","leszna":"leszno",
  "zamoscia":"zamosc","lomzy":"lomza",
  "zyrardowa":"zyrardow","przemysla":"przemysl",
  "bedzina":"bedzin","zgierza":"zgierz",
  "swidnicy":"swidnica","piaseczna":"piaseczno",
  "myslowic":"myslowice","raciborza":"raciborz",
  "legionowa":"legionowo","ostroleki":"ostroleka",
  "wejherowa":"wejherowo","pulaw":"pulawy",
  "starachowic":"starachowice","rumii":"rumia",
  "kutna":"kutno","otwocka":"otwock",
  "pruszkowa":"pruszkow","prahy":"prague",
  "brna":"brno","ostravy":"ostrava",
  "plzne":"pilsen","olomouce":"olomouc",
  "liberce":"liberec","pardubic":"pardubice",
  "havirova":"havirov","zlina":"zlin",
  "kladna":"kladno","mostu":"most",
  "karvine":"karvina","opavy":"opava",
  "jihlavy":"jihlava","teplic":"teplice",
  "decina":"decin","chomutova":"chomutov",
  "prerova":"prerov","prostejova":"prostejov",
  "trebice":"trebic","trince":"trinec",
  "znojma":"znojmo",
  "pribrami":"pribram","chebu":"cheb",
  "orlove":"orlova","kromerize":"kromeriz",
  "vsetina":"vsetin","hodonina":"hodonin",
  "litomeric":"litomerice","sokolova":"sokolov",
  "krnova":"krnov","zatce":"zatec",
  "litvinova":"litvinov","loun":"louny",
  "berouna":"beroun","vyskova":"vyskov",
  "neratovic":"neratovice","breclavi":"breclav",
  "kadane":"kadan","strakonic":"strakonice",
  "pisku":"pisek","bohumina":"bohumin",
  "bratislavy":"bratislava","kosic":"kosice",
  "presova":"presov","ziliny":"zilina",
  "nitry":"nitra","trnavy":"trnava",
  "trencina":"trencin",
  "popradu":"poprad","prievidze":"prievidza",
  "zvolena":"zvolen","michaloviec":"michalovce",
  "komarna":"komarno","levic":"levice",
  "humenneho":"humenne","bardejova":"bardejov",
  "ruzomberka":"ruzomberok","piestan":"piestany",
  "topolcian":"topolcany","trebisova":"trebisov",
  "cadce":"cadca","partizanskeho":"partizanske",
  "hlohovca":"hlohovec","brezna":"brezno",
  "sniny":"snina","novych zamkov":"nove zamky",
  "stolichna obshtina":"sofia","sofia grad":"sofia",
  "tiranes":"tirana","athinaion":"athens",
  "thessalonikis":"thessaloniki","attikis":"attica",
  "kentrikis makedonias":"central macedonia","irakleiou":"heraklion",
  "larisis":"larissa","volou":"volos",
  "ioanninon":"ioannina","trikalon":"trikala",
  "chalkidas":"chalkida","serron":"serres",
  "xanthis":"xanthi","katerinis":"katerini",
  "agriniou":"agrinio","kalamatas":"kalamata",
  "kavalas":"kavala","chanion":"chania",
  "lamias":"lamia","komotinis":"komotini",
  "kerkyras":"corfu","rodou":"rhodes",
  "mytilinis":"mytilene","kalitheas":"kallithea",
  "glyfadas":"glyfada","erevani":"yerevan",
  "qahirah":"cairo","iskandariyah":"alexandria",
  "sib":"seeb","dalger":"algiers",
  "dannaba":"annaba","siem reab":"siem reap",
  "abu zaby":"abu dhabi","abu zabi":"abu dhabi",
  "melaka bersejarah":"malacca","iles loyaute":"loyalty",
  "province des iles loyaute":"loyalty",
  "quan 1":"district 1","quan 3":"district 3",
  "quan 4":"district 4","quan 5":"district 5",
  "quan 6":"district 6","quan 7":"district 7",
  "quan 8":"district 8","quan 10":"district 10",
  "quan 11":"district 11","quan 12":"district 12",
  "phuong 1":"ward 1","phuong 2":"ward 2",
  "phuong 3":"ward 3","phuong 4":"ward 4",
  "kiyev":"kyiv","pavlograd":"pavlohrad",
  "smela":"smila","chervonograd":"sheptytskyi",
  "gran caiman":"grand cayman",
  "pequeno caiman":"little cayman","caiman brac":"cayman brac",
  "ilhas caima":"cayman islands","ilhas caimaes":"cayman islands",
  "ilhas virgens britanicas":"british virgin islands","islas virgenes americanas":"us virgin islands",
  "ilhas virgens americanas":"us virgin islands","gran turca":"grand turk",
  "caicos south south":"south caicos","caicos south north":"north caicos",
  "caicos central":"central caicos","isla gran bahama":"grand bahama",
  "nueva providencia":"new providence","saint pedro y miquelon":"saint pierre and miquelon",
  "saint eustaquio":"saint eustatius","caribisch nederland":"caribbean netherlands",
  "la havane":"havana","ile de la tortue":"tortuga",
  "depatman no":"north","depatman sid":"south",
  "depatman lwes":"west","louest":"west",
  "departement du north":"north","departement du south":"south",
  "departement du west":"west","kuna yala":"guna yala",
  "autonoma de la costa caribe north":"north caribbean coast","autonoma de la costa caribe south":"south caribbean coast",
  "nacional":"national","dependencias federales":"federal dependencies",
  "aisen":"aysen","assuncao":"asuncion",
  "montevideu":"montevideo","porto principe":"pt au prince",
  "mineapolis":"minneapolis","nova jersei":"new jersey",
  "nova orleans":"new orleans","kangiqtiniq":"rankin inlet",
  "qamanituaq":"baker lake","qamanituuq":"baker lake",
  "metropolitana de saint paulo":"region of saint paulo","islas sandwich south south":"south sandwich",
  "isla south coco":"cocos island","comte de westmorland":"westmorland",
  "ile saint jean":"prince edward island","lago agrio":"nueva loja",
  "el coca":"puerto francisco de orellana","saint felipe de puerto plata":"pt plata",
  "isles of scilly":"scilly isles","anglo normandes":"channel islands",
  "spire":"speyer","wielkopolska":"greater poland",
  "slask":"silesia","podlasie":"podlachian",
  "mazowsze":"masovia","erlau":"eger",
  "meggyes":"medias","szeklerburg":"miercurea ciuc",
  "desch":"dej","szaszregen":"reghin",
  "strassburg am mieresch":"aiud","karansebesch":"caransebes",
  "rodi":"rhodes","evia":"euboea",
  "viotia":"boeotia","fthiotida":"phthiotis",
  "etoloakarnania":"aetolia acarnania","achaia":"achaea",
  "ilia":"elis","arkadia":"arcadia",
  "argolida":"argolis","korinthia":"corinthia",
  "lakonia":"laconia","messinia":"messenia",
  "ipiros":"epirus","makedonia":"macedonia",
  "thraki":"thrace","bergens":"bergen",
  "bruxelles capitale":"brussels capital","nimeguen":"nijmegen",
  "bellinzone":"bellinzona","delsberg":"delemont",
  "pruntrut":"porrentruy","iur cinn tra":"newry",
  "cul rathain":"coleraine","caerliwelydd":"carlisle",
  "ty ddewi":"saint davids","coit na drochaid":"coatbridge",
  "baile na h eaglais":"kirkwall","loch south madadh":"lochmaddy",
  "an leargaidh ghallda":"largs","cille phadruig uarach":"bearsden",
  "an nuadh bhaile":"newton mearns","baile eoin":"johnstone",
  "rinn friu":"renfrew","cill ma cholmaig":"kilmacolm",
  "gurraig":"gourock","inbhir chip":"inverkip",
  "cille bhrighde an iar":"west kilbride","dail ruigh":"dalry",
  "cill dabhinn":"kilwinning","baile steaphain":"stevenston",
  "srutheamhan":"strathaven","lannraig":"lanark",
  "carn thuathail":"carluke","bigear":"biggar",
  "done mikel":"saint mikel","shen gjergj":"saint gjergj",
  "praha 1":"prague 1","praha 2":"prague 2",
  "praha 3":"prague 3","praha 4":"prague 4",
  "praha 5":"prague 5","praha 6":"prague 6",
  "praha 7":"prague 7","praha 8":"prague 8",
  "praha 9":"prague 9","praha 10":"prague 10",
  "praha 11":"prague 11","praha 12":"prague 12",
  "praha 13":"prague 13","praha 14":"prague 14",
  "praha 15":"prague 15","praha 16":"prague 16",
  "praha 17":"prague 17","praha 18":"prague 18",
  "praha 19":"prague 19","praha 20":"prague 20",
  "praha 21":"prague 21","praha 22":"prague 22",
  "praha east":"prague east","praha west":"prague west",
  "kouvolan":"kouvola","kemin":"kemi",
  "tuusulan":"tuusula","nurmijarven":"nurmijarvi",
  "kirkkonummen":"kirkkonummi","sodertaljes":"sodertalje",
  "eskilstunas":"eskilstuna","tabys":"taby",
  "trollhattans":"trollhattan","borlanges":"borlange",
  "skellefteas":"skelleftea","lidingos":"lidingo",
  "motalas":"motala","oslos":"oslo",
  "trondheims":"trondheim","stavangers":"stavanger",
  "drammens":"drammen","fredrikstads":"fredrikstad",
  "kristiansands":"kristiansand","tromsos":"tromso",
  "sarpsborgs":"sarpsborg","skiens":"skien",
  "alesunds":"alesund","sandefjords":"sandefjord",
  "haugesunds":"haugesund","tonsbergs":"tonsberg",
  "porsgrunns":"porsgrunn","bodos":"bodo",
  "arendals":"arendal","hamars":"hamar",
  "larviks":"larvik","haldens":"halden",
  "odenses":"odense","aalborgs":"aalborg",
  "esbjergs":"esbjerg","koldings":"kolding",
  "vejles":"vejle","roskildes":"roskilde",
  "hernings":"herning","helsingors":"helsingor",
  "naestveds":"naestved","silkeborgs":"silkeborg",
  "fredericias":"fredericia","viborgs":"viborg",
  "koges":"koge","holstebros":"holste bridge",
  "slagelses":"slagelse","hillerods":"hillerod",
  "sonderborgs":"sonderborg","svendborgs":"svendborg",
  "frederikshavns":"frederikshavn","holbaeks":"holbaek",
  "mazeikiu":"mazeikiai","jonavos":"jonava",
  "kedainiu":"kedainiai","visagino":"visaginas",
  "ukmerges":"ukmerge","plunges":"plunge",
  "kretingos":"kretinga","silutes":"silute",
  "radviliskio":"radviliskis","druskininku":"druskinin kai",
  "rezeknes":"rezekne","valmieras":"valmiera",
  "ogres":"ogre","kuldigas":"kuldiga",
  "talsu":"talsi","dobeles":"dobele",
  "bauskas":"bauska","ludzas":"ludza",
  "kraslavas":"kraslava","aluksnes":"aluksne",
  "gulbenes":"gulbene","madonas":"madona",
  "aizkraukles":"aizkraukle","bielska bialej":"bielsko biala",
  "zielonej gory":"zielona gora","rudy slaskiej":"ruda slaska",
  "dabrowy gorniczej":"dabrowa gornicza","gorzowa wielkopolskiego":"gorzow wielkopolski",
  "jaworzna":"jaworzno","jastrzebia zdroju":"jastrzebie zdroj",
  "nowego sacza":"nowy sacz","jeleniej gory":"jelenia gora",
  "siedlec":"siedlce","pily":"pila",
  "ostrowa wielkopolskiego":"ostrow wielkopolski","siemianowic slaskich":"siemianowice slaskie",
  "zor":"zory","elku":"elk",
  "tomaszowa mazowieckiego":"tomaszow mazowiecki","chelma":"chelm",
  "mielca":"mielec","kedzierzyna kozla":"kedzierzyn kozle",
  "piekar slaskich":"piekary slaskie","swietochlowic":"swietochlowice",
  "wodzislawia slaskiego":"wodzislaw slaski","skarzyska kamiennej":"skarzysko kamienna",
  "radomska":"radomsko","debicy":"debica",
  "zawiercia":"zawiercie","starogardu gdanskiego":"starogard gdanski",
  "tczewa":"tczew","bialej podlaskiej":"biala podlaska",
  "swinoujscia":"swinoujscie","kolobrzegu":"kolobrzeg",
  "hradce kralove":"hradec kralove","ceskych budejovic":"budweis",
  "frydku mistku":"frydek mistek","jablonce nad nisou":"jablonec nad nisou",
  "mlada boleslavi":"mlada boleslav","ceske lipy":"ceska lipa",
  "banskej bystrice":"banska bystrica","povazskej bystrice":"povazska bystrica",
  "spisskej novej vsi":"spisska nova ves","liptovskeho mikulasa":"liptovsky mikulas",
  "dunajskej stredy":"dunajska streda","vranova nad toplou":"vranov nad toplou",
  "noveho mesta nad vahom":"nove mesto nad vahom","ziaru nad hronom":"ziar nad hronom",
  "senice":"senica","pezinka":"pezinok",
  "malaciek":"malacky","roznavy":"roznava",
  "skalice":"skalica","starej lubovne":"stara lubovna",
  "dolneho kubina":"dolny kubin","svidnika":"svidnik",
  "revuce":"revuca","velkeho krtisa":"velky krtis",
  "stropkova":"stropkov","kezmarku":"kezmarok",
  "sabinova":"sabinov","banskej stiavnice":"banska stiavnica",
  "krompach":"krompachy","detvy":"detva",
  "bytce":"bytca","krupiny":"krupina",
  "medzilaboriec":"medzilaborce","turcianskych teplic":"turcianske teplice",
  "kralovskeho chlmca":"kralovsky chlmec","filakova":"filakovo",
  "vranova":"vranov","moldavy nad bodvou":"moldava nad bodvou",
  "siah":"sahy","galanty":"galanta",
  "serede":"sered","hurbanova":"hurbanovo",
  "sturova":"sturovo","samorina":"samorin",
  "vrboveho":"vrbove","handlo road":"handlova",
  "banoviec nad bebravou":"banovce nad bebravou","myjavy":"myjava",
  "starej turej":"stara tura","novej dubnice":"nova dubnica",
  "ilavy":"ilava","dubnice nad vahom":"dubnica nad vahom",
  "novej bane":"nova bana","zarnovice":"zarnovica",
  "kremnice":"kremnica","banskej belej":"banska bela",
  "zlatych moraviec":"zlate moravce","zagreba":"zagreb",
  "splita":"split","rijeke":"rijeka",
  "osijeka":"osijek","zadra":"zadar",
  "slavonskog broda":"slavonski brod","pule":"pula",
  "karlovca":"karlovac","varazdina":"varazdin",
  "sibenika":"sibenik","siska":"sisak",
  "vinkovaca":"vinkovci","velike gorice":"velika gorica",
  "dubrovnika":"dubrovnik","bjelovara":"bjelovar",
  "samobora":"samobor","vukovara":"vukovar",
  "dakova":"dakovo","kutine":"kutina",
  "petrinje":"petrinja","metkovica":"metkovic",
  "solina":"solin","cakovca":"cakovec",
  "virovitice":"virovitica","krizevaca":"krizevci",
  "gospica":"gospic","sinja":"sinj",
  "knina":"knin","nove gradiske":"nova gradiska",
  "novske":"novska","omisa":"omis",
  "vrbovca":"vrbovec","zaboka":"zabok",
  "ivanca":"ivanec","beograda":"belgrade",
  "novog sada":"novi sad","nisa":"nis",
  "kragujevca":"kragujevac","subotice":"subotica",
  "zrenjanina":"zrenjanin","panceva":"pancevo",
  "cacka":"cacak","kraljeva":"kraljevo",
  "novog pazara":"novi pazar","krusevca":"krusevac",
  "uzica":"uzice","vranja":"vranje",
  "valjeva":"valjevo","sabca":"sabac",
  "smedereva":"smederevo","leskovca":"leskovac",
  "pozarevca":"pozarevac","pirota":"pirot",
  "zajecara":"zajecar","kikinde":"kikinda",
  "sremske mitrovice":"sremska mitrovica","jagodine":"jagodina",
  "vrsca":"vrsac","prokuplja":"prokuplje",
  "loznice":"loznica","paracina":"paracin",
  "arandelovca":"arandelovac","gornjeg milanovca":"gornji milanovac",
  "rume":"ruma","backe palanke":"backa palanka",
  "trstenika":"trstenik","indije":"indija",
  "kule":"kula","kovina":"kovin",
  "backe topole":"backa topola","negotina":"negotin",
  "bajine baste":"bajina basta","prijepolja":"prijepolje",
  "cuprije":"cuprija","aleksinca":"aleksinac",
  "knjazevca":"knjazevac","ivanjice":"ivanjica",
  "arilja":"arilje","priboja":"priboj",
  "sjenice":"sjenica","tutina":"tutin",
  "raske":"raska","blaca":"blace",
  "kursumlije":"kursumlija","zitorade":"zitorada",
  "doljevca":"doljevac","gadzina hana":"gadzin han",
  "svrljiga":"svrljig","bele palanke":"bela palanka",
  "dimitrovgrada":"dimitrovgrad","babusnice":"babusnica",
  "vlasotinca":"vlasotince","lebana":"lebane",
  "medvede":"medveda","bojnika":"bojnik",
  "crne trave":"crna trava","sarajeva":"sarajevo",
  "banje luke":"banja luka","tuzle":"tuzla",
  "zenice":"zenica","mostara":"mostar",
  "bijeljine":"bijeljina","prijedora":"prijedor",
  "doboja":"doboj","trebinja":"trebinje",
  "bihaca":"bihac","cazina":"cazin",
  "zvornika":"zvornik","zivinica":"zivinice",
  "tesnja":"tesanj","visokog":"visoko",
  "gorazda":"gorazde","srebrenika":"srebrenik",
  "travnika":"travnik","bugojna":"bugojno",
  "laktasa":"laktasi","gradiske":"gradiska",
  "sansko mosta":"sanski most","mrkonjic grada":"mrkonjic grad",
  "dervente":"derventa","prnjavora":"prnjavor",
  "istocnog sarajeva":"istocno sarajevo","sokolca":"sokolac",
  "vlasenice":"vlasenica","bratunca":"bratunac",
  "srebrenice":"srebrenica","han pijeska":"han pijesak",
  "rogatice":"rogatica","visegrada":"visegrad",
  "foce":"foca","kalinovika":"kalinovik",
  "gacka":"gacko","nevesinja":"nevesinje",
  "bilece":"bileca","ljubinja":"ljubinje",
  "capljine":"capljina","stoca":"stolac",
  "neuma":"neum","posusja":"posusje",
  "sirokog brijega":"siroki brijeg","ljubuskog":"ljubuski",
  "citluka":"citluk","konjica":"konjic",
  "jablanice":"jablanica","prozora":"prozor",
  "kreseva":"kresevo","kiseljaka":"kiseljak",
  "fojnice":"fojnica","viteza":"vitez",
  "novog travnika":"novi travnik","busovace":"busovaca",
  "donjeg vakufa":"donji vakuf","gornjeg vakufa":"gornji vakuf",
  "jajca":"jajce","kupresa":"kupres",
  "tomislavgrada":"tomislavgrad","livna":"livno",
  "glamoca":"glamoc","drvara":"drvar",
  "bosanskog petrovca":"bosanski petrovac","bosanske krupe":"bosanska krupa",
  "bosanskog grahova":"bosansko grahovo","kljuca":"kljuc",
  "ljubljane":"ljubljana","maribora":"maribor",
  "celja":"celje","kranja":"kranj",
  "velenja":"velenje","kopra":"koper",
  "novega mesta":"novo","ptuja":"ptuj",
  "trbovelj":"trbovlje","kamnika":"kamnik",
  "jesenic":"jesenice","domzal":"domzale",
  "skofje loke":"skofja loka","murske sobote":"murska sobota",
  "nove gorice":"nova gorica","vrhnike":"vrhnika",
  "slovenj gradca":"slovenj gradec","crnomlja":"crnomelj",
  "postojne":"postojna","logatca":"logatec",
  "idrije":"idrija","tolmina":"tolmin",
  "bleda":"bled","radovljice":"radovljica",
  "zalca":"zalec","litije":"litija",
  "grosuplja":"grosuplje","ivancne gorice":"ivancna gorica",
  "brezic":"brezice","krskega":"krsko",
  "sevnice":"sevnica","laskega":"lasko",
  "rogaske slatine":"rogaska slatina","slovenske bistrice":"slovenska bistrica",
  "slovenskih konjic":"slovenske konjice","raven na koroskem":"ravne na koroskem",
  "prevalj":"prevalje","dravograda":"dravograd",
  "radlja ob dravi":"radlje ob dravi","mute":"muta",
  "podvelke":"podvelka","ribnice na pohorju":"ribnica na pohorju",
  "lovrenca na pohorju":"lovrenc na pohorju","selnice ob dravi":"selnica ob dravi",
  "hoce slivnice":"hoce slivnica","miklavza na dravskem polju":"miklavz na dravskem polju",
  "kidricevega":"kidricevo","hajdine":"hajdina",
  "markovec":"markovci","goricnice":"gorisnica",
  "cirkulan":"cirkulane","podlehnika":"podlehnik",
  "majsperka":"majsperk","destrnika":"destrnik",
  "trnovske vasi":"trnovska vas","svetega tomaza":"saint tomaz",
  "sredisca ob dravi":"sredisce ob dravi","ormoza":"ormoz",
  "ljutomera":"ljutomer","krizevcev":"krizevci",
  "verzeja":"verzej","razkrizja":"razkrizje",
  "lendave":"lendava","cankove":"cankova",
  "kuzme":"kuzma","rogasevcev":"rogasovci",
  "moravskih toplic":"moravske toplice","dobrovnika":"dobrovnik",
  "turnisca":"turnisce","velike polane":"velika polana",
  "odranec":"odranci","crenovcev":"crensovci",
  "beltinec":"beltinci","tisine":"tisina",
  "puconcev":"puconci","hodosa":"hodos",
  "salovcev":"salovci","gornjih petrovcev":"gornji petrovci",
  "czechia":"czech","balgariya":"bulgaria",
  "ukraina":"ukraine","rossiya":"russia",
  "zhongguo":"china","pilipinas":"philippines",
  "misr":"egypt","mongol uls":"mongolia",
  "makedonija":"north macedonia","kosova":"kosovo",
  "byelorussia":"belarus","white russia":"belarus",
  "ellan vannin":"isle of man","turkiet":"turkey",
  "tyrkia":"turkey","turkki":"turkey",
  "toerkeie":"turkey","turcja":"turkey",
  "turecko":"turkey","torokorszag":"turkey",
  "turcia":"turkey","tourkia":"turkey",
  "turska":"turkey","turciya":"turkey",
  "turtsiya":"turkey","turkiya":"turkey",
  "al urdun":"jordan","suriya":"syria",
  "al yaman":"yemen","al arabiya as saudia":"saudi arabia",
  "al imarat":"united arab emirates","yisrael":"israel",
  "filastin":"palestine","hindustan":"india",
  "divehi raajje":"maldives","republic of china":"taiwan",
  "joseon":"north korea","lao pdr":"laos",
  "zaire":"democratic republic of the congo","rhodesia":"zimbabwe",
  "moris":"mauritius","el djazair":"algiers",
  "qusantiniyah":"constantine","hippo regius":"annaba",
  "jawhar":"jowhar","mafikeng":"mahikeng",
  "al munastir":"monastir","cesarea":"kayseri",
  "tralles":"aydin","telmessos":"fethiye",
  "behramkale":"assos","sokhumi":"sukhumi",
  "staliniri":"tskhinvali","sardarapat":"armavir",
  "kamo":"gavar","yelizavetpol":"ganja",
  "evlah":"yevlakh","astrakhan bazar":"jalilabad",
  "karyagino":"fuzuli","kasum ismailov":"goranboy",
  "kazi magomed":"hajigabul","ogasawara":"bonin islands",
  "beiping":"beijing","kwangchow":"guangzhou",
  "hsian":"xian","kiamusze":"jiamusi",
  "yarkand":"shache","jiangzi":"gyantse",
  "hakata":"fukuoka","omiya":"saitama",
  "otamari":"korsakov","qiqihaer":"qiqihar",
  "dnipropetrovsk":"dnipro","kristinopol":"sheptytskyi",
  "maikop":"maykop","dashoguz":"dasoguz",
  "zakatala":"zagatala","kepulauan seribu":"thousand",
  "brihanmumbai":"mumbai","sverdlovsk":"yekaterinburg",
  "voroshilov":"ussuriysk","stalinogorsk":"novomoskovsk",
  "melekess":"dimitrovgrad","tomsk 7":"seversk",
  "khem beldyr":"kyzyl","stepnoy":"elista",
  "samarovo":"khanty mansiysk","obdorsk":"salekhard",
  "oyrot tura":"gorno altaysk","yuzovka":"donetsk",
  "lwow":"lviv","krivoi rog":"kryvyi rih",
  "nikolayev":"mykolaiv","stanislawow":"ivano frankivsk",
  "dneprodzerzhinsk":"kamianske","kirovohrad":"kropyvnytskyi",
  "yelisavetgrad":"kropyvnytskyi","kamenets podolsky":"kamianets podilskyi",
  "enakievo":"yenakiieve","berdichev":"berdychiv",
  "mensh":"minsk","viciebsk":"vitebsk",
  "shavli":"siauliai","dinaburg":"daugavpils",
  "akmola":"astana","kereku":"pavlodar",
  "ak mechet":"kyzylorda","zhezqazghan":"zhezkazgan",
  "zarafshon":"zarafshan","merv":"mary",
  "ponevzh":"panevezys",
  "roma capitale":"rome",
  "ile baker":"baker island","ile howland":"howland island",
  "midway island":"midway atoll","midway islands":"midway atoll",
  "palmyra island":"palmyra atoll","samoa americaines":"american samoa",
  "suvorov":"suwarrow","archipel de la societe":"society",
  "te henua enata":"marquesas","archipel des marquises":"marquesas",
  "islas australes":"austral","polinesia francesa":"french polynesia",
  "darue":"arue","alasca":"alaska",
  "aleutian chain":"aleutian islands","queen charlotte islands":"haida gwaii",
  "skeena queen charlotte":"north coast","powell river regional district":"qathet",
  "district of north vancouver":"north vancouver","district of west vancouver":"west vancouver",
  "district of squamish":"squamish","district of tofino":"tofino",
  "kootenays":"kootenay","fort ware":"kwadacha",
  "snare lake":"wekweeti","dalberta":"alberta",
  "ville dedmonton":"edmonton","special area no 2":"area 2",
  "improvement district no 9":"improvement district 9","yakima nation":"yakama nation",
  "rocky boys":"rocky boy","kewa":"saint domingo",
  "ohkay owingeh":"saint juan","basse californie":"baja california",
  "basse californie du south":"baja california south","isla jacques cousteau":"cerralvo",
  "estacion cajeme":"ciudad obregon","ryssel":"lille",
  "mechlin":"malines","tromsoe":"tromso",
  "gascogne":"gascony","cintra":"sintra",
  "esseg":"osijek","jaszvasar":"iasi",
  "kostence":"constanta","dedeagach":"alexandroupoli",
  "gumulcine":"komotini","vizcaya":"biscay",
  "flandre orientale":"east flanders","podlaskie":"podlachian",
  "plovdivska":"plovdiv","beogradski":"belgrade",
  "beratit":"berat","kritis":"crete",
  "aragatsotni":"aragatsotn","uudenmaan":"uusimaa",
  "tbilisis munitsipaliteti":"tbilisi","yerevani hamaynk":"yerevan",
  "eparchia ammochostou":"famagusta","xankandi":"khankendi",
  "bandar pahlavi":"bandar east anzali","thoothukudi":"thoothukkudi",
  "turkmenbashi":"turkmenbasy","gokanna":"trincomalee",
  "addu":"seenu","daqahliyah":"dakahlia",
  "qasim":"qassim","salah ad din":"saladin",
  "jabal lubnan":"mount lebanon","khalil":"hebron",
  "kordestan":"kurdistan","azarbayjan east sharqi":"east azerbaijan",
  "shygys qazaqstan oblysy":"east kazakhstan","firozkoh":"firuzkoh",
  "gouvernorat de lariana":"ariana","naraingunge":"narayanganj",
  "gaylegphug":"gelephu","ysyk kol oblusu":"issyk kul",
  "naypyidaw pyidaungsu northeast myay":"naypyidaw union territory","sayaboury":"xayaboury",
  "rotanak kiri":"ratanakiri","kampong spoe":"kampong speu",
  "krasnoyarsky":"krasnoyarsk","kuzbass":"kemerovo",
  "soemenep":"sumenep","tandjungpinang":"tanjung pinang",
  "yarkant":"shache","nei monggu":"inner mongolia",
  "huhehaote":"hohhot","xin jie":"new territories",
  "khuvsgul":"khovsgol","umnugovi":"omnogovi",
  "gitnang luzon":"central luzon","lambak ng cagayan":"cagayan valley",
  "kabikulan":"bicol","dakbayan sa sugbo":"cebu",
  "province wellesley":"seberang perai","pulau sekijang bendera":"saint johns",
  "pulau sekijang pelepah":"lazarus","irkutskaya":"irkutsk",
  "verkhneudinsk":"ulan ude","marcus island":"south tori shima",
  "parece vela":"okinotorishima","yakutiya":"sakha",
  "oreor":"koror","ngcheangel":"kayangel",
  "waab":"yap","hogoleu":"chuuk",
  "khabarovsky":"khabarovsk","ualan":"kosrae",
  "kamchatsky":"kamchatka","hutt":"lower hutt",
  "knox atoll":"nadikdik","hull island":"orona",
  "sydney island":"manra","abariringa":"kanton",
  /* 2027-01-01 官方異動維護：2026 南非 Gazette（Barkly East->
     Ekhephini、Adendorp->Bishop Limba；Aberdeen/East London
     裸名同名歧義只收加地區限定寫法）、2026 Odisha 64 處
     英文拼寫更正中現表未配到的唯一舊名（Bargarh/Pallahara/
     Reamal；Aul/Salipur/Soro/Nilgiri/Podia 裸名同名歧義只收
     Odisha 限定）、Kerala->Keralam 與 Nauru->Naoero 已在表內。
     Jeypore 裸名移除：Odisha 的 Jeypore（2026 更正 Jayapur）
     與 Rajasthan 歷史名 Jeypore=Jaipur 同拼寫，裸配 Jaipur
     會把 Odisha 座標誤配、Jayapur 又配不到，嚴格移除。
     Paschimbanga 只是 2026-12 決議提案未生效，只作連寫
     別名配對、不宣稱官方改名。 */
  "barkly east":"ekhephini","adendorp":"bishop limba",
  "aberdeen eastern cape":"xamdeboo","aberdeen south africa":"xamdeboo",
  "east london eastern cape":"kugompo",
  "bargarh":"baragada","pallahara":"palalahada","reamal":"riamal",
  "aul odisha":"aali","salipur odisha":"salepur","sora odisha":"soro",
  "nilgiri odisha":"nilagiri","podia odisha":"padia",
  "jeypore odisha":"jayapur","jalalabad shahjahanpur":"parshurampuri",
  "paschimbanga":"west bengal",
  /* 2027-01-02 官方異動維護：法國 Décret n° 2026-1147
     （2026-12-08 簽署、12-10 Journal officiel）六市鎮
     2027-01-01 起改名：Audierne->Audierne-Esquibien、
     Cerdon（Loiret）->Cerdon-du-Loiret、Fillé->Fillé-sur-Sarthe、
     Lamagistère->La Magistère、Ouistreham->Ouistreham-Riva-Bella、
     Prémierfait->Premierfait（去重音後正規化同形，不需條目）。
     Cerdon 裸名與 Ain 省 Cerdon 同名歧義，只收 Loiret 限定
     寫法；其餘舊名唯一、收裸名。Badarpur 只是市政委員會
     改名 Siddheswar Dham、城鎮未改名，不收；Alcocero de Mola
     ->Alcocero 待登記與 BOE 公布才生效，未生效不收。 */
  "audierne":"audierne esquibien","cerdon loiret":"cerdon du loiret",
  "fille":"fille south sarthe","lamagistere":"la magistere",
  "ouistreham":"ouistreham riva bella"
};
/* 島名本體不可剝的基底：Baker Island/Howland Island（UTC-12）、
   Wake/Jarvis/Fanning/Midway/Palmyra/Johnston/Kingman、Christmas/
   Washington/Victoria/Hawaii/Flinders/Hamilton/Prince Edward 等，
   以及姓氏/教名/泛稱島名（Smith Island、James Island、Long Island…）：
   island/atoll/reef 是區別字，剝掉會跟同名城鎮/州混配。
   群島專名（Galapagos/Azores/Faroe…）也保留完整形，
   但 placeSegMatch 允許其基底名對上（見 archipelagoProper）。 */
var PLACE_KEEP_ISLAND={cocos:1,big:1,long:1,green:1,white:1,king:1,french:1,ocean:1,
  washington:1,christmas:1,north:1,south:1,east:1,west:1,dog:1,
  centre:1,center:1,pearl:1,coal:1,anchor:1,pigeon:1,indian:1,
  cooper:1,whale:1,mayor:1,secretary:1,resolution:1,stevens:1,
  pickersgill:1,channel:1,auckland:1,great:1,new:1,old:1,round:1,
  flat:1,high:1,low:1,middle:1,inner:1,outer:1,upper:1,lower:1,
  central:1,western:1,eastern:1,northern:1,southern:1,princess:1,
  queen:1,royal:1,grand:1,little:1,
  baker:1,howland:1,wake:1,jarvis:1,fanning:1,midway:1,palmyra:1,
  johnston:1,kingman:1,hawaii:1,victoria:1,flinders:1,hamilton:1,
  edward:1,helena:1,barrier:1,balearic:1,possession:1,mud:1,russell:1,
  canary:1,macleay:1,elcho:1,ionian:1,lamb:1,fitzroy:1,goat:1,maro:1,
  jacksons:1,direction:1,home:1,misery:1,turtle:1,tenth:1,norfolk:1,
  peel:1,maria:1,waterhouse:1,swan:1,cockatoo:1,tiwi:1,cook:1,
  marshall:1,mariana:1,virgin:1,cayman:1,falkland:1,galapagos:1,
  azores:1,madeira:1,faroe:1,shetland:1,orkney:1,scilly:1,aran:1,
  aleutian:1,kuril:1,ryukyu:1,bonin:1,andaman:1,nicobar:1,
  lakshadweep:1,maldive:1,hawaiian:1,hebrides:1,comoros:1,seychelles:1,
  solomon:1,city:1,town:1,village:1,county:1,district:1,state:1,
  region:1,province:1,capital:1,lake:1,river:1,beach:1,park:1,falls:1,
  springs:1,heights:1,hills:1,valley:1,harbor:1,bay:1,cape:1,fort:1,
  george:1,james:1,charles:1,henry:1,william:1,thomas:1,john:1,robert:1,
  richard:1,joseph:1,michael:1,david:1,daniel:1,paul:1,mark:1,luke:1,
  peter:1,andrew:1,stephen:1,philip:1,francis:1,anthony:1,nicholas:1,
  alexander:1,benjamin:1,samuel:1,jacob:1,isaac:1,abraham:1,adam:1,
  noah:1,elijah:1,gabriel:1,raphael:1,smith:1,johnson:1,williams:1,
  brown:1,jones:1,garcia:1,miller:1,davis:1,rodriguez:1,martinez:1,
  hernandez:1,lopez:1,gonzalez:1,wilson:1,anderson:1,taylor:1,moore:1,
  jackson:1,martin:1,lee:1,perez:1,thompson:1,harris:1,sanchez:1,
  clark:1,ramirez:1,lewis:1,robinson:1,walker:1,young:1,allen:1,
  wright:1,scott:1,torres:1,nguyen:1,hill:1,flores:1,adams:1,nelson:1,
  hall:1,rivera:1,campbell:1,mitchell:1,carter:1,roberts:1,gomez:1,
  phillips:1,evans:1,turner:1,diaz:1,parker:1,cruz:1,edwards:1,
  collins:1,reyes:1,stewart:1,morris:1,morales:1,murphy:1,cook:1,
  rogers:1,gutierrez:1,ortiz:1,morgan:1,peterson:1,bailey:1,reed:1,
  kelly:1,howard:1,ramos:1,kim:1,cox:1,ward:1,richardson:1,watson:1,
  brooks:1,chavez:1,wood:1,bennett:1,gray:1,mendoza:1,ruiz:1,hughes:1,
  price:1,alvarez:1,castillo:1,sanders:1,patel:1,myers:1,ross:1,
  foster:1,jimenez:1,powell:1,jenkins:1,perry:1,sullivan:1,bell:1,
  coleman:1,butler:1,henderson:1,barnes:1,gonzales:1,fisher:1,
  vasquez:1,simmons:1,romero:1,jordan:1,patterson:1,graham:1,
  reynolds:1,griffin:1,wallace:1,moreno:1,cole:1,hayes:1,bryant:1,
  herrera:1,gibson:1,ellis:1,tran:1,medina:1,aguilar:1,murray:1,
  ford:1,owens:1,mcdonald:1,harrison:1,kennedy:1,wells:1,woods:1,
  olson:1,webb:1,tucker:1,freeman:1,burns:1,snyder:1,crawford:1,
  vargas:1,walsh:1,reid:1,kelley:1,bowen:1};
function placeSegNorm(seg){
  /* 多語言街道類型／方向／聖人稱謂統一成同一寫法，讓原文小街道
     （Weinberg Str.、Rue de la Paix、Calle Mayor）能對上座標反查的
     完整寫法（Weinbergstraße、R. de la Paix、C. Mayor）。
     st 依位置判斷：段首 St. Louis/St. Paul 是 saint、段尾 Main St
     是 street、St. Mary St 首 saint 尾 street；中間 st 當 street。
     Sankt/Saint/San/Santa 等全寫統一 saint。 */
  var expand={rd:"road",ave:"avenue",av:"avenue",blvd:"boulevard",
    dr:"drive",ln:"lane",ct:"court",pl:"place",hwy:"highway",pkwy:"parkway",
    cir:"circle",ter:"terrace",sq:"square",trl:"trail",fwy:"freeway",
    e:"east",w:"west",n:"north",s:"south",ne:"northeast",nw:"northwest",
    se:"southeast",sw:"southwest",
    /* street 各語言：德 Str./Straße、法 Rue、西班牙 Calle、葡 Rua、
       義 Via、荷 Straat、波 Ulica、捷 Ulice、北歐 Gata/Gade/Gate、
       土 Sokak、希 Odos、俄 Ulitsa、縮寫 R./C./V. */
    str:"street",strasse:"street",rue:"street",r:"street",calle:"street",
    c:"street",rua:"street",via:"street",v:"street",straat:"street",
    ulica:"street",ul:"street",ulice:"street",gata:"street",gade:"street",
    gate:"street",sokak:"street",sokagi:"street",odos:"street",
    ulitsa:"street",
    /* avenue：法/西班牙/葡 Avenida、義 Viale/Corso、德/北歐 Allee/Allé、
       波 Aleja、荷 Laan、土 Cadde、俄 Prospekt、法 Cours、西班牙 Paseo */
    avenida:"avenue",viale:"avenue",corso:"avenue",allee:"avenue",
    alle:"avenue",aleja:"avenue",laan:"avenue",
    cadde:"avenue",caddesi:"avenue",prospekt:"avenue",cours:"avenue",
    paseo:"avenue",alameda:"avenue",leoforos:"avenue",
    /* boulevard：法 Bd、土 Bulvarı */
    bd:"boulevard",bulvar:"boulevard",bulvari:"boulevard",
    /* square：德 Platz、法 Place、西班牙 Plaza、葡 Praça/Largo、
       義 Piazza/Largo、荷 Plein、波 Plac、捷 Náměstí、北歐 Torv/Torg/
       Plads/Plats、土 Meydanı、俄 Ploshchad */
    platz:"square",place:"square",plaza:"square",praca:"square",
    largo:"square",piazza:"square",plein:"square",plac:"square",
    namesti:"square",torv:"square",torg:"square",plads:"square",
    plats:"square",meydan:"square",meydani:"square",ploshchad:"square",
    /* road：法 Route/Chemin、西班牙 Camino/Carretera、葡 Estrada、
       義 Strada、北歐 Väg/Vej/Vei、俄 Shosse */
    route:"road",chemin:"road",camino:"road",carretera:"road",
    estrada:"road",strada:"road",vag:"road",vej:"road",vei:"road",
    shosse:"road",
    /* lane/passage：德 Gasse/Steig/Pfad、法 Impasse/Passage、
       西班牙 Travesía/Travessera、葡 Travessa、俄 Pereulok */
    gasse:"lane",steig:"lane",pfad:"lane",impasse:"lane",passage:"lane",
    travesia:"lane",travessera:"lane",travessa:"lane",pereulok:"lane",
    /* 其他街道類型（同字兩邊本來就對得上，統一只是防變體）：
       德 Weg/Platz 已上、Damm/Ufer/Ring/Chaussee/Brücke/Markt/Zeile/
       Promenade/Kai/Hafen/Wall/Graben/Tor/Hof/Berg/Tal/Feld 只當
       獨立字保留原樣（複合字不拆，避免 Nürnberg 這類地名被切壞）；
       法 Quai/Pont/Faubourg、西班牙 Ronda、義 Lungomare、
       荷 Gracht/Kade/Dijk/Singel、波 Osiedle、捷 Třída、
       北歐 Strand/Bro、俄 Naberezhnaya */
    quai:"embankment",lungomare:"embankment",kade:"embankment",
    naberezhnaya:"embankment",pont:"bridge",bro:"bridge",brucke:"bridge",
    faubourg:"faubourg",ronda:"ronda",gracht:"canal",dijk:"dike",
    singel:"singel",osiedle:"estate",os:"estate",trida:"avenue",
    strand:"strand",
    /* 聖人：Sankt/Saint/Sainte/San/Santa/Santo/São/Sint/Święty/Svatý */
    sankt:"saint",saint:"saint",sainte:"saint",san:"saint",santa:"saint",
    szent:"saint",sfantul:"saint",sfantu:"saint",surb:"saint",tsminda:"saint",
    svyatoy:"saint",naomh:"saint",pyha:"saint",puha:"saint",
    santo:"saint",sao:"saint",sint:"saint",swiety:"saint",svaty:"saint",
    svata:"saint",sant:"saint",sveti:"saint",sveta:"saint",sveto:"saint",
    swieta:"saint",agios:"saint",agia:"saint",agioi:"saint",
    ayios:"saint",sidi:"saint",saints:"saint",santos:"saint",
    /* 方向：德 Nord/Süd/Ost/West、法 Nord/Sud/Est/Ouest、
       西班牙 Norte/Sur/Este/Oeste、葡 Norte/Sul/Leste/Oeste、
       義 Nord/Sud/Est/Ovest、荷 Noord/Zuid/Oost/West */
    nord:"north",norte:"north",noord:"north",sud:"south",sur:"south",
    sul:"south",zuid:"south",ost:"east",est:"east",este:"east",
    leste:"east",oost:"east",ouest:"west",oeste:"west",ovest:"west",
    oest:"west",vest:"west",eszak:"north",del:"south",kelet:"east",
    nyugat:"west",pohjoinen:"north",pohjois:"north",etela:"south",
    etelainen:"south",ita:"east",itainen:"east",lansi:"west",
    lantinen:"west",norra:"north",sodra:"south",ostra:"east",
    vastra:"west",nordre:"north",sondre:"south",ostre:"east",
    vestre:"west",nordur:"north",sudur:"south",austur:"east",
    vestur:"west",pohja:"north",louna:"south",ida:"east",laane:"west",
    ziemelu:"north",dienvidu:"south",austrumu:"east",rietumu:"west",
    siaures:"north",pietu:"south",rytu:"east",vakaru:"west",
    polnoc:"north",poludnie:"south",wschod:"east",zachod:"west",
    sever:"north",jih:"south",juh:"south",vychod:"east",zapad:"west",
    vzhod:"east",zahod:"west",sjever:"north",jug:"south",istok:"east",
    yug:"south",iztok:"east",kuzey:"north",guney:"south",dogu:"east",
    bati:"west",shamal:"north",janub:"south",sharq:"east",gharb:"west",
    shomal:"north",jonub:"south",shargh:"east",uttar:"north",
    dakshin:"south",purva:"east",paschim:"west",purba:"east",
    utara:"north",selatan:"south",timur:"east",barat:"west",
    hilaga:"north",timog:"south",silangan:"east",kanluran:"west",
    kita:"north",minami:"south",higashi:"east",nishi:"west",
    bac:"north",nam:"south",tay:"west",nuea:"north",
    tengah:"central",centro:"central",centre:"central",center:"central",
    /* 德大小新舊上下縮寫 */
    gr:"gross",kl:"klein",
    /* 美國：Ft./Mt. 縮寫、Ste. 聖人、Pt. 歧義（Port/Point 都縮 Pt.，
       統一成 pt 讓 Pt. Arthur 能對上 Port Arthur/Point Arthur；
       同區 Port 與 Point 異地靠其他地名段與國家/州核對把關） */
    ft:"fort",mt:"mount",ste:"saint",port:"pt",point:"pt",
    /* 聖人縮寫 Sta./Sto.、山 Mt n、NJ boro；街道類型泰 thanon/soi、
       馬來 jalan/lorong/lebuh/persiaran、越 duong、菲 kalye、
       阿拉伯 sharia、希伯來 rehov、波斯 khiyaban；
       方向史瓦希利 kusini/kaskazini/mashariki/magharibi、
       土耳其中心 merkez/merkezi */
    sta:"saint",sto:"saint",mtn:"mount",boro:"borough",
    thanon:"road",soi:"lane",jalan:"road",lorong:"lane",
    lebuh:"avenue",persiaran:"avenue",duong:"street",kalye:"street",
    sharia:"street",rehov:"street",khiyaban:"avenue",
    kusini:"south",kaskazini:"north",mashariki:"east",
    magharibi:"west",merkez:"central",merkezi:"central"};
  /* 複合街道名拆尾字：Hauptstraße/Hauptstrasse/Haupt Str.、
     Kerkstraat/Kerk Straat、Storgata/Stor Gata 都拆成 名+類型。
     只拆無歧義的街道尾字，Berg/Tal/Hof/Tor/Markt 等地名尾字不拆。 */
  var suffixes=[["strasse","street"],["straat","street"],["gata","street"],
    ["gade","street"],["gate","street"],["allee","avenue"],["alle","avenue"],
    ["laan","avenue"],["gracht","canal"],["singel","singel"],
    ["plein","square"],["platz","square"],["torg","square"],
    ["torv","square"],["plats","square"],["plads","square"],
    ["gasse","lane"],["chaussee","road"],["promenade","promenade"],
    ["vag","road"],["vej","road"],["vei","road"],["weg","way"],
    ["damm","damm"],["ufer","ufer"],["ring","ring"],["kai","kai"],
    ["hafen","hafen"],["kade","embankment"],["dijk","dike"],
    ["strand","strand"],["brucke","bridge"],["bro","bridge"]];
  function expandToken(w){
    if(expand[w]) return expand[w];
    for(var i=0;i<suffixes.length;i++){
      var suf=suffixes[i][0];
      if(w.length>suf.length+2 && w.slice(-suf.length)===suf)
        return w.slice(0,-suf.length)+" "+suffixes[i][1];
    }
    return w;
  }
  /* normName 會把 ß/ø/ł/æ/œ/đ/ð/þ/ı 變空格，先換成拉丁寫法再正規化
     （Weinbergstraße->weinbergstrasse、København->kobenhavn、
     Łódź->lodz、Wrocław->wroclaw）。CJK 會被 normName 吃掉，
     中文路/街/巷無法比對，不處理。 */
  var raw=String(seg||"").replace(/^\s*\d{1,6}\s+/,"")
    .replace(/ß/g,"ss").replace(/ẞ/g,"SS")
    .replace(/ø/g,"o").replace(/Ø/g,"O")
    .replace(/ł/g,"l").replace(/Ł/g,"L")
    .replace(/æ/g,"ae").replace(/Æ/g,"AE")
    .replace(/œ/g,"oe").replace(/Œ/g,"OE")
    .replace(/đ/g,"d").replace(/Đ/g,"D")
    .replace(/ð/g,"d").replace(/Ð/g,"D")
    .replace(/þ/g,"th").replace(/Þ/g,"TH")
    .replace(/ı/g,"i")
    .replace(/ə/g,"a").replace(/Ə/g,"A") /* 亞塞拜然 Gəncə->ganca */
    .replace(/ħ/g,"h").replace(/Ħ/g,"H")
    .replace(/ŋ/g,"ng").replace(/Ŋ/g,"Ng")
    .replace(/ƙ/g,"k").replace(/Ƙ/g,"K")
    .replace(/ɗ/g,"d").replace(/Ɗ/g,"D")
    .replace(/ɓ/g,"b").replace(/Ɓ/g,"B")
    .replace(/[ʿʾ]/g,"")
    .replace(/[ʻʼ`]/g,""); /* 夏威夷 ʻokina：Hawaiʻi/Oʻahu 不拆字 */
  var rawToks=normName(raw).split(" ").filter(Boolean);
  /* City/Town/Village of 前綴先剝再判斷 st 位置，否則
     City of St. Louis 的 st 不在段首會被當 street */
  if(rawToks.length>2 && /^(city|town|village)$/.test(rawToks[0])
     && rawToks[1]==="of") rawToks=rawToks.slice(2);
  /* 行政前綴 + St.（Parish of St Helier、Stadt St. Gallen、
     Borough of St …）：st 不在段首會被當 street，先剝前綴讓
     st 回到段首判 saint。只在下一字是 st/ste 時剝，其餘保留
     整串走別名表（Cidade da Bahia 等暱稱別名不可被通用前綴剝壞）。 */
  var rawAdminPref=[["city","and","county","of"],["regional","municipality","of"],
    ["regional","district","of"],["municipal","district","of"],
    ["borough","of"],["county","of"],["parish","of"],["municipality","of"],
    ["commune","of"],["province","of"],["prefecture","of"],
    ["commonwealth","of"],["emirate","of"],["principality","of"],
    ["sultanate","of"],["grand","duchy","of"],["ville","de"],["ciudad","de"],
    ["cidade","de"],["cidade","do"],["cidade","da"],["citta","di"],
    ["comune","di"],["municipio","de"],["municipio","di"],["provincia","de"],
    ["provincia","di"],["departamento","de"],["distrito","de"],["estado","de"],
    ["estado","do"],["regiao","de"],["region","de"],["departement","de"],
    ["prefecture","de"],["commune","de"],["municipalite","de"],
    ["concelho","de"],["freguesia","de"],["comuna","de"],["prefeitura","de"],
    ["intendencia","de"],["gobernacion","de"],["partido","de"],
    ["alcaldia","de"],["delegacion","de"],["corregimiento","de"],
    ["parroquia","de"],["canton","de"],["comunidad","de"],
    ["lungsod","ng"],["bayan","ng"],["lalawigan","ng"],["thanh","pho"],
    ["thi","xa"],["thi","tran"],["mkoa","wa"],["wilaya","ya"],["kata","ya"],
    ["jimbo","la"],["kaunti","ya"],
    ["stadt"],["landkreis"],["kreis"],["gemeinde"],["bezirk"],["gemeente"],
    ["provincie"],["stadsdeel"],["kommune"],["kommun"],["kunta"],["obec"],
    ["mesto"],["miasto"],["dzielnica"],["gmina"],["powiat"],["obshtina"],
    ["municipiul"],["orasul"],["bashkia"],["qarku"],["dimos"],["perifereia"],
    ["gorod"],["misto"],["kota"],["kabupaten"],["kecamatan"],["kelurahan"],
    ["provinsi"],["desa"],["daerah"],["mukim"],["bandaraya"],["tinh"],
    ["quan"],["huyen"],["phuong"],["xa"],["barangay"],["woreda"],["kebele"],
    ["zila"],["tehsil"],["taluka"],["upazila"],["dzongkhag"],["gewog"],
    ["taing"],["khayaing"],["myone"],["khaet"],["srok"],["khum"],["sangkat"],
    ["krong"],["khwaeng"],["mueang"],["amphoe"],["changwat"],["tambon"],
    ["khet"],["ostan"],["shahrestan"],["bakhsh"],["dehestan"],["shahr"],
    ["muhafaza"],["muhafazat"],["wilaya"],["wilayat"],["mintaqa"],
    ["mintaqat"],["baladiya"],["baladiyat"],["imara"],["imarat"],["grad"],
    ["opstina"],["opcina"],["obcina"]];
  for(var rpi=0;rpi<rawAdminPref.length;rpi++){
    var rp=rawAdminPref[rpi];
    if(rawToks.length>rp.length
       && rp.every(function(w,wi){return rawToks[wi]===w;})
       && /^(st|ste)$/.test(rawToks[rp.length])){
      rawToks=rawToks.slice(rp.length); break;
    }
  }
  var norm=rawToks.map(function(w,i){
    if(w==="st") return (i===0 && rawToks.length>1)?"saint":"street";
    return expandToken(w);
  }).join(" ");
  /* 別名表整串優先：通用行政前後綴剝除之前先查整串，
     保留既有特定寫法（Cidade da Bahia->Salvador、
     Estado de México->State of Mexico、Ping Zhen->Pingzhen、
     Wilaya d'Oran、Powiat Szczecinecki、Mkoa wa Pemba Kusini…），
     通用規則只處理別名表沒收的新寫法，不把特定別名剝壞。 */
  if(PLACE_SEG_ALIAS[norm]) return PLACE_SEG_ALIAS[norm];
  /* 行政區後綴剝除：Central Bohemian Region/Středočeský kraj、
     Lodz Voivodeship、Orange County、Landkreis Ahrweiler 等，
     後綴（或 okres/Landkreis 前綴）不是地名本體，剝掉再比對；
     只剩一個字時不剝（Region 本身不變空），District of Columbia
     這種 of 連接的不剝前綴。 */
  var adminSuffix={region:1,kraj:1,okres:1,district:1,province:1,provincia:1,
    departement:1,department:1,county:1,oblast:1,voivodeship:1,wojewodztwo:1,
    governorate:1,prefecture:1,municipality:1,commune:1,gemeinde:1,
    landkreis:1,bezirk:1,arrondissement:1,canton:1,parish:1,borough:1,
    zupanija:1,regija:1,judet:1,comarca:1,regency:1,kabupaten:1,
    departamento:1,distrito:1,municipio:1,comuna:1,concelho:1,
    freguesia:1,regierungsbezirk:1,bundesland:1,powiat:1,gmina:1,
    opcina:1,obcina:1,opstina:1,okrug:1,megye:1,varmegye:1,raion:1,krai:1,wilaya:1,
    muhafaza:1,eyalet:1,provinsi:1,kecamatan:1,kelurahan:1,
    changwat:1,amphoe:1,tambon:1,aimag:1,duureg:1,pradesh:1,
    zila:1,tehsil:1,taluka:1,upazila:1,jilla:1,division:1,ward:1,
    maakond:1,maakunta:1,lan:1,fylke:1,amt:1,kreis:1,bezirksamt:1,
    republic:1,republika:1,oblasti:1,marz:1,governorates:1,
    nahiya:1,qada:1,mudiriya:1,liwa:1,sanjak:1,
    vilayet:1,eyaleti:1,ili:1,ilcesi:1,mahallesi:1,koyu:1,
    sheng:1,shi:1,xian:1,zhou:1,ken:1,fu:1,gun:1,gu:1,si:1,
    eup:1,myeon:1,ri:1,gaunpalika:1,nagarpalika:1,
    than:1,union:1,pourashava:1,taluk:1,hobli:1,
    mandal:1,block:1,tehsils:1,districts:1,provinces:1,regions:1,
    counties:1,departments:1,arrondissements:1,
    cantons:1,communes:1,municipalities:1,parishes:1,boroughs:1,
    /* 美國行政後綴：township/twp、village、town、city（Kansas City/
       Oklahoma City/Salt Lake City/New York City 兩邊同剝一致）、
       census area、independent city、consolidated/metropolitan、
       reservation/pueblo/rancheria、New England plantation/gore/grant */
    township:1,twp:1,village:1,town:1,city:1,census:1,area:1,
    independent:1,consolidated:1,metropolitan:1,micropolitan:1,
    reservation:1,pueblo:1,rancheria:1,plantation:1,gore:1,grant:1,
    location:1,purchase:1,state:1,
    /* 太平洋／群島：Efate Island=Efate、Funafuti Atoll=Funafuti、
       Solomon Islands=Solomon、Îles/Isles 前後綴同理。
       Ísland 正規化後是單字 island、長度 1 不剝，不變空字串。 */
    island:1,islands:1,ile:1,iles:1,isle:1,isles:1,atoll:1,atolls:1,
    reef:1,reefs:1,archipelago:1,
    /* 2026-12-30 西→東掃描補充行政後綴（各語言市/郡/省/區/村）：
       北歐 kommune/kommun/kunta/kaupunki/stad、冰島 sveitarfelag、
       法羅 kommuna、格陵蘭 kommunea/kommuneqarfik、波羅的海
       linn/vald/pagasts/novads/pilseta/miestas/apskritis、
       斯拉夫 obec/mesto/miasto/dzielnica/obshtina、羅馬尼亞
       municipiul/orasul、阿爾巴尼亞 bashkia/qarku、希臘
       dimos/perifereia/nomos、土耳其 belediye/buyuksehir/il/ilce/
       mahalle/koy/belde、德/荷 stadt/gemeinde/gemeente/provincie/
       stadsdeel、法 metropole、伊比利亞 estado/regiao/partido/bairro、
       匈牙利 fovaros/megyei jogu varos、英美 council/assembly/
       regional/municipal/hamlet/settlement/reserve/refuge/wildlife/
       national（National Wildlife Refuge 序列，Baker/Howland 保護區）、
       非洲 mkoa/jimbo/kaunti/woreda/kebele/kilil/zona/ketema、
       中東/中亞 ostan/shahrestan/bakhsh/dehestan/shahri/viloyati/
       qalasy/shaary/khot、亞塞拜然 sahari/seheri/rayonu、
       喬治亞/亞美尼亞 kalaki/kaghak、南亞 zila/tehsil/taluka/
       upazila/pourashava/mahanagarpalika/nagarpalika/gaunpalika/
       panchayat/samiti/subdivision、不丹 dzongkhag/gewog/thromde、
       緬甸 taing/khayaing/myone、柬埔寨 khaet/srok/khum/sangkat/krong、
       寮國/泰國 khwaeng/mueang/khet、印尼 desa、馬來西亞 daerah/
       mukim/bandaraya/perbandaran/majlis、越南 tinh/quan/huyen/
       phuong/xa、菲律賓 barangay/lungsod/bayan/lalawigan/siyudad/
       probinsya、中文拼音 qu/xiang/zhen/cun/diqu/meng/qi/jiedao、
       日文 ku/cho/son/machi/mura/to、韓文 do/dong。
       kata（史瓦希利區）/shahr（波斯市）只作前綴不作後綴，
       避免 Hira-kata、Maydan Shahr 這類本名被剝壞（整串別名優先）。 */
    kommune:1,kommun:1,kunta:1,kaupunki:1,stad:1,bydel:1,
    sveitarfelag:1,kommuna:1,kommunea:1,kommuneqarfik:1,linn:1,
    vald:1,pagasts:1,novads:1,pilseta:1,miestas:1,apskritis:1,
    savivaldybe:1,seniunija:1,obec:1,mesto:1,miasto:1,dzielnica:1,
    obshtina:1,municipiul:1,orasul:1,bashkia:1,qarku:1,dimos:1,
    perifereia:1,nomos:1,belediye:1,belediyesi:1,buyuksehir:1,il:1,
    ilce:1,mahalle:1,koy:1,belde:1,stadt:1,gemeinde:1,
    samtgemeinde:1,verbandsgemeinde:1,marktgemeinde:1,ortsteil:1,
    stadtteil:1,verwaltungsgemeinschaft:1,gemeente:1,provincie:1,
    stadsdeel:1,metropole:1,estado:1,regiao:1,partido:1,bairro:1,
    fovaros:1,megyei:1,jogu:1,varos:1,council:1,assembly:1,
    regional:1,municipal:1,hamlet:1,settlement:1,reserve:1,refuge:1,
    wildlife:1,national:1,nwr:1,unincorporated:1,incorporated:1,
    charter:1,government:1,local:1,subcounty:1,sublocation:1,
    mkoa:1,jimbo:1,kaunti:1,tarafa:1,woreda:1,kebele:1,kilil:1,
    zona:1,ketema:1,ostan:1,shahrestan:1,bakhsh:1,dehestan:1,
    shahri:1,viloyati:1,viloyat:1,tumani:1,tuman:1,qalasy:1,qala:1,
    shaary:1,shaar:1,khot:1,sahari:1,seheri:1,rayonu:1,seher:1,
    rayon:1,kray:1,kalaki:1,kaghak:1,zila:1,tehsil:1,taluka:1,
    upazila:1,pourashava:1,mahanagarpalika:1,nagarpalika:1,
    gaunpalika:1,panchayat:1,samiti:1,subdivision:1,dzongkhag:1,
    gewog:1,thromde:1,taing:1,khayaing:1,myone:1,khaet:1,srok:1,
    khum:1,sangkat:1,krong:1,khwaeng:1,mueang:1,khet:1,desa:1,
    daerah:1,mukim:1,bandaraya:1,perbandaran:1,majlis:1,tinh:1,
    quan:1,huyen:1,phuong:1,xa:1,barangay:1,lungsod:1,bayan:1,
    lalawigan:1,munisipalidad:1,siyudad:1,probinsya:1,qu:1,
    xiang:1,zhen:1,cun:1,diqu:1,meng:1,qi:1,jiedao:1,ku:1,cho:1,
    son:1,machi:1,mura:1,to:1,do:1,dong:1,misto:1,gorod:1,
    poselok:1,selo:1,derevnya:1,stanitsa:1,khutor:1,aul:1,ulus:1,
    gram:1,administration:1,authority:1,metropolis:1,special:1,
    governing:1,self:1,corporation:1,sub:1,autonomous:1};
  /* island 前是泛用形容詞／同名歧義時不剝，否則 Big Island->big、
     White Island->white、Washington Island->washington 會誤配；
     Auckland Islands 也不剝，避免跟 Auckland 市混成同一段 */
  var keepIsland=PLACE_KEEP_ISLAND;
  var toks=norm.split(" ").filter(Boolean);
  /* City of Industry/Town of X/Village of X：of 前綴整組剝掉 */
  if(toks.length>2 && /^(city|town|village)$/.test(toks[0]) && toks[1]==="of")
    toks=toks.slice(2);
  /* 南斯拉夫行政前綴（同 City of X）：Grad Beograd=City of Belgrade、
     Grad Zagreb／Grad Sarajevo／Grad Skopje、Glavni grad Podgorica、
     Mestna občina Ljubljana、Gradska opština Rakovica、
     Opština／Općina／Občina X 都是「市／市鎮＋地名」，前綴不是
     地名本體，剝掉再走別名表（Grad Beograd→beograd→belgrade，
     對上反查 county City of Belgrade→belgrade）。只剝段首：
     Filmski Grad／Stari Grad／Novi Grad 的 Grad 是地名本體、
     不可剝，否則 Novi Grad 會誤配 Novi Sad。 */
  if(toks.length>2 && ((toks[0]==="glavni" && toks[1]==="grad")
     || (toks[0]==="mestna" && /^(obcina|opcina|opstina)$/.test(toks[1]))
     || (toks[0]==="gradska" && /^(opstina|opcina|obcina)$/.test(toks[1]))))
    toks=toks.slice(2);
  else if(toks.length>1 && /^(grad|opstina|opcina|obcina)$/.test(toks[0]))
    toks=toks.slice(1);
  /* 安全行政前綴剝除（2026-12-30 西→東掃描）：外語行政詞
     （Stadt/Gemeente/Kommune/Obec/Gorod/Kota/Kecamatan/Tinh/
     Barangay/Mkoa/Woreda/Ostan/Muhafazat…）與「行政詞+of/de/di/
     do/da/ng/wa/ya…」片語不是地名本體，剝掉再走別名表
     （Stadt München->munchen->munich、Comune di Roma->roma->rome、
     Kota Bandung->bandung、Thanh pho Ho Chi Minh->ho chi minh）。
     英文 city/town/village/county/district/state 單字前綴不剝
     （City Island、Town Creek、County Line、District Heights、
     State College 是本名），只剝 City of/Town of 等片語；
     Kota Kinabalu/Bharu/Tinggi 等本名含 Kota 的不剝；
     剩一個泛稱/數字字時不剝（Region 1、Province North 已有別名）。 */
  var safePrefPhrases=[["metropole","de"],["metropole","du"],["metropole","des"],
    ["communaute","urbaine","de"],["communaute","dagglomeration","de"],
    ["communaute","dagglomeration","du"],["communaute","dagglomeration","des"],
    ["communaute","de","communes","de"],["communaute","de","communes","du"],
    ["communaute","de","communes","des"],["citta","metropolitana","di"],
    ["citta","metropolitana","della"],["citta","metropolitana","del"],
    ["statutarni","mesto"],["mestska","cast"],["gmina","miejska"],
    ["gmina","wiejska"],["gmina","miejsko","wiejska"],
    ["miasto","na","prawach","powiatu"],["miasto","stoleczne"],
    ["hlavni","mesto"],["judetul"],["municipal","corporation","of"],
    ["nagar","nigam"],["nagar","palika"],["mahanagar","palika"],
    ["zilla","parishad"],["shire","of"],["city","council","of"],
    ["district","council","of"],["regional","council","of"],
    ["borough","council","of"],["county","council","of"],
    ["sub","county","of"],["subcounty","of"],
    ["local","government","area","of"],["governorate","of"],
    ["kota","administrasi"],["kabupaten","administrasi"],["administrasi"],
    ["city","and","county","of"],
    ["regional","municipality","of"],["regional","district","of"],
    ["municipal","district","of"],["metropolitan","municipality","of"],
    ["city","of"],["town","of"],["village","of"],["borough","of"],
    ["county","of"],["parish","of"],["municipality","of"],["commune","of"],
    ["province","of"],["prefecture","of"],["commonwealth","of"],
    ["emirate","of"],["principality","of"],["sultanate","of"],
    ["grand","duchy","of"],["ville","de"],["ciudad","de"],
    ["ciudad","autonoma","de"],["cidade","de"],["cidade","do"],
    ["cidade","da"],["cidade","dos"],["cidade","das"],["citta","di"],
    ["comune","di"],["municipio","de"],["municipio","di"],
    ["municipio","do"],["municipio","da"],["provincia","de"],
    ["provincia","di"],["provincia","autonoma","de"],
    ["provincia","autonoma","di"],["departamento","de"],
    ["distrito","de"],["distrito","do"],["distrito","da"],
    ["estado","de"],["estado","do"],["estado","da"],["estado","dos"],
    ["estado","das"],["regiao","de"],["regiao","do"],["regiao","da"],
    ["regiao","dos"],["regiao","das"],["regiao","autonoma","de"],
    ["regiao","autonoma","do"],["regiao","autonoma","da"],
    ["regiao","autonoma","dos"],["regiao","autonoma","das"],
    ["regione","autonoma","di"],["regione","autonoma","della"],
    ["regione","autonoma","del"],["region","de"],["departement","de"],
    ["departement","du"],["departement","des"],["prefecture","de"],
    ["prefecture","du"],["prefecture","des"],["commune","de"],
    ["commune","du"],["commune","des"],["municipalite","de"],
    ["arrondissement","de"],["arrondissement","du"],
    ["arrondissement","des"],["concelho","de"],["concelho","do"],
    ["concelho","da"],["freguesia","de"],["freguesia","do"],
    ["freguesia","da"],["comuna","de"],["prefeitura","de"],
    ["prefeitura","do"],["prefeitura","da"],["intendencia","de"],
    ["intendencia","south"],["gobernacion","de"],["gobernacion","south"],
    ["partido","de"],["partido","south"],["alcaldia","de"],
    ["delegacion","de"],["corregimiento","de"],["parroquia","de"],
    ["canton","de"],["comunidad","de"],["comunidad","autonoma","de"],
    ["provincia","south"],["departamento","south"],["distrito","south"],
    ["municipio","south"],["comuna","south"],["region","south"],
    ["lungsod","ng"],["bayan","ng"],["lalawigan","ng"],
    ["munisipalidad","ng"],["siyudad","ng"],["probinsya","ng"],
    ["thanh","pho"],["thi","xa"],["thi","tran"],["mkoa","wa"],
    ["wilaya","ya"],["kata","ya"],["jimbo","la"],["kaunti","ya"],
    ["tarafa","ya"],["state","of"],["province","des"],
    ["province","du"],["province","de"],["gram","panchayat"],
    ["panchayat","samiti"],["union","parishad"],
    ["posto","administrativo","de"],["posto","administrativo"]];
  var safePref={stadt:1,landkreis:1,kreis:1,gemeinde:1,bezirk:1,
    samtgemeinde:1,verbandsgemeinde:1,marktgemeinde:1,ortsteil:1,
    stadtteil:1,verwaltungsgemeinschaft:1,gemeente:1,provincie:1,
    stadsdeel:1,kommune:1,kommun:1,kunta:1,kaupunki:1,bydel:1,
    sveitarfelag:1,kommuna:1,kommunea:1,kommuneqarfik:1,linn:1,
    vald:1,pagasts:1,novads:1,pilseta:1,miestas:1,apskritis:1,
    savivaldybe:1,seniunija:1,obec:1,mesto:1,miasto:1,dzielnica:1,
    gmina:1,powiat:1,obshtina:1,municipiul:1,orasul:1,bashkia:1,
    qarku:1,dimos:1,perifereia:1,nomos:1,gorod:1,poselok:1,selo:1,
    derevnya:1,stanitsa:1,khutor:1,aul:1,ulus:1,misto:1,
    buyuksehir:1,belediye:1,muhafaza:1,muhafazat:1,wilaya:1,
    wilayat:1,mintaqa:1,mintaqat:1,baladiya:1,baladiyat:1,imara:1,
    imarat:1,emirate:1,governorate:1,ostan:1,shahrestan:1,bakhsh:1,
    dehestan:1,shahr:1,mkoa:1,kata:1,jimbo:1,kaunti:1,tarafa:1,
    woreda:1,kebele:1,kilil:1,ketema:1,zila:1,tehsil:1,taluka:1,
    upazila:1,pourashava:1,mahanagarpalika:1,nagarpalika:1,
    gaunpalika:1,dzongkhag:1,gewog:1,thromde:1,taing:1,khayaing:1,
    myone:1,khaet:1,srok:1,khum:1,sangkat:1,krong:1,khwaeng:1,
    mueang:1,amphoe:1,changwat:1,tambon:1,khet:1,kota:1,
    kabupaten:1,kecamatan:1,kelurahan:1,provinsi:1,desa:1,daerah:1,
    mukim:1,bandaraya:1,perbandaran:1,majlis:1,tinh:1,quan:1,
    huyen:1,phuong:1,xa:1,barangay:1,lungsod:1,bayan:1,lalawigan:1,
    munisipalidad:1,siyudad:1,probinsya:1,provincia:1,departamento:1,
    distrito:1,municipio:1,comuna:1,estado:1,regiao:1,partido:1,
    alcaldia:1,delegacion:1,corregimiento:1,parroquia:1,intendencia:1,
    gobernacion:1,prefectura:1,prefeitura:1,concelho:1,freguesia:1,
    comune:1,commune:1,municipalite:1,prefecture:1,departement:1,
    arrondissement:1,canton:1,province:1,municipality:1,region:1,
    woleswali:1};
  var kotaKeep={kinabalu:1,bharu:1,bahru:1,tinggi:1,belud:1,marudu:1,
    samarahan:1,setar:1,damansara:1,kemuning:1,warisan:1,kota:1,
    mobagu:1};
  var genericRemainder={island:1,islands:1,atoll:1,reef:1,city:1,
    town:1,village:1,district:1,county:1,province:1,region:1,state:1,
    capital:1,centre:1,center:1,central:1,north:1,south:1,east:1,
    west:1};
  var ezafePref={ostan:1,shahrestan:1,bakhsh:1,dehestan:1,shahr:1,
    wilayat:1,woleswali:1};
  var arabicPref={muhafaza:1,muhafazat:1,wilaya:1,wilayat:1,
    mintaqa:1,mintaqat:1,baladiya:1,baladiyat:1,imara:1,imarat:1};
  while(toks.length>1){
    var prefLen=0;
    for(var spi=0;spi<safePrefPhrases.length;spi++){
      var sp=safePrefPhrases[spi];
      if(toks.length>sp.length
         && sp.every(function(w,wi){return toks[wi]===w;})){
        prefLen=sp.length; break;
      }
    }
    if(prefLen){
      var remP=toks.slice(prefLen);
      if(remP.length===1 && (genericRemainder[remP[0]]
         || /^\d+$/.test(remP[0]))) break;
      /* State of Mexico/Washington 是州、不是 Mexico City/
         Washington DC，不剝 state of（State of Lagos/Jalisco 照剝） */
      if(toks[0]==="state" && toks[1]==="of"
         && /^(mexico|washington)$/.test(remP.join(" "))) break;
      toks=remP; continue;
    }
    if(!safePref[toks[0]]) break;
    if(toks[0]==="kota" && kotaKeep[toks[1]]) break;
    var rem1=toks.slice(1);
    if(rem1.length===1 && (genericRemainder[rem1[0]]
       || /^\d+$/.test(rem1[0]))) break;
    var prefTok=toks[0];
    toks=rem1;
    /* 波斯/達利 ezafe：Ostan-e Tehran、Wilayat-e Kabul
       （-e 已被方向展開成 east，只在此脈絡當連接詞剝） */
    if(ezafePref[prefTok] && toks.length>1
       && /^(east|ye|e)$/.test(toks[0])) toks=toks.slice(1);
    /* 阿拉伯定冠詞：Muhafazat al Qahirah->qahirah->cairo、
       Mintaqat ar Riyad->riyad->riyadh、Baladiyat ad Dawhah */
    if(arabicPref[prefTok] && toks.length>1
       && /^(al|ar|ad|as|ash|az|at|an|ath|adh)$/.test(toks[0]))
      toks=toks.slice(1);
    /* 阿爾巴尼亞連接詞：Qarku i Tiranës、Bashkia e Tiranës */
    if(/^(qarku|bashkia)$/.test(prefTok) && toks.length>1
       && /^(i|e|east)$/.test(toks[0])) toks=toks.slice(1);
  }
  while(toks.length>1 && adminSuffix[toks[toks.length-1]]){
    var lastTok=toks[toks.length-1];
    if(/^(island|islands|ile|iles|isle|isles|atoll|atolls|reef|reefs)$/.test(lastTok)
       && keepIsland[toks[toks.length-2]]) break;
    toks.pop();
  }
  while(toks.length>2 && adminSuffix[toks[0]]
        && !/^(of|de|di|du|des|la|le|del|della)$/.test(toks[1])) toks.shift();
  norm=toks.join(" ");
  return PLACE_SEG_ALIAS[norm]||norm;
}
function placeSegMatch(a,b){
  var na=placeSegNorm(a), nb=placeSegNorm(b);
  if(!na || !nb) return false;
  if(na===nb) return true;
  /* 嚴格地理守衛（2026-12-30）：子字串包含不可把不同地點配在一起。
     Baker≠Baker Island、Howland≠Howland Island（UTC-12）、
     Wake≠Wake Island、Palmyra（敘利亞）≠Palmyra Atoll、
     Kingman（亞利桑那）≠Kingman Reef、Christmas≠Christmas Island、
     Washington≠Washington Island、Victoria≠Victoria Island、
     Hawaii（州）≠Hawaii Island、Auckland（市）≠Auckland Islands、
     Smith/James/Long 等姓氏/教名/泛稱島名同理；
     群島專名 Galapagos/Azores/Faroe 等基底名仍可對上完整形。
     island/islands、atoll/atolls、reef/reefs 單複數等價。 */
  var archipelagoProper={galapagos:1,azores:1,madeira:1,faroe:1,
    shetland:1,orkney:1,scilly:1,balearic:1,ionian:1,tiwi:1,
    aleutian:1,kuril:1,ryukyu:1,bonin:1,andaman:1,nicobar:1,
    lakshadweep:1,maldive:1,hawaiian:1,hebrides:1,comoros:1,
    seychelles:1};
  function islandBase(s){
    var m=s.match(/^(.*) (island|islands|atoll|atolls|reef|reefs)$/);
    return m?{base:m[1],kind:m[2]}:null;
  }
  function ambigIslandBase(base){
    if(archipelagoProper[base]) return false;
    var bt=base.split(" ");
    return !!(PLACE_KEEP_ISLAND[base]
      || PLACE_KEEP_ISLAND[bt[bt.length-1]]);
  }
  var ia=islandBase(na), ib=islandBase(nb);
  var distinctIslandPlural={"prince edward":1,cocos:1};
  if(ia && ib && ia.base===ib.base){
    if(ia.kind===ib.kind) return true;
    if(distinctIslandPlural[ia.base]) return false;
    if(ia.kind.replace(/s$/,"")===ib.kind.replace(/s$/,"")) return true;
    if(ambigIslandBase(ia.base)) return false;
  }
  if(ia && !ib && ia.base===nb && ambigIslandBase(ia.base)) return false;
  if(ib && !ia && ib.base===na && ambigIslandBase(ib.base)) return false;
  /* 本名含泛稱/方向/聖人前綴的不同地點：New York≠York、
     North Carolina≠Carolina、West Virginia≠Virginia、
     Saint Louis≠Louis、Fort Worth≠Worth、Port Arthur≠Arthur、
     Mount Vernon≠Vernon、District of Columbia≠Columbia、
     State of Mexico≠Mexico、Kota Kinabalu≠Kinabalu、
     Rancho Santa Margarita≠Santa Margarita、Guinea-Bissau≠Guinea。
     只擋「長形=區別前綴+短形」與下列專名包含，
     Sylvania Waters~Sylvania、Holmes Chapel~Chapel 照舊可配。 */
  var properSeg={"kota kinabalu":1,"kota bharu":1,"kota tinggi":1,
    "kota belud":1,"kota marudu":1,"kota samarahan":1,"kota setar":1,
    "kota damansara":1,"kota kemuning":1,"rancho saint margarita":1,
    "borough park":1,"guinea bissau":1,"sierra leone":1,
    "costa rica":1,"puerto rico":1,"dominican republic":1,
    "czech republic":1,"central african republic":1,
    "cocos keeling":1,"cocos island":1,"espiritu saint":1,
    "prince edward island":1,"prince edward islands":1};
  if((properSeg[na] && (" "+na+" ").indexOf(" "+nb+" ")>=0)
     || (properSeg[nb] && (" "+nb+" ").indexOf(" "+na+" ")>=0))
    return false;
  var distinctPref={new:1,north:1,south:1,east:1,west:1,central:1,
    northern:1,southern:1,eastern:1,western:1,
    upper:1,lower:1,greater:1,grand:1,great:1,little:1,saint:1,
    fort:1,pt:1,mount:1,lake:1,city:1,town:1,village:1,county:1,
    district:1,state:1,region:1,province:1,british:1,equatorial:1,
    papua:1,metro:1,metropolitan:1,republic:1,kingdom:1,
    principality:1,emirate:1,sultanate:1,commonwealth:1};
  function distinctPrefix(longS,shortS){
    if(longS.length<=shortS.length) return false;
    if(longS.slice(-shortS.length)!==shortS) return false;
    var extra=longS.slice(0,longS.length-shortS.length).trim();
    if(!extra) return false;
    return extra.split(" ").every(function(w){
      return distinctPref[w] || w==="of" || w==="and";
    }) && extra.split(" ").some(function(w){
      return !!distinctPref[w];
    });
  }
  if(distinctPrefix(na,nb) || distinctPrefix(nb,na)) return false;
  if((" "+na+" ").indexOf(" "+nb+" ")>=0
     || (" "+nb+" ").indexOf(" "+na+" ")>=0) return true;
  /* 表示方式變體（2026-12-27 補足）：連寫 AnnArbor=Ann Arbor、
     & 寫法 Tyne & Wear=Tyne and Wear（and 段省略）、
     方向倒置 East Cheshire=Cheshire East（token 集合相同）。
     只在段比對時等價、顯示照原文，不進別名表避免膨脹與鏈。 */
  if(na.replace(/ /g,"")===nb.replace(/ /g,"")) return true;
  var dropAnd=function(s){
    return s.split(" ").filter(function(t){return t!=="and";}).join(" ");
  };
  if(dropAnd(na)===dropAnd(nb)) return true;
  var ta=na.split(" ").sort().join(" "), tb=nb.split(" ").sort().join(" ");
  return ta===tb;
}
function isStreetSeg(seg){
  return /^\s*\d{1,6}\s+[A-Za-z]/.test(seg)
    || /\b(street|st|road|rd|avenue|ave|boulevard|blvd|drive|dr|lane|ln|court|ct|place|pl|highway|hwy|parkway|pkwy|circle|cir|terrace|ter|trail|trl|way|walk|row|alley|expressway|freeway)\.?$/i.test(seg.trim());
}
/* 海外領地與本土算同一個國家脈絡：🇺🇸 San Juan, Puerto Rico 的座標
   反查是 PR、🇫🇷 Réunion 反查是 RE，不可當國家對不上把座標丟掉 */
var COUNTRY_EQUIV_GROUPS=[
  ["US","PR","GU","VI","AS","MP","UM"],
  ["FR","RE","GF","MQ","GP","YT","NC","PF","PM","BL","MF","WF","TF"],
  ["NL","BQ","CW","AW","SX"],["DK","GL","FO"],["NO","SJ"],
  ["GB","GI","IM","JE","GG","FK","SH","BM","KY","TC","VG","AI","MS","IO","PN","GS"],
  ["CN","HK","MO"],["AU","CX","CC","NF","HM"],["NZ","CK","NU","TK"],["FI","AX"]
];
var COUNTRY_EQUIV={};
COUNTRY_EQUIV_GROUPS.forEach(function(g,gi){
  g.forEach(function(c){ COUNTRY_EQUIV[c]=gi; });
});
function countryCompatible(a,b){
  if(!a || !b) return true;
  if(a===b) return true;
  return COUNTRY_EQUIV[a]!==undefined && COUNTRY_EQUIV[a]===COUNTRY_EQUIV[b];
}
/* 原文地名段資訊：assignCoords 與座標驗證（prepareCoordVerification）共用 */
function spawnPlaceInfo(sp){
  var textSegs=(sp.city||"").split(",").map(function(x){return x.trim();}).filter(Boolean);
  var textState=null;
  /* 原文國家已知不是美國時，WA 這類縮寫是當地州／省（Perth, WA 是
     西澳、不是華盛頓州），不可拿美國州去核對 */
  if(!sp.countryCode || countryCompatible(sp.countryCode,"US")){
    textSegs.forEach(function(seg,idx){
      var st=usStateOf(seg);
      if(st && idx>0) textState=st;
    });
  }
  var hasLatinPlace=textSegs.some(function(seg){
    return /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(seg);
  });
  return {textSegs:textSegs,textState:textState,hasLatinPlace:hasLatinPlace};
}
/* 原文地名段 vs 座標反查地名段逐段核對（街道／小地名／城市／郡／州） */
/* 反查有效段名：address 欄位段（geo.names）＋ display_name 段。
   Nominatim 有時 address 缺 county／unitary 欄位，但 display_name
   仍寫得出行政區段（如 Brereton, Cheshire East, England 的
   Cheshire East）；只看欄位段會把同行政區的鄰村座標誤判段全
   對不上而拒配。display_name 是該點的層級鏈，段對上原文才算
   證據，段對不上照舊嚴格拒配，不靠距離救。舊 Redis 快取的
   geo 也帶 displayName，套用此函式即生效、不必清快取。 */
function geoEffectiveNames(geo){
  var names=((geo&&geo.names)||[]).slice();
  if(!geo || !geo.displayName) return names;
  var seen={};
  names.forEach(function(gn){ seen[placeSegNorm(gn.name)]=true; });
  String(geo.displayName).split(",").forEach(function(seg){
    var s=seg.trim();
    if(!s || seen[placeSegNorm(s)]) return;
    if(!geoSegUsable(s,5,geo.country)) return;
    seen[placeSegNorm(s)]=true;
    names.push({name:s,kind:"state",weight:5000});
  });
  return names;
}
function geoMatchInfo(sp,geo,info){
  info=info||spawnPlaceInfo(sp);
  var matchedKind={};
  geoEffectiveNames(geo).forEach(function(gn){
    var hit=info.textSegs.some(function(seg){
      if(gn.kind==="state" && info.textState)
        return info.textState.name===segKey(gn.name) || info.textState.abbr===(geo&&geo.stateCode);
      return placeSegMatch(seg,gn.name);
    });
    if(hit && !matchedKind[gn.kind]) matchedKind[gn.kind]=gn.weight||0;
  });
  return {
    matchedKind:matchedKind,
    anyMatch:Object.keys(matchedKind).length>0,
    strongMatch:!!(matchedKind.road || matchedKind.sub || matchedKind.city)
  };
}
/* 原文地點正查範圍框包含判斷：座標落在原文地點 boundingbox
   （州／島／大城市）內 = 地理包含，算對得起來；框外 = 不在
   原文地點範圍內。沒有正查結果／沒有範圍框回 null（沒證據）。
   配對只看地理段比對與範圍包含，不看距離：幾公里門檻會把
   鄰近的另一個城市配進來（桃園／台北），地理訊息錯了就是錯了。 */
function coordInPlaceBbox(sp,co){
  var p=sp&&sp.placePoint;
  if(!p || !p.bbox || p.bbox.length!==4) return null;
  return co.lat>=p.bbox[0] && co.lat<=p.bbox[1]
      && co.lon>=p.bbox[2] && co.lon<=p.bbox[3];
}
/* 父段地點範圍框救回（2026-12-30 Dragonair Lees, Oldham 例）：
   原文「小地名, 父地名」（Lees 村, Oldham 鎮／自治市）座標反查在
   鄰近 Ashton-under-Lyne, Tameside，Lees／Oldham 一段都對不上，
   且在 Lees 村節點小框（Nominatim node 合成 ±0.02° 框、非村界）
   南邊外側，只寫 Oldham 時座標本來就在 Oldham 範圍框內會配，
   多寫 Lees 反而被小框拒掉。救回條件全部成立才配（嚴格不放寬）：
   組合正查 display 確認父段是小地名的上層（Lees, Oldham, …）、
   父段單獨正查是鎮／市級小框（跨度 ≤0.12°×0.18°，郡／州／省
   大框不算，Weddington, Union County 的 Charlotte 座標不靠郡框
   救回）且座標落在父段框內、反查與組合正查共享原文之外的上層
   段（Greater Manchester；只共享國家／England 不算，Manchester
   市中心同屬 Greater Manchester 但在 Oldham 框外照拒）、國家
   相容。段對上的座標分數仍遠優於此救回，多筆不會串配。 */
function parentPlaceBboxRescue(sp,co,info,geo){
  info=info||spawnPlaceInfo(sp);
  if(!sp || !co || !geo || info.textSegs.length<2) return false;
  var combined=sp.placePoint, parent=sp.parentPlacePoint;
  if(!combined || !parent || !parent.bbox || parent.bbox.length!==4)
    return false;
  if(parent.countryCode && sp.countryCode
     && !countryCompatible(parent.countryCode,sp.countryCode)) return false;
  if(geo.countryCode && sp.countryCode
     && !countryCompatible(geo.countryCode,sp.countryCode)) return false;
  var lastSeg=info.textSegs[info.textSegs.length-1];
  function dispSegs(p){
    return String(p.displayName||"").split(",")
      .map(function(x){return x.trim();}).filter(Boolean);
  }
  if(!dispSegs(combined).some(function(d){
       return placeSegMatch(lastSeg,d); })) return false;
  if(!dispSegs(parent).some(function(d){
       return placeSegMatch(lastSeg,d); })) return false;
  var bb=parent.bbox;
  /* 原路徑（Lees, Oldham）：父段鎮／市級小框包含座標＋共享上層段 */
  if(bb[1]-bb[0]<=0.12 && bb[3]-bb[2]<=0.18
     && !(parent.addresstype
       && !/^(town|city|village|suburb|borough|hamlet|municipality)$/
            .test(parent.addresstype))
     && co.lat>=bb[0] && co.lat<=bb[1]
     && co.lon>=bb[2] && co.lon<=bb[3]){
    /* 父段單獨正查不可查到同名異地：其 display 須與組合正查
       共享原文之外的上層段（Oldham, Greater Manchester…） */
    function upperSeg(d){
      return !/\d/.test(d)
        && !info.textSegs.some(function(seg){
             return placeSegMatch(seg,d); })
        && !(geo.country && placeSegMatch(geo.country,d))
        && !/^(england|scotland|wales|northern ireland)$/i.test(d);
    }
    if(dispSegs(parent).some(function(d){
         return upperSeg(d) && dispSegs(combined).some(function(c){
           return placeSegMatch(d,c); }); })){
      var geoNames=geoEffectiveNames(geo);
      if(dispSegs(combined).some(function(d){
        if(/\d/.test(d)) return false;          /* 郵遞區號不是上層段 */
        if(info.textSegs.some(function(seg){
             return placeSegMatch(seg,d); })) return false;
        if(geo.country && placeSegMatch(geo.country,d)) return false;
        if(/^(england|scotland|wales|northern ireland)$/i.test(d))
          return false;
        return geoNames.some(function(gn){
          return placeSegMatch(d,gn.name); });
      })) return true;
    }
  }
  /* 禮儀郡路徑（2026-12-31 Mesprit Water Eaton, Milton Keynes 例）：
     原文小地名在英格蘭 unitary 城市下（組合正查 display 寫
     City of Milton Keynes，county 欄是 unitary 本身），座標落在
     城市界外鄰村（Great Brickhill），反查 county 是該 unitary 的
     禮儀郡 Buckinghamshire，與組合 display 一段都對不上；座標又在
     小地名合成小框（±0.02°）與城市框南緣外約 1.9 公里，父段框
     包含與共享上層段兩條原路徑都救不回。全部成立才配（嚴格不
     放寬）：組合 display 同時確認小地名與父段、且有 City of 父段
     的 unitary 段；父段是 city/town（Milton Keynes 城市框跨度
     0.133°×0.223°，原小框上限擋掉，故此路徑上限 0.20°×0.30°，
     郡／州大框仍不算）；反查 county 段正是該 unitary 的禮儀郡
     （下表，City of X 寫法才觸發）；座標貼著組合小框與父段框
     邊緣（框外 ≤0.02° 緯／0.03° 經，組合框本身須小地名級
     ≤0.12°×0.18°）。同禮儀郡遠地座標（Aylesbury）貼不著框緣
     照拒，鄰郡座標 county 對不上照拒，不靠距離單獨救。 */
  var CEREMONIAL_COUNTY={
    "milton keynes":"buckinghamshire","york":"north yorkshire",
    "peterborough":"cambridgeshire",
    "leicester":"leicestershire","nottingham":"nottinghamshire",
    "stoke on trent":"staffordshire",
    "hull":"east riding of yorkshire",
    "brighton and hove":"east sussex","portsmouth":"hampshire",
    "southampton":"hampshire","plymouth":"devon",
    "coventry":"west midlands","wolverhampton":"west midlands",
    "birmingham":"west midlands"
  };
  var ceremonial=CEREMONIAL_COUNTY[placeSegNorm(lastSeg)];
  if(!ceremonial) return false;
  if(parent.addresstype
     && !/^(town|city)$/.test(parent.addresstype)) return false;
  if(bb[1]-bb[0]>0.20 || bb[3]-bb[2]>0.30) return false;
  var cb=combined.bbox;
  if(!cb || cb.length!==4) return false;
  if(cb[1]-cb[0]>0.12 || cb[3]-cb[2]>0.18) return false;
  function nearBox(box){
    return co.lat>=box[0]-0.02 && co.lat<=box[1]+0.02
        && co.lon>=box[2]-0.03 && co.lon<=box[3]+0.03;
  }
  if(!nearBox(cb) || !nearBox(bb)) return false;
  if(!dispSegs(combined).some(function(d){
       return placeSegMatch(info.textSegs[0],d); })) return false;
  if(!dispSegs(combined).some(function(d){
       return /^city of\s/i.test(d) && placeSegMatch(lastSeg,d); }))
    return false;
  return geoEffectiveNames(geo).some(function(gn){
    return gn.kind==="county"
      && placeSegNorm(gn.name)===ceremonial;
  });
}
/* 小地名貼框緣救回（2027-01-02 Treecko Matsubushi, Chiba 例）：
   原文小地名 Matsubushi 實際在 Saitama、鄰 Chiba，頻道把父段
   寫成鄰縣 Chiba；座標 35.97003,139.81958 在 Matsubushi 北界
   外約 0.0011°、反查落在鄰市 Kasukabe, Saitama，Matsubushi／
   Chiba 一段都對不上，組合正查框又差一點包不住，LINE 全拒配。
   全部成立才配（嚴格不放寬）：原文至少兩段；正查（組合查不到
   小地名時改查小地名本身）display 確認第一段小地名、但不確認
   最後一段父地名（父段寫成鄰近行政區）；正查是鎮／市級小框
   （跨度 ≤0.12°×0.18°，郡／州／縣大框不算）；座標在框內或貼著
   框緣（框外 ≤0.002° 緯／0.003° 經）；反查與正查共享小地名之外
   的上層段（Saitama，只共享國家不算）；國家相容。父段寫對的
   鄰鎮座標（Versailles 配 Saint-Cyr）正查 display 會確認父段，
   不走這條照拒；貼不著框緣、上層段對不上也照拒。分數弱於段
   對上與父段救回，多筆不串配。 */
function localityPlaceEdgeRescue(sp,co,info,geo){
  info=info||spawnPlaceInfo(sp);
  if(!sp || !co || !geo || info.textSegs.length<2) return false;
  if(geo.countryCode && sp.countryCode
     && !countryCompatible(geo.countryCode,sp.countryCode)) return false;
  var firstSeg=info.textSegs[0];
  var lastSeg=info.textSegs[info.textSegs.length-1];
  var points=[sp.localityPlacePoint,sp.placePoint].filter(Boolean);
  return points.some(function(p){
    if(!p.bbox || p.bbox.length!==4) return false;
    if(p.countryCode && sp.countryCode
       && !countryCompatible(p.countryCode,sp.countryCode)) return false;
    if(p.addresstype
       && !/^(town|city|village|suburb|hamlet|municipality|neighbourhood|quarter|borough|district|city_district|subdistrict)$/
            .test(p.addresstype)) return false;
    var bb=p.bbox;
    if(bb[1]-bb[0]>0.12 || bb[3]-bb[2]>0.18) return false;
    if(co.lat<bb[0]-0.002 || co.lat>bb[1]+0.002
       || co.lon<bb[2]-0.003 || co.lon>bb[3]+0.003) return false;
    var dispSegs=String(p.displayName||"").split(",")
      .map(function(x){return x.trim();}).filter(Boolean);
    if(!dispSegs.some(function(d){
         return placeSegMatch(firstSeg,d); })) return false;
    if(dispSegs.some(function(d){
         return placeSegMatch(lastSeg,d); })) return false;
    var geoNames=geoEffectiveNames(geo);
    return dispSegs.some(function(d){
      if(/\d/.test(d)) return false;
      if(placeSegMatch(firstSeg,d)) return false;
      if(geo.country && placeSegMatch(geo.country,d)) return false;
      return geoNames.some(function(gn){
        return placeSegMatch(d,gn.name); });
    });
  });
}
/* Pokedex100 單隻邊境救回（2026-12-21 使用者定）：僅限只貼一隻
   Pokedex100 格式（:flag_xx: ***Name***）＋一組座標，座標落在
   原文地點正查中心／範圍框邊緣 10 公里內、但反查段對不上
   （邊境附近跨到隔壁城市／郡／州／國，如 Weddington 原文、
   座標在 Charlotte；Dove Cove 原文、座標在 Fort Valley），
   視為同一隻照配。Pokedex100 貼兩隻以上、其他格式、超過
   10 公里，一律照舊嚴格不配（Ekans Nice/Gers、Sultanbeyli
   多隻照拒）。正查結果須與原文國家相容、且 displayName 至少
   一段跟原文地名對上，避免正查挑到同國無關地點來救亂配。 */
function pokedexBorderRescueKm(sp,co,spawns,coords,info){
  if(!sp || !sp.pokedex100) return null;
  if(spawns.length!==1 || coords.length!==1) return null;
  var p=sp.placePoint;
  if(!p || !isFinite(p.lat) || !isFinite(p.lon)) return null;
  if(p.countryCode && sp.countryCode
     && !countryCompatible(p.countryCode,sp.countryCode)) return null;
  info=info||spawnPlaceInfo(sp);
  var dispSegs=String(p.displayName||"").split(",")
    .map(function(x){return x.trim();}).filter(Boolean);
  var segOk=!dispSegs.length || info.textSegs.some(function(seg){
    return dispSegs.some(function(d){ return placeSegMatch(seg,d); });
  });
  if(!segOk) return null;
  var km=distKm(co.lat,co.lon,p.lat,p.lon);
  if(p.bbox && p.bbox.length===4){
    var clat=Math.max(p.bbox[0],Math.min(p.bbox[1],co.lat));
    var clon=Math.max(p.bbox[2],Math.min(p.bbox[3],co.lon));
    km=Math.min(km,distKm(co.lat,co.lon,clat,clon));
  }
  return km<=10 ? km : null;
}
function assignCoords(spawns,coords){
  /* 配對驗證：國家先分流，同城市多筆再依街道／小地名／區名／城市／郡／州
     與座標反查結果逐段核對，不只看城市；街道對上是最強證據。
     對不起來就不要硬亂配對：國家／州矛盾、或原文有英文地名但座標
     反查的街道／小地名／城市／郡／州一段都對不上時，這組座標不配給
     這隻怪（就算它是最後剩下的座標、這隻是最後剩下的怪也一樣），
     怪標「座標未提供」，座標列進提醒讓使用者確認。
     例外（不是亂配、是證據夠）：原文沒地名（暴力攻）由座標補地名；
     中文地名無法跟英文反查比對、只核對國家；反查查不到地名時
     無法證明對不上，照舊配；座標就寫在該隻怪自己的區塊裡
     （單筆、或非最後一筆、或每筆都有自己座標的排法）是結構證據，
     地名寫法不同（München／Munich）也配，但國家／州矛盾仍不配。
     座標集中列在最後時全在最後一個區塊，不算最後一隻的結構證據。
     回傳：跟任何一隻都對不上、因此沒配出去的座標清單（提醒用） */
  var pairs=[];
  var eligibleFor={};   /* ci -> 是否至少跟一隻怪對得起來 */
  /* Pokedex100 單隻邊境救回實際推翻拒配時標記（webhook 額外提醒用）；
     每次配對重算，先清掉舊標記避免殘留誤提醒 */
  spawns.forEach(function(sp){
    sp.pokedexBorderRescued=false;
    sp.pokedexBorderRescueKm=null;
  });
  spawns.forEach(function(sp,si){
    var info=spawnPlaceInfo(sp);
    var textSegs=info.textSegs, textState=info.textState,
        hasLatinPlace=info.hasLatinPlace;
    coords.forEach(function(co,ci){
      var score=0, eligible=true, borderRescue=false, borderRescueUsed=false, borderKm=null, parentRescue=false, localityRescue=false;
      var inPlaceBbox=coordInPlaceBbox(sp,co);
      if(co.geo){
        var geo=co.geo;
        var countryMismatch=!!(geo.countryCode && sp.countryCode
          && !countryCompatible(geo.countryCode,sp.countryCode));
        if(geo.countryCode && sp.countryCode)
          score += countryMismatch? 100000 : -100000;
        else if(geo.countryCode && !countryCompatible(geo.countryCode,"US") && textState
                && (textState.text.length>2 || countryCompatible(sp.countryCode,"US")))
          score += 50000;   /* 原文寫美國州全名、座標不在美國 */
        var gm=geoMatchInfo(sp,geo,info);
        var matchedKind=gm.matchedKind;
        Object.keys(matchedKind).forEach(function(k){ score-=matchedKind[k]; });
        var anyMatch=gm.anyMatch;
        var strongMatch=gm.strongMatch;
        /* WA／PA／MA 這類縮寫會撞名其他國家的州／省碼：Perth, WA 的
           WA 是西澳、Belém, PA 的 PA 是帕拉州，解析時誤推成美國，
           但城市對上＋州碼對上就是這隻的座標，國旗之後依座標修正 */
        var stateCodeRescue=strongMatch && textState && geo.stateCode
          && textState.abbr===geo.stateCode;
        /* 國界邊座標反查（zoom18 最近地址）會跳到鄰國：Herzogenrath
           （德）座標反查成 Kerkrade, Limburg, Netherlands，城市段
           Herzogenrath／州段 Nordrhein-Westfalen 一段都對不上。
           座標落在原文地點正查範圍框內、且正查結果國家與原文相容
           = 地理包含證據，國家矛盾不擋；框外／正查不到照舊不配
           （Sultanbeyli, Kocaeli 配 Tuzla, Istanbul 正查無結果、
           Ekans Borriglione, Nice 座標在 Gers 框外，都不救）。 */
        var bboxRescue=inPlaceBbox===true && sp.placePoint
          && (!sp.placePoint.countryCode || !sp.countryCode
              || countryCompatible(sp.placePoint.countryCode,sp.countryCode));
        /* Pokedex100 單隻＋座標在原文地點 10 公里內：邊境跨界
           段對不上／州國矛盾也配（多隻與其他格式回 null 照嚴格） */
        borderKm=pokedexBorderRescueKm(sp,co,spawns,coords,info);
        borderRescue=borderKm!==null;
        /* 救回是否真的推翻拒配（正常段對上配到的不算、不提醒）：
           國家／州矛盾、段全對不上且框外（或無正查證據又非結構證據）
           本來都會拒配，靠 10 公里邊境規則才配 → 標記提醒飛過去查看 */
        if(borderRescue){
          var structural0=co.block===si && (spawns.length===1
            || si<spawns.length-1
            || coords.some(function(c){ return c.block<si; }));
          borderRescueUsed=
            (countryMismatch && !stateCodeRescue && !bboxRescue)
            || !!(textState && geo.state && geo.countryCode && !bboxRescue
               && textState.name!==segKey(geo.state)
               && textState.abbr!==geo.stateCode
               && (countryCompatible(geo.countryCode,"US")
                   || textState.text.length>2
                   || countryCompatible(sp.countryCode,"US")))
            || !!(textState && geo.countryCode
               && !countryCompatible(geo.countryCode,"US")
               && (textState.text.length>2 || countryCompatible(sp.countryCode,"US"))
               && !stateCodeRescue && !bboxRescue)
            || (!anyMatch && hasLatinPlace && geoEffectiveNames(geo).length
               && (inPlaceBbox===false
                   || (inPlaceBbox===null && !structural0)))
            || (hasLatinPlace && inPlaceBbox===false && !anyMatch);
        }
        if(borderRescue && !anyMatch) score-=1000;
        /* 父段小框救回（Lees, Oldham）：分數弱於段對上與組合框
           包含，多筆時段對上的怪先配，不串座標 */
        parentRescue=!anyMatch && !countryMismatch
          && parentPlaceBboxRescue(sp,co,info,geo);
        if(parentRescue) score-=500;
        /* 小地名貼框緣救回（Matsubushi, Chiba）：分數弱於段對上
           與父段救回，多筆時段對上的怪先配，不串座標 */
        localityRescue=!anyMatch && !countryMismatch && !parentRescue
          && localityPlaceEdgeRescue(sp,co,info,geo);
        if(localityRescue) score-=400;
        if(countryMismatch && !stateCodeRescue && !bboxRescue && !borderRescue) eligible=false;
        /* 州矛盾不硬配：Springfield, Illinois 不可配 Springfield, Missouri
           的座標（城市同名也不算對得起來）；縮寫撞名（WA=西澳）除外 */
        if(textState && geo.state && geo.countryCode && !bboxRescue && !borderRescue
           && textState.name!==segKey(geo.state)
           && textState.abbr!==geo.stateCode
           && (countryCompatible(geo.countryCode,"US")
               || textState.text.length>2
               || countryCompatible(sp.countryCode,"US")))
          eligible=false;
        if(textState && geo.countryCode
           && !countryCompatible(geo.countryCode,"US")
           && (textState.text.length>2 || countryCompatible(sp.countryCode,"US"))
           && !stateCodeRescue && !bboxRescue && !borderRescue)
          eligible=false;
        /* 原文有英文地名、座標反查也有地名，但一段都對不上：
           只看地理證據、不看距離。座標落在原文地點正查範圍框
           （prepareCoordVerification 查好放 sp.placePoint）內 =
           地理包含（大城市／州／島的範圍），照配；框外就是不在
           原文地點，不配（Borriglione, Nice 原文、座標在 Gers；
           Versailles 原文、座標在鄰鎮 Saint-Cyr-l'École；桃園
           原文配台北座標——鄰近也一樣，地理訊息錯了就是錯了，
           結構證據也不能救）。
           州／地區段對上（anyMatch 含 state）照配：
           Unhošť 座標在隔壁村但 Středočeský 州段對上、Linz 座標
           在河對岸但 Rheinland-Pfalz 邦段對上、只寫 Texas／
           Queensland 的座標在州內任何地方都配。
           沒有正查證據（正查失敗／離線／無範圍框）才退回結構
           證據：座標寫在自己區塊裡照配，不因查不到就斷怪；
           座標集中在最後又一段都對不上，照舊不硬配。
           （中文地名／沒地名／反查無地名時無法這樣核對） */
        if(eligible && !anyMatch && hasLatinPlace && !borderRescue
           && !parentRescue && !localityRescue
           && geoEffectiveNames(geo).length){
          if(inPlaceBbox!==null){
            if(!inPlaceBbox) eligible=false;
            else score-=1000;
          }else{
            var structural=co.block===si && (spawns.length===1
              || si<spawns.length-1
              || coords.some(function(c){ return c.block<si; }));
            if(!structural) eligible=false;
          }
        }
        /* 原文有街道但座標街道對不上：同城市多筆時扣分，讓對得上的那筆先配 */
        if(geo.road && textSegs.some(isStreetSeg) && !matchedKind.road) score += 15000;
        /* 原文有小地名／區段（街道、城市、郡、州之外還有段）但座標小地名對不上 */
        var extraSegs=textSegs.filter(function(seg,idx){
          return idx>0 && !isStreetSeg(seg) && !usStateOf(seg)
            && !/county$/i.test(seg) && !(geo.city && placeSegMatch(seg,geo.city));
        });
        if(extraSegs.length && (geo.names||[]).some(function(g){return g.kind==="sub";})
           && !matchedKind.sub) score += 6000;
        /* 州對不上（原文 Texas、座標在 California）扣分 */
        if(textState && geo.countryCode==="US" && geo.state
           && textState.name!==segKey(geo.state) && textState.abbr!==geo.stateCode)
          score += 20000;
      }else if(sp.countryCode && COUNTRY_CENTROID[sp.countryCode]){
        var c=COUNTRY_CENTROID[sp.countryCode];
        score += distKm(co.lat,co.lon,c[0],c[1]);
      }else{
        score += 5000;
      }
      /* 反查沒地名可比對、但正查範圍框證明座標不在原文地點
         範圍內：一樣不硬配（框內的州／島座標是地理包含，照配） */
      if(eligible && hasLatinPlace && inPlaceBbox===false && !borderRescue
         && !parentRescue && !localityRescue
         && !(co.geo && geoMatchInfo(sp,co.geo,info).anyMatch))
        eligible=false;
      if(co.block===si) score-=300;           /* 同區塊小加分 */
      score += Math.abs(co.order-si)*0.01;    /* 同分時照順序 */
      /* 對不起來的不進配對池：剩下的座標不硬塞給剩下的怪 */
      if(eligible){
        eligibleFor[ci]=true;
        pairs.push({si:si,ci:ci,score:score,
          borderRescueUsed:borderRescueUsed,borderKm:borderKm});
      }
    });
  });
  pairs.sort(function(a,b){return a.score-b.score;});
  var usedS={}, usedC={};
  pairs.forEach(function(p){
    if(usedS[p.si]||usedC[p.ci]) return;
    usedS[p.si]=true; usedC[p.ci]=true;
    spawns[p.si].coord=coords[p.ci];
    if(p.borderRescueUsed){
      spawns[p.si].pokedexBorderRescued=true;
      spawns[p.si].pokedexBorderRescueKm=p.borderKm;
    }
  });
  /* 跟任何一隻都對不上、沒配出去的座標（重複／多餘但對得起來的
     座標不算對不上，不提醒） */
  return coords.filter(function(co,ci){
    return !usedC[ci] && !eligibleFor[ci];
  });
}
/* 座標反查地名層級（內部核對用）：小地名→區→城市→郡／省→大區→州／邦，
   只有國家名換國旗、不顯示。顯示時縮成小地名＋城市最多兩段，
   如 Notre-Dame, Versailles, Yvelines, Ile-de-France, France
   → 🇫🇷 Notre-Dame, Versailles。
   街道／門牌／郵遞區號／景點名不是行政層級，不進地名行；
   Metropolitan France 這種超國家範圍、非英文的次分區也不進。 */
function geoSegUsable(name,rank,country){
  var s=String(name||"").trim();
  if(!s || s.length>80) return false;
  if(/^[0-9][0-9\- ]*$/.test(s)) return false;          /* 郵遞區號 */
  if(rank>=4 && /\d/.test(s)) return false;             /* WC2N 5DU 等上層郵遞區號 */
  if(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(s)) return false;
  var key=segKey(s);
  if(/^(metropolitan france|european union|europe|asia|africa|north america|south america|oceania|antarctica)$/.test(key))
    return false;
  if(country && key===segKey(country) && rank>3) return false;
  if(country && key==="metropolitan "+segKey(country)) return false;
  return true;
}
function buildGeoHierarchy(a,displayName){
  var parts=[];
  function add(name,rank,kind){
    var s=String(name||"").trim();
    if(!geoSegUsable(s,rank,a.country)) return;
    /* 不同層級同名也只留一次、留較完整的那個（位置照第一次出現處）：
       城市 Zaragoza 與省 Zaragoza 不可各留一段；
       Baitang 與 Baitang Village 只留 Baitang Village */
    for(var i=0;i<parts.length;i++){
      if(placeSegDedupeKey(parts[i].name)===placeSegDedupeKey(s)){
        /* 郡／省／州層級（rank>=4）不可把城市名升級成 Midland County、
           Zaragoza Province；小地名／區／城市的完整版才升級 */
        if(rank<=3
           && placeSegCompleteness(s)>placeSegCompleteness(parts[i].name))
          parts[i].name=s;
        return;
      }
    }
    parts.push({name:s,rank:rank,kind:kind});
  }
  /* 同一層級有多個欄位時照優先序取一個，但同名帶後綴的較完整版本優先：
     suburb=Baitang、village=Baitang Village → Baitang Village */
  function pickLocal(cands){
    var list=cands.filter(Boolean), best=list[0]||"";
    list.forEach(function(c){
      if(placeSegDedupeKey(c)===placeSegDedupeKey(best)
         && placeSegCompleteness(c)>placeSegCompleteness(best)) best=c;
    });
    return best;
  }
  var locality=pickLocal([a.suburb,a.neighbourhood,a.quarter,a.hamlet,a.village]);
  var district=pickLocal([a.borough,a.city_district,a.district,a.subdistrict]);
  var city=pickLocal([a.city,a.town,a.municipality]);
  add(locality,1,"locality");
  add(district,2,"district");
  add(city,3,"city");
  add(a.county,4,"county");
  add(a.state_district,5,"stateDistrict");
  add(a.region,5,"region");
  add(a.state,6,"state");
  add(a.province,6,"province");
  /* address 欄位缺的上層行政區從 display_name 補：東京（Shinjuku, Tokyo）、
     Greater London（City of Westminster, Greater London, England）都在城市之後 */
  if(displayName && city){
    var segs=String(displayName).split(",").map(function(x){return x.trim();}).filter(Boolean);
    var cityIdx=-1;
    segs.forEach(function(seg,i){
      if(cityIdx<0 && placeSegNorm(seg)===placeSegNorm(city)) cityIdx=i;
    });
    if(cityIdx<0) segs.forEach(function(seg,i){
      /* city 已升級成 Taipei City、display_name 只寫 Taipei 時也要對得上 */
      if(cityIdx<0 && placeSegDedupeKey(seg)===placeSegDedupeKey(city)) cityIdx=i;
    });
    if(cityIdx>=0){
      segs.slice(cityIdx+1).forEach(function(seg){
        if(a.postcode && segKey(seg)===segKey(a.postcode)) return;
        if(!geoSegUsable(seg,5,a.country)) return;
        for(var j=0;j<parts.length;j++){
          if(placeSegDedupeKey(parts[j].name)===placeSegDedupeKey(seg)){
            /* display_name 的上層段不升級城市名（Taipei 不變 Taipei City、
               Zaragoza 不變 Zaragoza Province） */
            return;
          }
        }
        var pos=parts.length;
        for(var i=0;i<parts.length;i++) if(parts[i].rank>5){ pos=i; break; }
        parts.splice(pos,0,{name:seg,rank:5,kind:"region"});
      });
    }
  }
  /* 小地名只是城市名的前半（Dillingen／Dillingen/Saar）就不重複列 */
  parts=parts.filter(function(p){
    if(p.rank>2 || !city) return true;
    return segKey(city).indexOf(segKey(p.name)+"/")!==0;
  });
  return parts;
}
function geoHierarchy(geo){
  if(geo.hierarchy && geo.hierarchy.length) return geo.hierarchy;
  return buildGeoHierarchy({
    suburb:geo.suburb,neighbourhood:geo.neighbourhood,quarter:geo.quarter,
    hamlet:geo.hamlet,village:geo.village,borough:geo.borough,
    city_district:geo.cityDistrict,district:geo.district,subdistrict:geo.subdistrict,
    city:geo.city,town:geo.town,municipality:geo.municipality,county:geo.county,
    state_district:geo.stateDistrict,region:geo.region,state:geo.state,
    province:geo.province,country:geo.country
  },geo.displayName);
}
/* 反查結果可用判定：至少要有國家碼／城市／地名層級其一。
   Nominatim 回錯誤 JSON（無 address）或空結果時組出的 geo 三者皆空，
   這種空 geo 不可進快取、不可當成功：相片／暴力攻怪沒有原文地名，
   國旗＋地名全靠反查，空 geo 被 Redis 快取 30 天就會每貼必缺
   🇸🇬 Tuas, Singapore 這行（2027-01-01 新加坡 1.27993,103.63957 例）。
   舊快取裡的空 geo 一律當 miss 重查、查到可用結果才覆寫。 */
function geoUsable(geo){
  return !!(geo && (geo.countryCode || geo.city ||
    (geo.hierarchy && geo.hierarchy.length)));
}
function reverseGeocode(coord,timeoutMs){
  /* zoom=18 才拿得到街道／小地名／區名，同城市多筆靠這些與座標核對配對；
     同時取得小地名／城市／郡／省／大區／州／國家做全層級地名與交叉驗證。
     呼叫端給的逾時（無原文地名時拉長到 8 秒）要大於內部 abort，
     不然外層還在等、內層先 abort，慢反查永遠補不到國旗地名。 */
  var url="https://nominatim.openstreetmap.org/reverse?lat="+coord.lat+"&lon="+coord.lon+
          "&format=json&zoom=18&accept-language=en";
  var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
  var abortMs=timeoutMs?Math.min(12000,Math.max(4500,timeoutMs+1000)):4500;
  var timer=ctrl?setTimeout(function(){ctrl.abort();},abortMs):null;
  return fetch(url,ctrl?{signal:ctrl.signal}:undefined).then(function(r){
    if(timer)clearTimeout(timer);
    if(!r.ok) throw new Error("geo "+r.status);
    return r.json();
  }).then(function(j){
    var a=j.address||{};
    var fields=[
      [a.road,"road",40000],
      [a.suburb,"sub",30000],[a.neighbourhood,"sub",30000],[a.quarter,"sub",30000],
      [a.borough,"sub",30000],[a.hamlet,"sub",30000],[a.village,"sub",30000],
      [a.city_district,"sub",30000],[a.district,"sub",30000],[a.subdistrict,"sub",30000],
      [a.city,"city",20000],[a.town,"city",20000],[a.municipality,"city",20000],
      [a.county,"county",8000],
      [a.state,"state",5000],[a.province,"state",5000],
      [a.region,"state",5000],[a.state_district,"state",5000]
    ];
    var names=[], seen={};
    fields.forEach(function(f){
      if(!f[0]) return;
      var key=placeSegNorm(f[0])+"|"+f[1];
      if(seen[key]) return;
      seen[key]=true;
      names.push({name:f[0],kind:f[1],weight:f[2]});
    });
    var hierarchy=buildGeoHierarchy(a,j.display_name||"");
    /* 全層級地名也進配對名單：Yvelines／Ile-de-France／Tokyo 這種上層
       行政區同樣能驗證座標配的是哪一隻 */
    hierarchy.forEach(function(h){
      var kind=h.rank<=2?"sub":h.rank===3?"city":h.rank===4?"county":"state";
      var weight=h.rank<=2?30000:h.rank===3?20000:h.rank===4?8000:5000;
      var key=placeSegNorm(h.name)+"|"+kind;
      if(seen[key]) return;
      seen[key]=true;
      names.push({name:h.name,kind:kind,weight:weight});
    });
    var hierCity="";
    hierarchy.forEach(function(h){ if(h.rank===3) hierCity=h.name; });
    var iso2=a["ISO3166-2-lvl4"]||"";
    var geo={
      countryCode:(a.country_code||"").toUpperCase()||null,
      country:a.country||"",
      displayName:j.display_name||"",
      hierarchy:hierarchy,
      city:hierCity||a.city||a.town||a.municipality||a.village||a.hamlet||a.county||j.name||"",
      state:a.state||a.province||"",
      province:a.province||"",
      region:a.region||"",
      stateDistrict:a.state_district||"",
      stateCode:iso2.indexOf("-")>0?iso2.split("-")[1]:"",
      county:a.county||"",
      road:a.road||"",
      suburb:a.suburb||"",
      neighbourhood:a.neighbourhood||"",quarter:a.quarter||"",
      hamlet:a.hamlet||"",village:a.village||"",borough:a.borough||"",
      cityDistrict:a.city_district||"",district:a.district||"",
      subdistrict:a.subdistrict||"",town:a.town||"",municipality:a.municipality||"",
      names:names
    };
    return geoUsable(geo)?geo:null;
  }).catch(function(){ if(timer)clearTimeout(timer); return null; });
}
/* BigDataCloud 備援映射：只用 keyed server-side endpoint（見
   reverseGeocodeFallback），不用 free client endpoint——該端點
   fair-use 明定只能由裝置以即時 GPS 座標呼叫，server／預存座標
   會被 402 封 IP。BDC 的 city/locality 有時是首都或都會區名，
   不能照單全收：Kiribati 1.835329,-157.335393 回 city/locality
   Tarawa，但 administrative 最深層是 Kiritimati；照 city 顯示
   會把 Kiritimati 寫成 Tarawa。規則：administrative 層級為準，
   adminLevel<=2 的首都／國家層丟掉，locality/city 只有出現在
   保留的 administrative（或 informative 的聚落）裡才採信，
   採信不了就用最深 administrative 段，不捏造城市。 */
function geoFromBigDataCloud(j){
  if(!j || typeof j!=="object") return null;
  var countryCode=String(j.countryCode||"").toUpperCase();
  if(!/^[A-Z]{2}$/.test(countryCode)) return null;
  var country=String(j.countryName||"").trim();
  var principal=String(j.principalSubdivision||"").trim();
  var info=j.localityInfo||{};
  var admin=(Array.isArray(info.administrative)?info.administrative:[])
    .filter(function(x){ return x && x.name; })
    .slice().sort(function(a,b){
      return (Number(a.order)||0)-(Number(b.order)||0); });
  var informative=(Array.isArray(info.informative)?info.informative:[])
    .filter(function(x){ return x && x.name; });
  function sameSeg(a,b){
    return !!a && !!b && placeSegDedupeKey(a)===placeSegDedupeKey(b);
  }
  var keptAdmin=admin.filter(function(x){
    var name=String(x.name).trim();
    var level=Number(x.adminLevel);
    if(!geoSegUsable(name,5,country)) return false;
    if(sameSeg(name,country)) return false;
    /* 首都常以 adminLevel 2 混在 administrative 裡（Tarawa），
       不是座標所在行政區；國家本身也同級，一併丟掉。 */
    if(isFinite(level) && level<=2) return false;
    if(/former|historical/i.test(String(x.description||""))) return false;
    return true;
  });
  function adminEntry(name){
    var hit=null;
    keptAdmin.forEach(function(x){ if(sameSeg(x.name,name)) hit=x; });
    return hit;
  }
  function informativeSettlement(name){
    return informative.some(function(x){
      return sameSeg(x.name,name) &&
        /settlement|town|city|village|capital/i
          .test(String(x.description||""));
    });
  }
  var locality=String(j.locality||"").trim();
  var localityEntry=adminEntry(locality);
  var localityValid=!!locality && !sameSeg(locality,country) &&
    !sameSeg(locality,principal) &&
    (!!localityEntry || informativeSettlement(locality));
  var city=String(j.city||"").trim();
  var cityEntry=adminEntry(city);
  /* city 採信條件：出現在保留 administrative 裡，或城市國家
     本身（Singapore）。Melbourne／Oceanside-Escondido 這種
     都會區名不在 administrative 裡，不拿來當城市段。 */
  var cityValid=!!city && (!!cityEntry || sameSeg(city,country));
  /* locality 已採信時，比它更深的 administrative 段（Tuas View
     Extension 之於 Tuas、Ariake 之於 Koto-ku）不進顯示層級，
     免得小地名被更細的規劃區名搶走；locality 不採信時保留
     最深段（Kiritimati）。 */
  var hierarchyAdmin=keptAdmin.filter(function(x){
    if(localityValid && localityEntry &&
       (Number(x.order)||0)>(Number(localityEntry.order)||0) &&
       !sameSeg(x.name,locality)) return false;
    return true;
  });
  function rankForAdmin(x){
    var level=Number(x.adminLevel);
    if(sameSeg(x.name,principal)) return 6;
    if(/\bcounty\b/i.test(String(x.name))) return 4;
    if(!isFinite(level)) return 5;
    if(level>=8) return 1;
    if(level===7) return 2;
    if(level===6) return 3;
    if(level===5) return 4;
    if(level===4) return 6;
    return 5; /* level 3 大區（Kanto region 等） */
  }
  var parts=[];
  function addPart(name,rank,kind){
    var s=String(name||"").trim();
    if(!geoSegUsable(s,rank,country)) return;
    for(var i=0;i<parts.length;i++){
      if(placeSegDedupeKey(parts[i].name)===placeSegDedupeKey(s)){
        if(rank<parts[i].rank){ parts[i].rank=rank; parts[i].kind=kind; }
        return;
      }
    }
    parts.push({name:s,rank:rank,kind:kind});
  }
  if(localityValid) addPart(locality,cityValid&&!sameSeg(locality,city)?1:2,
    "locality");
  hierarchyAdmin.slice().reverse().forEach(function(x){
    var rank=rankForAdmin(x);
    addPart(x.name,rank,rank<=2?"locality":rank===3?"city":
      rank===4?"county":rank===5?"region":"state");
  });
  if(cityValid) addPart(city,3,"city");
  if(principal) addPart(principal,6,"state");
  parts.sort(function(a,b){ return a.rank-b.rank; });
  if(!parts.length && principal) addPart(principal,6,"state");
  var deepest=hierarchyAdmin.length
    ? String(hierarchyAdmin[hierarchyAdmin.length-1].name).trim() : "";
  var geoCity=cityValid?city:(localityValid?locality:deepest||principal);
  var names=[], seenNames={};
  function addName(name,kind,weight){
    var s=String(name||"").trim();
    if(!s) return;
    var key=placeSegNorm(s)+"|"+kind;
    if(seenNames[key]) return;
    seenNames[key]=true;
    names.push({name:s,kind:kind,weight:weight});
  }
  parts.forEach(function(p){
    addName(p.name,p.rank<=2?"sub":p.rank===3?"city":
      p.rank===4?"county":"state",
      p.rank<=2?30000:p.rank===3?20000:p.rank===4?8000:5000);
  });
  var principalCode=String(j.principalSubdivisionCode||"");
  var countyEntry=null;
  hierarchyAdmin.forEach(function(x){
    if(/\bcounty\b/i.test(String(x.name))) countyEntry=x;
  });
  var geo={
    countryCode:countryCode,
    country:country,
    displayName:parts.map(function(p){return p.name;})
      .concat(country?[country]:[]).join(", "),
    hierarchy:parts,
    city:geoCity,
    state:principal,
    province:"",
    region:"",
    stateDistrict:"",
    stateCode:principalCode.indexOf("-")>0
      ? principalCode.split("-").slice(1).join("-") : "",
    county:countyEntry?String(countyEntry.name).trim():"",
    road:"",suburb:localityValid?locality:"",
    neighbourhood:"",quarter:"",hamlet:"",village:"",
    borough:"",cityDistrict:"",district:"",subdistrict:"",
    town:"",municipality:"",
    names:names,
    source:"bigdatacloud"
  };
  return geoUsable(geo)?geo:null;
}
/* BDC keyed server-side 備援：沒 key 就回 null（不打 free client
   endpoint，理由見上）。key 由呼叫端從環境變數注入，不進公開
   解析器 bundle；公開版靠 Nominatim 節流＋退避重試。 */
function reverseGeocodeFallback(coord,timeoutMs,apiKey){
  if(!apiKey) return Promise.resolve(null);
  var url="https://api-bdc.net/data/reverse-geocode?latitude="+
    encodeURIComponent(coord.lat)+"&longitude="+
    encodeURIComponent(coord.lon)+"&localityLanguage=en";
  var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
  var abortMs=timeoutMs?Math.min(12000,Math.max(1000,timeoutMs+500)):4500;
  var timer=ctrl?setTimeout(function(){ctrl.abort();},abortMs):null;
  var opts={headers:{"x-bdc-key":apiKey}};
  if(ctrl) opts.signal=ctrl.signal;
  return fetch(url,opts).then(function(r){
    if(timer)clearTimeout(timer);
    if(!r.ok) throw new Error("geo fallback "+r.status);
    return r.json();
  }).then(function(j){
    return geoFromBigDataCloud(j);
  }).catch(function(){ if(timer)clearTimeout(timer); return null; });
}
/* ---------- 座標驗證：反查段比對＋原文地點範圍包含 ----------
   同國別地座標不可硬配（Borriglione, Nice 原文配到 Gers 座標）：
   每隻怪自己區塊帶座標的結構配對也要驗證，不能只看國家。
   配對只看地理證據、不看距離（幾公里門檻會跨城亂配）：
   座標反查地名段跟原文對上（街道／小地名／城市／郡／州任一段），
   或座標落在原文地點正查範圍框內（大城市／州／島的地理包含）。
   段對不上又在框外 → assignCoords 不配、怪標「座標未提供」、
   座標列 mismatched。反查或正查失敗／逾時 → 沒有證據，照舊配
   （離線不誤殺）。暴力攻無原文地名不驗證，座標反查補地名照舊。 */
var forwardGeoCache={};
var reverseGeoCache={};
function geoCacheSet(cache,key,value){
  cache[key]=value;
  var keys=Object.keys(cache);
  if(keys.length>500) delete cache[keys[0]];
}
function forwardGeocode(query,countryCode){
  /* Nominatim search：原文小地名＋城市＋州／地區，限原文國家
     （含海外領地同組國家碼，如 🇫🇷 Réunion 查 RE）。
     同名城市取地名段跟原文對上最多者，不用座標距離挑
     （用距離挑會把遠地同名地點挑來救亂配）。 */
  var codes="";
  if(countryCode){
    var group=COUNTRY_EQUIV_GROUPS[COUNTRY_EQUIV[countryCode]];
    codes=(group||[countryCode]).join(",").toLowerCase();
  }
  var cacheKey=query+"|"+codes;
  if(forwardGeoCache[cacheKey])
    return Promise.resolve(forwardGeoCache[cacheKey]);
  var url="https://nominatim.openstreetmap.org/search?q="+
          encodeURIComponent(query)+
          "&format=json&limit=5&addressdetails=1&accept-language=en"+
          (codes?"&countrycodes="+codes:"");
  var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
  var timer=ctrl?setTimeout(function(){ctrl.abort();},4500):null;
  return fetch(url,ctrl?{signal:ctrl.signal}:undefined).then(function(r){
    if(timer)clearTimeout(timer);
    if(!r.ok) throw new Error("geo "+r.status);
    return r.json();
  }).then(function(list){
    if(!list || !list.length) return null;
    var querySegs=query.split(",").map(function(x){return x.trim();}).filter(Boolean);
    var best=null, bestKey=null;
    /* 候選偏好（2026-12-30 Oldham 例）：同名地點 Nominatim 常把
       Metropolitan Borough／郡／州等大行政區排在 town／city 前面，
       地名段同分時取第一個會選到大框，父段救回的鎮級小框上限
       （≤0.12°×0.18°）就把座標拒掉。同分依序偏好：名稱與原文段
       完全相同（Oldham≠Metropolitan Borough of Oldham）→
       city/town 優先於 village/suburb、borough/district、county、
       state 等上層行政區 → 鎮級小框優先於大框 → 維持 Nominatim
       原順序（同級不靠框面積亂挑，避免節點合成小框贏過真邊界）。
       statistical（美國 Census CDP 等統計區）是真邊界、與
       city/town 同級（2026-12-31 Piney Green 例：Nominatim 第一
       候選 statistical 框 lat 34.7127–34.7899 包住座標
       34.78428,-77.35824，第二候選 town 只是節點合成小框
       lat 上限 34.7560；statistical 未列層級時 tier=5 輸給
       town，座標明明在 Piney Green 內卻被小框拒配）。同級同分
       維持 Nominatim 原順序，statistical 不壓過排前面的 city。
       只改同分候選順序，不放寬配對：段分數低的候選永遠不贏，
       郡／州大框仍是唯一候選時照舊回傳、救回條件照舊拒。 */
    var typeTier={city:0,town:0,statistical:0,village:1,suburb:1,
      neighbourhood:1,
      quarter:1,hamlet:1,municipality:1,borough:2,district:2,
      city_district:2,subdistrict:2,county:3,state:4,province:4,
      region:4,state_district:4};
    list.forEach(function(item){
      var a=item.address||{};
      var cc=(a.country_code||"").toUpperCase()||null;
      if(countryCode && cc && !countryCompatible(cc,countryCode)) return;
      if(item.addresstype==="country") return;
      var names=[a.road,a.suburb,a.neighbourhood,a.quarter,a.borough,
        a.hamlet,a.village,a.city_district,a.district,a.subdistrict,
        a.city,a.town,a.municipality,a.county,a.state,a.province,
        a.region,a.state_district,item.name].filter(Boolean);
      var score=0;
      querySegs.forEach(function(seg){
        if(names.some(function(n){return placeSegMatch(seg,n);})) score++;
      });
      var exactName=item.name && querySegs.some(function(seg){
        return placeSegNorm(seg)===placeSegNorm(item.name); }) ? 1 : 0;
      var atype=String(item.addresstype||item.type||"").split(";")[0];
      var tier=typeTier[atype]!=null ? typeTier[atype] : 5;
      var bb=(item.boundingbox||[]).map(Number);
      var smallBox=(bb.length===4
        && bb.every(function(n){return isFinite(n);})
        && Math.abs(bb[1]-bb[0])<=0.12
        && Math.abs(bb[3]-bb[2])<=0.18) ? 1 : 0;
      var key=[score,exactName,-tier,smallBox];
      var better=!bestKey;
      if(bestKey){
        for(var ki=0;ki<key.length;ki++){
          if(key[ki]!==bestKey[ki]){ better=key[ki]>bestKey[ki]; break; }
        }
      }
      if(better){ bestKey=key; best=item; }
    });
    if(!best) return null;
    var bb=(best.boundingbox||[]).map(Number);
    var point={
      lat:parseFloat(best.lat), lon:parseFloat(best.lon),
      bbox:(bb.length===4 && bb.every(function(n){return isFinite(n);}))
        ? [bb[0],bb[1],bb[2],bb[3]] : null,
      displayName:best.display_name||"",
      addresstype:best.addresstype||"",
      countryCode:((best.address||{}).country_code||"").toUpperCase()||null
    };
    if(!isFinite(point.lat) || !isFinite(point.lon)) return null;
    geoCacheSet(forwardGeoCache,cacheKey,point);
    return point;
  }).catch(function(){ if(timer)clearTimeout(timer); return null; });
}
function geoWithTimeout(promise,ms){
  if(ms<=0) return Promise.resolve(null);
  var timer=null;
  return Promise.race([
    Promise.resolve(promise).catch(function(){return null;}),
    new Promise(function(resolve){
      timer=setTimeout(function(){resolve(null);},ms);
    })
  ]).then(function(v){ if(timer) clearTimeout(timer); return v; });
}
function runGeoTasks(tasks,concurrency){
  var next=0;
  function worker(){
    if(next>=tasks.length) return Promise.resolve();
    var task=tasks[next++];
    return Promise.resolve().then(task).catch(function(){})
      .then(worker);
  }
  var workers=[];
  for(var i=0;i<Math.min(concurrency,tasks.length);i++) workers.push(worker());
  return Promise.all(workers);
}
/* 配對前驗證準備：平行反查座標（已有 geo／快取命中不重查），
   反查段跟原文一段都對不上時再正查原文地點存 sp.placePoint，
   assignCoords 依範圍框包含決定配不配。總預算與單筆逾時可調，
   預算到／查不到就停，沒證據照舊配，不擋回覆。
   結構配對（每隻自己區塊一組座標）只驗自己那組，
   座標集中在最後才全比對；多隻平行查＋同地名正查去重。 */
function prepareCoordVerification(spawns,coords,opts){
  opts=opts||{};
  var baseBudgetMs=opts.budgetMs!=null?opts.budgetMs:20000;
  var maxBudgetMs=opts.maxBudgetMs!=null?opts.maxBudgetMs:45000;
  var perRequestMs=opts.perRequestMs!=null?opts.perRequestMs:3000;
  var concurrency=Math.max(1,opts.concurrency||4);
  /* 1) 反查座標（去重＋記憶體快取；呼叫端已查好的 geo 不重查） */
  var uniq=[], seen={};
  coords.forEach(function(co){
    var key=formatCoord(co);
    if(!seen[key]){ seen[key]=co; uniq.push(co); }
  });
  /* 呼叫端可注入反查／正查 fetcher（LINE webhook 用 Redis 快取版），
     fetcher(co|query, countryCode, timeoutMs) 回傳 geo/point 或 null */
  var reverseFetcher=opts.reverseGeocode||
    function(co,timeoutMs){ return reverseGeocode(co,timeoutMs); };
  /* 備援反查（keyed BigDataCloud，呼叫端注入快取版或 key）：
     Nominatim 429／快速失敗時，無地名怪的國旗地名改靠它補。
     沒注入／沒 key 時回 null，改走節流退避重試 Nominatim。 */
  var fallbackFetcher=opts.reverseGeocodeFallback||
    function(co,timeoutMs){
      return reverseGeocodeFallback(co,timeoutMs,
        opts.bigDataCloudApiKey);
    };
  /* Nominatim 公開服務上限 1 request/秒（全 app 合計）。
     2027-01-02 09:21 實測：32 筆無地名以 4 路平行打，前 20 筆
     成功、後 12 筆在 6.73 秒內快速失敗（44 次 reverse＝32 首查
     ＋12 重試），是被限流不是預算不夠。使用者要快也要準：
     快取先行、首查照舊平行快速不節流（多數座標一開始就成功），
     只有首查失敗的無地名座標進恢復輪次，Nominatim 重試才節流
     （啟動間隔至少 reversePacingMs，預設 1100ms）；實測例只需
     節流後段 12 筆，不必整批 32 筆排 34 秒。純有地名批次
     不節流、不重試，原文國旗地名與嚴格配對行為不變。 */
  var reversePacingMs=opts.reversePacingMs!=null
    ? Math.max(0,opts.reversePacingMs) : 1100;
  /* 無原文地名（相片合成怪訊／暴力攻／只寫國家或中文地名）：國旗＋
     地名全靠反查補，反查失敗就只剩 𝑼𝑻𝑪 一行（新加坡相片例）。
     舊版在同一 worker 內立刻重試，28 筆暴力攻時前段失敗／慢查
     占住 4 路、20 秒固定預算耗完，後段座標連第一次反查都沒打到，
     國旗地名整段消失（2027-01-02 Treecko 28 筆、後 8 筆例）。
     改成兩階段：所有座標先完成第一次反查，失敗的無地名座標才
     集中重試一次；總預算依待查無地名座標波次放大
     （ceil(n/平行數)*6 秒＋3 秒），上限 45 秒，仍在 LINE reply
     token 約 60 秒內。有原文地名的怪照舊 3 秒不重試，純有地名
     批次不放大預算；嚴格地理配對規則完全不變。 */
  /* essential＝要進恢復輪次的無地名怪（相片等）：國旗全靠反查，
     失敗要備援／節流重試。暴力攻X 是 fastOnly：照舊快查補
     國旗地名（查到有、查不到只剩 UTC／Local time），但不進
     恢復輪次、不等補查（2027-01-02 使用者定案：原來部分有
     國旗後面沒有就好，要快狠準、整批反查等待壓在約 5 秒）。 */
  var spawnEssential=spawns.map(function(sp){
    return !sp.polygonX && !spawnPlaceInfo(sp).hasLatinPlace;
  });
  var spawnFastOnly=spawns.map(function(sp){
    return !!sp.polygonX && !spawnPlaceInfo(sp).hasLatinPlace;
  });
  var anyEssential=spawnEssential.some(function(x){ return x; });
  var anyFastOnly=spawnFastOnly.some(function(x){ return x; });
  var structuralCoords=coords.length===spawns.length
    && coords.every(function(co,i){ return co.block===i; });
  var essentialByKey={}, fastOnlyByKey={};
  coords.forEach(function(co){
    var key=formatCoord(co);
    /* 結構配對可精確對到怪；非結構混合批次座標歸屬未定：
       有 essential（相片等）時整批當 essential 首查／重試，
       不漏國旗；只有暴力攻＋有地名混合時整批照有地名嚴格
       驗證（不縮短逾時、不跳過段比對），暴力攻座標查到一樣
       補國旗；純暴力攻非結構才整批 fastOnly。 */
    var essential=structuralCoords
      ? !!spawnEssential[co.block]
      : anyEssential;
    var fastOnly=structuralCoords
      ? !!spawnFastOnly[co.block]
      : (!anyEssential && anyFastOnly
         && spawns.every(function(sp){ return sp.polygonX; }));
    if(essential) fastOnly=false;
    essentialByKey[key]=!!(essentialByKey[key] || essential);
    fastOnlyByKey[key]=!!(fastOnlyByKey[key] || fastOnly);
  });
  var lookupCoords=uniq.filter(function(co){
    if(geoUsable(co.geo)) return false;
    var key=formatCoord(co);
    if(geoUsable(reverseGeoCache[key])){
      co.geo=reverseGeoCache[key];
      return false;
    }
    if(reverseGeoCache[key]) delete reverseGeoCache[key];
    return true;
  });
  var essentialLookupCount=lookupCoords.filter(function(co){
    return essentialByKey[formatCoord(co)];
  }).length;
  var essentialWaves=essentialLookupCount
    ? Math.ceil(essentialLookupCount/concurrency) : 0;
  var scaledBudgetMs=essentialLookupCount
    ? essentialWaves*6000+3000 : baseBudgetMs;
  var budgetMs=Math.max(baseBudgetMs,
    Math.min(scaledBudgetMs,maxBudgetMs));
  var startedAt=Date.now();
  var deadline=startedAt+budgetMs;
  function remain(){ return deadline-Date.now(); }
  /* 首查階段尾端預留 3 秒給集中重試（首查提早結束時重試可用
     全部剩餘預算）；單筆無地名仍可首查 8 秒、隔 1 秒再重試。
     28 筆／4 路總預算放大到上限 45 秒、首查階段 42 秒。 */
  var retryReserveMs=essentialLookupCount ? 3000 : 0;
  var firstPhaseMs=essentialLookupCount
    ? Math.max(1000,budgetMs-retryReserveMs) : budgetMs;
  var firstDeadline=startedAt+firstPhaseMs;
  /* 暴力攻X 快查總等待上限（預設 7 秒）：只約束 fastOnly 首查，
     不縮短有地名嚴格驗證／essential 恢復的預算，混合批次
     暴力攻失敗不會拖住其他怪的恢復輪次。 */
  var polygonXBudgetMs=opts.polygonXBudgetMs!=null
    ? Math.max(250,opts.polygonXBudgetMs) : 7000;
  var fastDeadline=startedAt+polygonXBudgetMs;
  var fastConcurrency=Math.max(1,
    opts.polygonXConcurrency||4);
  var geoRetryDelayMs=opts.geoRetryDelayMs!=null?opts.geoRetryDelayMs:1000;
  var forwardFetcher=opts.forwardGeocode||function(q,cc){ return forwardGeocode(q,cc); };
  /* Nominatim 啟動節流佇列：只有恢復輪次的 Nominatim 重試共用
     這條啟動時間軸，間隔 >= reversePacingMs；首查不進佇列。
     等待節流的時間不吃單筆逾時（逾時從真正啟動起算），但受
     phaseDeadline／總預算約束，排不進預算的嘗試直接放棄。 */
  var nextReverseStartAt=0;
  function reverseAttempt(co,timeoutCapMs,phaseDeadline,paced){
    var startAt=Date.now();
    if(paced && reversePacingMs>0){
      startAt=Math.max(startAt,nextReverseStartAt);
      nextReverseStartAt=startAt+reversePacingMs;
    }
    var waitMs=Math.max(0,startAt-Date.now());
    function attempt(){
      var timeoutMs=Math.min(timeoutCapMs,
        phaseDeadline-Date.now(),remain());
      if(timeoutMs<=0) return Promise.resolve(null);
      return geoWithTimeout(reverseFetcher(co,timeoutMs),timeoutMs);
    }
    if(waitMs<=0) return attempt();
    if(Date.now()+waitMs>=Math.min(phaseDeadline,deadline))
      return Promise.resolve(null);
    return new Promise(function(resolve){
      setTimeout(resolve,waitMs);
    }).then(attempt);
  }
  function fallbackAttempt(co,timeoutCapMs,phaseDeadline){
    var timeoutMs=Math.min(timeoutCapMs,
      phaseDeadline-Date.now(),remain());
    if(timeoutMs<=0) return Promise.resolve(null);
    return geoWithTimeout(fallbackFetcher(co,timeoutMs),timeoutMs);
  }
  /* 無地名座標首查優先（國旗全靠它），同組維持原文順序；
     有地名座標的反查只是配對驗證，排在後面不影響其顯示地名。 */
  var orderedLookupCoords=lookupCoords.map(function(co,i){
    var key=formatCoord(co);
    return {co:co,i:i,essential:!!essentialByKey[key],
            fastOnly:!essentialByKey[key] && !!fastOnlyByKey[key]};
  }).sort(function(a,b){
    var pa=a.essential?0:a.fastOnly?1:2;
    var pb=b.essential?0:b.fastOnly?1:2;
    if(pa!==pb) return pa-pb;
    return a.i-b.i;
  });
  orderedLookupCoords.forEach(function(item,pos){ item.pos=pos; });
  var fastItems=orderedLookupCoords.filter(function(x){ return x.fastOnly; });
  fastItems.forEach(function(item,pos){ item.fastPos=pos; });
  /* 無地名首查逾時動態計算：平常上限 8 秒，但要替後面每一波
     至少保留 1 秒啟動／嘗試時間。供應商整體慢到每筆約 6 秒時，
     28 筆仍可在 42 秒首查階段逐波完成；慢到每筆 8 秒時，前段
     成功結果保留、後段至少打得到第一次，不會因固定短逾時全滅。 */
  function essentialFirstTimeoutMs(item){
    var wavesAfter=Math.max(0,
      Math.ceil((orderedLookupCoords.length-item.pos)/concurrency)-1);
    var reserveMs=wavesAfter*1000;
    return Math.min(8000,Math.max(1000,
      firstDeadline-Date.now()-reserveMs));
  }
  /* 暴力攻X 單筆逾時動態分配：8 路平行、總等待 5 秒。
     33 筆＝5 波，首波每筆約 1 秒（供應商成功多在 1 秒內），
     後波用剩餘時間放大；供應商快速失敗（限流）時整批約
     3-5 秒出結果，前段成功有國旗、後段失敗直接無國旗，
     不進恢復輪次。逾時壓太短會誤殺慢成功，這是速度／
     國旗成功率的平衡點。 */
  function fastFirstTimeoutMs(item){
    var wavesAfter=Math.max(0,
      Math.ceil((fastItems.length-item.fastPos)/fastConcurrency)-1);
    return Math.min(3000,Math.max(250,
      Math.floor((fastDeadline-Date.now())/(wavesAfter+1))));
  }
  var failedEssential=[];
  function firstTask(item){
    return function(){
      var co=item.co, key=formatCoord(co);
      return reverseAttempt(co,
        item.essential?essentialFirstTimeoutMs(item)
          : item.fastOnly?fastFirstTimeoutMs(item):perRequestMs,
        item.fastOnly?fastDeadline:firstDeadline,false).then(function(geo){
        co.geo=geoUsable(geo)?geo:null;
        if(co.geo) geoCacheSet(reverseGeoCache,key,co.geo);
        else if(item.essential) failedEssential.push(co);
        /* fastOnly 失敗不收集：不備援、不節流重試、不等 */
      });
    };
  }
  var mainFirstTasks=orderedLookupCoords
    .filter(function(x){ return !x.fastOnly; }).map(firstTask);
  var fastFirstTasks=fastItems.map(firstTask);
  return Promise.all([
    runGeoTasks(mainFirstTasks,concurrency),
    runGeoTasks(fastFirstTasks,fastConcurrency)
  ]).then(function(){
    if(!failedEssential.length) return null;
    /* 全部首查完成才進恢復輪次：備援供應商 → 節流退避重試
       Nominatim → 再備援／Nominatim 交替，最多 3 輪、總預算內。
       限流快速失敗時備援先補（不吃 Nominatim 配額）；沒備援
       key 時靠節流＋退避讓 Nominatim 恢復。失敗／空 geo 一律
       不進任何快取；全失敗就保持無國旗地名，不捏造。 */
    var pending=failedEssential.slice();
    function recoveryRound(round){
      if(!pending.length || remain()<=250 || round>=3)
        return Promise.resolve();
      var useFallback=(round%2===0);
      var backoffMs=round===0?0:
        geoRetryDelayMs*Math.pow(2,round-1);
      var waitMs=Math.min(backoffMs,Math.max(0,remain()-250));
      var wait=waitMs>0
        ? new Promise(function(resolve){ setTimeout(resolve,waitMs); })
        : Promise.resolve();
      return wait.then(function(){
        var waves=Math.ceil(pending.length/concurrency);
        var attemptMs=Math.min(8000,Math.max(250,
          Math.floor(Math.max(0,remain())/waves)));
        var stillFailed=[];
        var tasks=pending.map(function(co){
          return function(){
            var key=formatCoord(co);
            var attempt=useFallback
              ? fallbackAttempt(co,attemptMs,deadline)
              : reverseAttempt(co,attemptMs,deadline,true);
            return attempt.then(function(geo){
              if(geoUsable(geo)){
                co.geo=geo;
                geoCacheSet(reverseGeoCache,key,co.geo);
              }else stillFailed.push(co);
            });
          };
        });
        return runGeoTasks(tasks,concurrency).then(function(){
          pending=stillFailed;
          return recoveryRound(round+1);
        });
      });
    }
    return recoveryRound(0);
  }).then(function(){
    coords.forEach(function(co){
      var key=formatCoord(co);
      if(!co.geo && seen[key].geo) co.geo=seen[key].geo;
    });
    /* 2) 反查段對不上才正查原文地點 */
    var structural=coords.length===spawns.length
      && coords.every(function(co,i){ return co.block===i; });
    var forwardByQuery={};
    var forwardTasks=[];
    spawns.forEach(function(sp,si){
      if(sp.placePoint) return;
      var info=spawnPlaceInfo(sp);
      if(!info.hasLatinPlace || !info.textSegs.length) return;
      /* 只寫州名（Texas）不查中心點：州段反查對上就配，
         查不到也照舊配，不可用州範圍誤殺州內座標 */
      if(info.textSegs.length===1 && usStateOf(info.textSegs[0])) return;
      var candidates=structural?[coords[si]]:coords;
      /* 國家矛盾也要正查：國界邊座標反查跳鄰國（Herzogenrath→
         Kerkrade, NL）時，靠原文地點範圍框包含救回；正查不到／
         框外 assignCoords 照舊拒配，不會因此亂配。 */
      /* Pokedex100 只貼一隻＋一組座標：段對上但國家／州矛盾
         （邊境跨界）也要正查，assignCoords 用 10 公里救回判斷；
         兩隻以上不查這條、照嚴格。 */
      var pokedexSingle=spawns.length===1 && coords.length===1
        && sp.pokedex100;
      var needForward=candidates.some(function(co){
        if(!co || !co.geo || !geoEffectiveNames(co.geo).length) return false;
        if(!geoMatchInfo(sp,co.geo,info).anyMatch) return true;
        if(!pokedexSingle) return false;
        var geo=co.geo;
        if(geo.countryCode && sp.countryCode
           && !countryCompatible(geo.countryCode,sp.countryCode))
          return true;
        return !!(info.textState && geo.state && geo.countryCode
          && info.textState.name!==segKey(geo.state)
          && info.textState.abbr!==geo.stateCode);
      });
      /* 已有座標段對上（集中配對）就不用正查；Pokedex100 單隻
         邊境救回需要正查中心／範圍框，不可被段對上跳過 */
      var hasMatch=!structural && !pokedexSingle && coords.some(function(co){
        return co.geo && geoMatchInfo(sp,co.geo,info).anyMatch;
      });
      if(!needForward || hasMatch) return;
      var query=info.textSegs.join(", ");
      var qkey=query+"|"+(sp.countryCode||"");
      forwardTasks.push(function(){
        /* 同地名多隻共用同一次正查，任務開始才打（平行數受控） */
        if(!forwardByQuery[qkey]){
          var timeoutMs=Math.min(perRequestMs,remain());
          forwardByQuery[qkey]=geoWithTimeout(
            forwardFetcher(query,sp.countryCode,timeoutMs),
            timeoutMs);
        }
        return forwardByQuery[qkey].then(function(point){
          if(point) sp.placePoint=point;
        });
      });
    });
    return runGeoTasks(forwardTasks,concurrency).then(function(){
      /* 小地名本身正查（Matsubushi, Chiba）：組合正查查不到、或
         候選只確認父段 Chiba 沒確認小地名 Matsubushi 時，再查
         第一段小地名本身，assignCoords 以 localityPlaceEdgeRescue
         嚴格條件判斷；組合正查已確認小地名就不多查。 */
      var localityTasks=[];
      spawns.forEach(function(sp,si){
        if(sp.localityPlacePoint) return;
        var info=spawnPlaceInfo(sp);
        if(info.textSegs.length<2) return;
        var p=sp.placePoint;
        var dispSegs=p?String(p.displayName||"").split(",")
          .map(function(x){return x.trim();}).filter(Boolean):[];
        if(dispSegs.some(function(d){
             return placeSegMatch(info.textSegs[0],d); })) return;
        var candidates=structural?[coords[si]]:coords;
        var needLocality=candidates.some(function(co){
          if(!co || !co.geo || !geoEffectiveNames(co.geo).length)
            return false;
          if(co.geo.countryCode && sp.countryCode
             && !countryCompatible(co.geo.countryCode,sp.countryCode))
            return false;
          return !geoMatchInfo(sp,co.geo,info).anyMatch;
        });
        if(!needLocality) return;
        var query=info.textSegs[0];
        var qkey=query+"|"+(sp.countryCode||"");
        localityTasks.push(function(){
          if(!forwardByQuery[qkey]){
            var timeoutMs=Math.min(perRequestMs,remain());
            forwardByQuery[qkey]=geoWithTimeout(
              forwardFetcher(query,sp.countryCode,timeoutMs),
              timeoutMs);
          }
          return forwardByQuery[qkey].then(function(point){
            if(point) sp.localityPlacePoint=point;
          });
        });
      });
      return runGeoTasks(localityTasks,concurrency);
    }).then(function(){
      /* 父段正查（Lees, Oldham）：組合正查小框外、段全對不上、
         但座標就在組合框附近（擴 0.1°×0.15° 內才多打這一查，
         遠地座標如 Ekans Gers 不多查）時，再查最後一段父地名
         單獨的範圍框，assignCoords 以 parentPlaceBboxRescue
         嚴格條件判斷；同父地名多隻共用一次正查（快取同前）。 */
      var parentTasks=[];
      spawns.forEach(function(sp,si){
        if(sp.parentPlacePoint) return;
        var info=spawnPlaceInfo(sp);
        if(info.textSegs.length<2) return;
        var p=sp.placePoint;
        if(!p || !p.bbox || p.bbox.length!==4) return;
        var candidates=structural?[coords[si]]:coords;
        var needParent=candidates.some(function(co){
          if(!co || !co.geo || !geoEffectiveNames(co.geo).length)
            return false;
          if(co.geo.countryCode && sp.countryCode
             && !countryCompatible(co.geo.countryCode,sp.countryCode))
            return false;
          if(geoMatchInfo(sp,co.geo,info).anyMatch) return false;
          if(coordInPlaceBbox(sp,co)) return false;
          return co.lat>=p.bbox[0]-0.1 && co.lat<=p.bbox[1]+0.1
              && co.lon>=p.bbox[2]-0.15 && co.lon<=p.bbox[3]+0.15;
        });
        if(!needParent) return;
        var query=info.textSegs[info.textSegs.length-1];
        var qkey=query+"|"+(sp.countryCode||"");
        parentTasks.push(function(){
          if(!forwardByQuery[qkey]){
            var timeoutMs=Math.min(perRequestMs,remain());
            forwardByQuery[qkey]=geoWithTimeout(
              forwardFetcher(query,sp.countryCode,timeoutMs),
              timeoutMs);
          }
          return forwardByQuery[qkey].then(function(point){
            if(point) sp.parentPlacePoint=point;
          });
        });
      });
      return runGeoTasks(parentTasks,concurrency);
    });
  }).then(function(){ return {spawns:spawns,coords:coords}; });
}
/* 驗證＋配對一站式：回傳 mismatched（沒配出去的座標清單） */
function assignCoordsVerified(spawns,coords,opts){
  return prepareCoordVerification(spawns,coords,opts).then(function(){
    return assignCoords(spawns,coords);
  });
}
/* 地名以原報怪為準：原文 Yuanlin, Changhua, Taiwan 就顯示
   Yuanlin, Changhua，縮成小地名＋城市最多兩段，不可用座標反查的
   Baitang Village, Dacun Township 換掉，也不可把反查的一堆地名打出來。
   座標反查只用來多筆配對（assignCoords）、驗證國旗與時區
   （時區與 local time 在 formatSpawn 用座標的 IANA 時區算），
   或原文沒地名時才補地名。 */
function geoPlaceName(geo){
  /* 無原文地名（暴力攻格式）時，座標反查層級才是地名來源，
     之後縮成 Notre-Dame, Versailles（只把 France 換 🇫🇷） */
  var hier=geoHierarchy(geo);
  if(hier.length) return dedupePlaceName(hier.map(function(h){return h.name;}).join(", "));
  return dedupePlaceName(geo.city||"");
}
function reconcileSpawnGeo(s){
  /* 暴力攻X 快查成功照補國旗地名；失敗 coord.geo 為空，
     輸出只剩 UTC／Local time／座標，不捏造。 */
  if(!s.coord || !s.coord.geo) return;
  var geo=s.coord.geo;
  var textCity=placeClean(s.city||"",s.countryCode).city;
  var textSegs=textCity.split(",").map(function(x){return x.trim();}).filter(Boolean);
  var textOnlyState=textSegs.length===1 && !!usStateOf(textSegs[0]);
  if(!textCity || /[\u4e00-\u9fff]/.test(textCity) || textOnlyState){
    /* 沒地名（暴力攻）／只寫國家名／中文地名／只寫州名：
       才用座標反查補地名，顯示時縮成小地名＋城市最多兩段 */
    s.city=shortenPlaceName(geoPlaceName(geo)||textCity,geo);
  }else{
    /* 原文有地名就照原文顯示、縮到小地名＋城市兩段，
       就算反查的小地名／城市跟原文對不上也不換、不補、不加段 */
    s.city=shortenPlaceName(textCity,geo,textCity);
  }
  if(geo.countryCode){
    /* 國界邊反查跳鄰國（Herzogenrath 原文、反查 Kerkrade, NL）
       且地名段一段對不上時，座標是靠原文地點範圍框配上的，
       國旗照原文、不可被鄰國反查改掉。原文國家是州縮寫誤推
       （Perth, WA→AU）時城市段對得上，照舊依座標修正國旗。 */
    var keepSourceCountry=s.countryCode && textCity
      && !/[\u4e00-\u9fff]/.test(textCity) && !textOnlyState
      && !countryCompatible(geo.countryCode,s.countryCode)
      && !geoMatchInfo(s,geo).anyMatch;
    if(!keepSourceCountry){
      s.countryCode=geo.countryCode;
      s.flag=flagEmoji(geo.countryCode);
    }
  }
  s.placeCleaned=true;
}
/* 座標→IANA 時區對照（tz-lookup 6.1.25，CC0，內嵌不外連）：涵蓋群島與各州分區，如加那利群島與西班牙本土、澳洲各州、印尼三個時區皆分開判斷 */
function tzlookup(Y,W){"use strict";var U="XIXHXHXGXGXQXQXPXPXOXOXN##U6U6UW#$U%U%U%U%U%XFXEXEXRXRXVXVXWXWXXXXXYXYXZXZY#Y#Y$Y$Y%Y%XSXSXTXTXUXIXHXHXGXGXQXQVAVA#%#&V'#'U6#(#)U%U%U%U%U%#*U%XEXEVLVLVLVLYGYGYGYG#+W=W=W=W=W=W=Y$X+X+X+X+X+XTXUVPUQ#,T*T*#-VAVA#.#/#0#1#2U6U6UWU%U%U%U%U%#3VLVLXEYH#4#5#6YGYGYG#7X.#8W=W=W=#9X,X,#:#;#<#=#>VPVP#?#@#AT*T*#B#C#D#E#F#GV'#H#I#JUWU%U%U%U%X6X6#K#LYH#M#N#O#PYG#Q#R#SX.#T#UW=W=#V#WX,#X#Y#Z$#$$$%$&T)$'$(T*T*$)$*$+TW$,$-$.$/$0$1$2$3U%U%XJXJXF$4$5$6$7$8$9$:YG$;$<$=$>$?$@$A$BW3$C$D$E$F$G$HW8$IT)T)T)XHXGXGXQV=$J$K$L$M$N$O$P$Q$R$SV2XKXJXJXFY4$T$U$V$W$X$Y$Z%#%$%%VN%&%'%(%)%*%+%,%-%.%/%0W8XTT)XIXHXHXGXGXQXQU>%1%2%3TL%4%5%6%7U-XKXKX0X0XF%8%9%:%;%<%=%>%?%@%A%B%C%DX(%E%F%GWU%H%I%J%KXSXTXTXUXIXHXHXGXGXQXQU>%L%M%NTL%OUPXMX1XLXKXKXJX0X5%P%QS0%R%S%T%U%V%W%X%Y%Z&#WUWUWUWUWU&$&%X%XSXSXTXTXU&&ZDZDXGXGXQXQXP&'&(&)&*&+&,UOXLXLXKXKXJXJ&-&.&/S0&0T&&1&2WQ&3&4&5&6&7&8&9&:&;&<&=X%X%XSX%XTXTXUXIZDZDZDXGXQXQXPUI&>&?&@&A&B&C&DXLXKXKXJX3&E&F&G&H&I&J&K&L&M&N&OWEW<W<&P&Q&R&S&T&UY%X%ZUXSXTZYXUXIXHXHXGXGXQXQXPXPXOXO&V&W&X&Y&Z'#XKXKXJX3'$'%'&'''(')'*'+','-VMXXW<'.XZ'/'0'1'2WDZPZ9'3'4ZH'5XUXIXHZEZEXGXQXQXPXPXOXOZ@'6'7'8'9':';XKXJXJXF'<'='>'?'@'A'B'C'DXXXXZ1W'XZ'E'F'G'H'I'JW5Z9'K'L'MZWZ<Z<XHZEXGXQXQXPXPXOXOZ@'N'O'PUB'Q'R'S'TXJXFXFXESQ'U'V'W'X'YXWZ0XX'ZXYXZXZW4(#($(%W5(&ZS('ZB((()(*(+ZTZE(,(-XQXPXPXOXOXNU=U=(.(/(0(1(2(3XJXFX8XEXESN(4(5(6(7(8Z2XXZ+XYXZZ-Y#(9(:(;(<(=(>(?ZB(@(A(BZLZT(CZV(DXQXPXPXOXOXNXNU=(E(F(G(H(IXJXJXFXFX8XE(J(K(L(M(NZ*(OZ2XYXYXZXZY#Y#XCXC(P(QX;X;ZN(RZ>(SXHXHZVZVZA(TZQXPZ:XOXNXNV,(U(V(WV.V.XJXJXFXFXEXET((X(Y(ZZ*Z*XXXXXYXYXZXZY#Y#XCXC)#)$)%)&XT)'XUZ6XHXHXGXGXQXQXPXPXOXOXNXNV,)()))*V.XKXJXJXFX8XEXEXRSE)+SEXWXWXXXXXYXYXZXZY#Y#XC),)-).)/XDXAZ6Z6Z8XHXHXGXGXQXQXPXPXOXOXNXNV,)0)1T.XKXKXJXJXFX8XEXEXRXRXVXVXWXWXXXXXYZ/XZXZY#Y#Y$Y$Y%)2)3XDXTZ6Z6XIXHXHXGXGXQXQXPXPXOXOXNXN)4)5)6X9XKXKXJXJXFXFXEXEXRXRXVSESEZ/Z/XXZ/XYXZXZY#Y#Y$Y$Y%Y%XSXSXTZ6Z6XIXHXHXGXGXQXQXPXPXOXOXNXNV&)7)8X9XKX7X7X7XFXFXEXEXRXRXVXVXWXWXXXXXYXYXZXZY#Y#Y$Y$Y%Y%XSXSVEZ6XUXIXHXHXGXGXQXQXPXPXOXOXNXNVHVH)9):T9T9XJXJXFXFXEXEXRXRVIVIVIVI);VFVFVC)<VKVBVBVBVDVDVDVDVD)=VGXUXIXHXHXGXGXQXQXPXPXOXOXNXNVHVHT9T9T9T9)>VH)?Y&)@VJVJVJ)AVIVIVI)BVFVF)C)DVK)E)F)G)H)I)J)K)L)MVGVGVGVGVGVGXGXQXQXPXPXOXOXNXNVHVHT9T9T9T9)NVH)OY&)PVJVJVJ)QVIVIVI)RVFVF)S)TVKVKVK)UXCXCXCXCXC)VVGVGVGVGVGVGVGVGVGVGVGVGVGVGVG)W)X)Y)Z*#*$*%*&*'*(*)***+*,*-*.*/*0*1*2*3*4*5*6*7*8*9*:*;*<*=*>*?VGVGXNXNV'*?XLXLUWU%*>TF*?TFTFV'TFV'V'*>V'*?U6*?V8V8*?U%V8*@U%U%U%*@XYW=YGXYXHT*UQT*XQXQ*>*?VAVA*?*@*@TF*ATFTF*ATFTF*AV'TFTFV'*A*B*C*CTRV/XFVLVLYH*CYHYH*C*DXVXV*DYGYGX.YG*D*DW=X.*EW=*E*F*GX,X+X,*GX+X+X+*G*G*HWWWW*HWWWWWWXTXTWW*HVPVPVPUQ*GUQUQUQUQT*UQT**FV>*GV>*GVAV>*HVAVA*HVAVA*HVAVA*H*IVAVATFV'VAV'V'*HV'*IU6U6U6*IU6U6*IU6X6XFXFX4XEXEX4Y@YH*GYH*HYUYUYU*H*HY7Y7*I*IYGYGYGYGYG*IYGYGYG*I*J*J*KX.X.X.X.*K*L*LW=*MW=*MX,*N*OX,X,*OX,X,*OX,*P*P*QW;*R*RWW*SWB*S*TWBWB*T*UWB*VVPVPW8*VVPVP*VVPUQUQT)UQ*UT*UQT**U*VXQV0*VV=*WV=*W*XV=*Y*YV)*ZV)V)V?*ZV?V?*ZV?V?V'*ZV;+#U6+#U6V;V;+#V;V;+#U&+$U&XLXLU&V2Y@Y@XF+#Y@Y@+#Y@XEYHY@+#+#+$+%+&YU+&+'+(+(+)+*++YGYG++YG+++,+-+.+.X.+/X.X.X.+/+0X.+0+1+2+2+3+4+5+5+6+7+8W=W=W=+8+8+9W3W3W3+9+:W%X,X,+:+;X,+;X,X+X+X+X++;X+WBWRXSWB+:XSW8W8W8W8T)V=+9+:+;+;+<+=+>+>V)TTTTV)V?+>+?V?V?TL+?V;V;+?+@+@V;V;V;V;V;V;+@V;+@+A+B+BV2+CV2+C+DYIYI+D+EYI+F+F+G+H+I+I+J+K+L+L+M+N+O+O+P+Q+R+R+S+T+U+U+V+W+X+X+Y+ZVR+Z,#,$,%VN,%VNVN,%,&,'X(,',(,)W2X',),*X',*,+X'X',+,,W&,-,-,.WUWU,.,/,0,1X+,1X+,2WRXSWRX)WW,1,2WW,2,3U>,4,4TTTTTTTT,4TTTL,4,5,6,7,7,8UPUP,8UPUPUP,8U-XLXLXF,8XFY>,8,9,:YB,:,;YBYB,;,<YMYM,<,=YM,>,>,?,@,A,A,BY9Y9,B,CY9,D,D,E,F,G,G,HVS,I,I,J,K,L,L,M,N,O,O,P,QX(X(,QWUWU,Q,RWUWU,R,SWUWUWU,SWU,T,TX+,UY%X+X%X%X%,TX)XSXSU>,T,U,V,VTT,W,X,XTL,YTLTL,YTL,ZXF,ZXFS:,Z-#S:-$-$-%-&-'YMY*T&T&Y*-&-'S9-'-(S9-)-)-*-+-,-,X#--X#---.X#X#-.-/-0-1-1-2-3-4-4-5-6-7WUWTWUWT-6X%X%X%ZJZDXIZDV:-5XPUF-5-6UF-7-7-8-9-:TLTL-:UHTL-:UH-;-;UO-<UOXFX2XFSA-;-<-=SZS0S0-=->->T&-?-@-@S9-AS9S9-AS9-B-B-CWQ-DX#-D-E-F-FW9-GW9-G-H-IW<W<-IW<W<-I-JW<-K-K-L-M-N-NWU-O-PWUWU-PWUWUWU-P-QWUX%-QX%UI-QUIXO-Q-RUIUIUIUHUI-R-RU.-SV7-S-T-U-V-VV--W-XV<T+-X-YXF-YX3-Z-ZSZ.#SZ.#S2.$S2.$.%S2SY.%SYSYSYSX.%SXSX.%SH.&SH.&SHSH.'.'WQ.(.)WQWQ.)VM.)WE.*WEW<.*W<XZ.*X-X-X-.*.+.,.-.-WU..././WXWU.0.0Y$WDY$XN.0XNXN.0UAXNTNTDTDUV.0TD.0.1TITI.1TI.2T?XLU,XLXF.1XFS5.1.2.3.4.4.5.6.7.7.8.9SK.9.:SK.;.;SX.<.=SHSH.=.>SH.>.?S/.?.@S/.A.A.BSUSUW<W<W<.BW<.BW<.C.C.D.E.F.FW0W0W0W0WD.FWDZCXSZ9Z9XSXSZ9ZRZHZH.DZHTNXNZ@XN.CTD.DTDTD.DTD.ETI.E.F.G.G.H.I.J.JXKT@T@SB.JXFXFS-.JXEXE.JSKXET%.JS@.K.L.L.M.NSJ.N.O.P.QSF.Q.R.SS/.SSWSU.SSUSUXWW<.SXZW4.S.TW4.UW4W4W4.U.U.V.WWCWD.WWC.XY%ZP.X.YZ9ZRXSZRZRZFXTXTZHZHXTZWZ@U=XNU=.U.V.WU=.W.X.Y.Z.ZV+/#V+T@/#T@/$U#U#U#/$XJURU#URSL/#SL/$/$/%/&/'/'/(SO/)/)/*S>S>/*/+/,XWXYZ1Z+Z+W4/+W4/,/,WC/-WCWCW5WC/-W5/-W5/.ZSZ7ZS/.ZKZWXTXTZWZWZ?Z?Z?Z=ZZ/,/,ZT/-ZTZEXGZVZVZIZIZVZV/+/,U=/-/-/.U</////0TPTP/0/1/2/3/3/4T=/5/5XJT=XJSN/5SNSNSO/5/6/7/7S>/8/9S>Z.SR/9Z0Z0/9Z*/9W4Y#Y#/9WCY$Y$WC/9XCXC/9/:/;X>/;/<X>X;/<ZSX;XSZS/<ZSZSZBXT/<ZBXUZ?XUZ>Z>ZX/;ZXZVZV/;ZVZVZVZV/;U=/;U=/<U<U</</=/=/>/?/@/@V./AV.V./AV.V.XR/AXRT(/ASNT(/B/B/CSC/D/D/E/FSRSRZ*XWZ*XXZ2Z4Z2/DX>/EX>X>X;/EX;Z;Z;ZN/EZXZXZ6XIZAZQXQXQXMV,V,/C/C/D/ET0/E/F/G/HT(/H/I/J/J/KSE/L/LSR/MXV/MX>/NX:X>X;X:/NX;X;/N/OX;XS/OXSZNZNZMXTV,/NV,/O/O/P/Q/R/R/S/T/USE/USESEXC/UXCXC/UX:Y%X:X:/UX:/VXDXD/V/W/W/X/YT/T5/Y/ZT5Y%/ZY%Y%/Z0#X@X@XMV,XMV&/Z0#0$0%0%XLT4X9V&0%XMV&T90%XLXLV&V&T9T90$T9T9T9XXXX0$VFXZXZVCVKXTXT0#VGXJXJ0#VHXF0#VH0$0$SE0%SE0%VI0&VI0&VF0'VF0'VC0(VCVCVKVCVK0'0(VKVK0(0)VKVK0)0*0+XC0+0,XCXC0,0-XCXC0-0.XCXC0.0/XCXC0/00XCXC00VG01VG01VH02VHVH02VH0303SE04SE04VI05VI05VF06VF06VC07VCVCVKVCVK06XC07XC07VG08VG08VHVGVGVHVHVGVGT9T9VGVGT9T9VGVGT9T9VGVGT9T9VGVG03VHVGVGVHVHVGVGVH02VGVGY&Y&VGVG01SEVGVGVJVJVGVGVJVJVGVGVJVJVGVG0.VIVGVGVIVIVGVGVIVIVGVGVIVIVGVG0+VFVGVGVFVFVGVGVFVFVGVG0)VCVGVGVCVKVGVGVKVKVGVGVKVKVGVGVKVKVGVG0%XCVGVGXCXCVGVGXCXCVGVGXCXCVGVGXCXCVGVGXCXCVGVG/XVGVGVGXNXNV'U6XOXOVATFVATFVATFV'U6V'U6V'U6V'U6U6U6U6V8UWUWU%U%V8U%V8U%U%U%U%TRT*V>T*V>V>VAV>VAVAVATFTFVAVATFTFVATFVATFVATFTFTFV'V'TFTFV'V'TFTFV'U6V'U6V'V'TFV'V'U6V'U6TRTRU%TRYHYHYUYUYHYH/BY7YHYHY7YG/AYGYGYGYGX./AX.X.W=X.X.X.W=X.X.W=X,W=X,W=W=W=X,W=X,X,X,X,X+X,X+X+X+X+WWX+X+X+WWX+X+WWWWX+XSWWWWWWVPVPVPVPVPVPUQT*V>T*V>T*V>T*V>V>VAV>V>V>VAV>V>VAVAV>VATFTFVAVATFTFVAVATFTFVATFV'U6T<T<V'U6V'U6U6U6U6V;U6U6V;V;YHYH/)YUYUYU/)YUYU/)/*/+YUY7/+Y7Y7Y7/+/,YGYG/,YGYGYGYG/,YGYGYGX.YGYGX.X.YGYGX.X./)X.X.X.X.X.X./)X.X./)X.W=W=X.W=X.W=X.W=W=X,W=X,W=W3W3W3X,X,W3X,X,X,X,/$X+X+X,W;X,/#X,W;X+X+W;W;WWWWW;X)W;X)X+X+WWWWX)WWX)WBX+X+WWWWWWWBWWWWWBWBWWVPWBWBVPVPWBW8WBW8W8W8W8VPW8W8VPVPW8VPUQT*XHXHT*V@XQXQV=U8U8V0.LV=V0V=V0V0V=V=TZTZV=V=TZTZTSTSV=TSV=V=TWV)TWV)TWV)TW.GV).GV).HV'V'V?V'V'U6V'U6V;U6V;V;V;V;U6V;V;U6V;V;UWV;V;V;V;V;U&U&Y4.AY4Y4.AY@.B.CXEXEY'.CYH.C.D.E.EYU.FYU.F.GY,Y,.G.HY,.I.I.JYU.K.K.LZ&Z&.L.MZ&Z&.MYV.N.O.O.P.QYG.Q.R.S.T.T.UYEYE.UYG.V.WYGY=YG.W.W.X.Y.Z.Z/#/$/%YG/%/&/'/'X./(/)/)X./*X.X.X./*WOX.X.WOVNX.X.WIWI/(/)VNVNWIWIVNVN/(X&/)/*X&X&/*X&/*WHVN/+WHWHVY/+X&X&X&/+X&W=X&W=/*/+/,/-WG/-/.//W=//W=W=W=W=//W3W=W=W3W3W3X,W%W%W3W3W3W%W%X,W%/,X,X,/,X,X,X+X+X+X+WRX+WRWBWBW8W8V=V=/)V=V=U>XPU>/(U>U>U>V=/(/)/*TWTW/*/+U>U>U>/+TTTTU>TTTWV)TWV)TT/)TTTTTLTL/)TL/)TLTL/*/*TU/+/,V;V;/,/-V;U6V;V;V;/,/-/.V;TBV;TB/-UKUK/.U-U-U-/.TB/.V2V2V2V2U$UJ/-Y@Y@/.Y@Y@/./////0YI/1/1/2/3/4YI/4YI/5Y,Y,/5Y,Y,/5/6/7/7/8/9/:/:/;/</=/=Z&/>/?Z&Z&/?/@/@/A/B/C/C/D/E/F/F/G/HY</H/IY<Y</I/JY/Y//J/KY//L/L/MY<Y</MYG/N/OY<Y<Y</O/O/P/Q/RYGYG/R/S/S/T/UZ%/U/VYGYG/V/WYGYG/WYQZ%/X/X/YWJWJ/Y/ZYG0#VTVTVT0#0#X.WJVR0#0$VRVRVTVR0$0%X.WOVRWOWOVNWOWOVRVRWPWPVNVNWPWPVY/YVNVNVYVYVNVNVYW=VYVYVNVN/WX(W=W=W2W2W=W=W2W2W2W2X(W2W3W3X'X'W2X'X'X'W3W3/RX'/RW%W%W%W%W%W&W&W%W%/Q/RW&WUWUWU/QWUWUWUWUWUWU/QX,X,/QX,/QX+X+X+WU/QWUWU/QWU/R/SX+WRX+WRX+WRX+/RWWW8WWWWX)WWX)X)U>/PU>U>TETE/P/QU>/QU>TT/QTT/RTT/RTLTLTLTL/RTL/STUTU/S/TTL/TTL/U/UUP/VUPV;/V/W/X/X/YUPUP/YUPUPUP/YU-XLXLYBYBYB/YYBYB/YYBYB/YYB/Z/ZYB0#YBYIYI0#0$YI0$YIYI0$YM0%0&0&0'YMYM0'0(0)0*0*0+0,0-0-0.Y*Y*0.0/000101020304Y*04Y*05Y9Y905Y9XVYRY9Y9YR04Y9Y9YG04Y905YGYG0506Y906Y907YGYG0708VQVQVWVQ0708090:VWVW0:XWVQVQVSVQWSWSWS09VSVS090:WSWP0:WSWPWPWSVNVS09VS0:WS0:0;0<0<VN0=0>VNVN0>0?0?0@0A0B0B0CW,W,VNVN0C0DVNX(X(X(0CX(X(X(X(W2WUWUX'X'WUWUX'X'WUX'X'X'X'0@X'WU0@WUWUWUWU0@0@0AWM0BWU0B0C0DWMWM0DWTX%0DX%X%0D0E0F0GU>0GXPV:0GUYV:U/0GTT0H0IUY0I0J0KTTTTUU0KTT0KTTTLTT0KTLTL0KUP0LUP0LUP0MUPXFY>XFS:0L0MS:S:YB0M0N0OS:0OS0S00OT'0PT'YM0PT'YC0PT'S0T&0PT&T&T&0P0QY*XVT&T&T&S9Y9Y9XV0P0P0Q0R0S0S0T0UVO0U0VW(0W0W0XVUVUVOVUWQ0XVUVUWQVU0WX#0XX#0X0YVU0Z0ZX#X#X#X#0ZX#X#0ZVS1#1$1$1%W7W7W7W71%W7W7W7W71%1%1&W71'1'1(1)1*1*1+W9W9W91+W91,X(X(W9W<X(WUWUWU1*W<W<W<WUWUW<WUWTWT1)1*V:1*UFUFU/U/1*U/TM1*TM1+UFULUF1+1+UE1,1-1-TL1.1/ULUL1/UI1/1011UL11XNULXN11UPXNUPXNUPU.U.UPUPUP10UP1011UOX2S:1112S:S:SA12SASASASZSZS0SZS2S0S0S2S0S0T&S0T&S0T&S0S0T&T&SYT&T&1,T&S9T&S9T&S91+1,1-WQS91-S9S91-1.WQWQ1.X#1/X#1/10WQWQX#X#10X#1011W+1212X#WEWE12W9X#13X#W9WEXXW9W9W9121213W<W<W913W<W<13W:W<1414WU1516WUWU16171718W<19WUWU19W<W<WU19X-191:1;W<1;X-X-X-WUWUX-WU1:WU1;WUWUWUWU1;WUWU1;WUWUWU1;1<WU1<WU1=1=1>WXX%UF1>XOUI1>UIUIUIUI1>UIUIUI1>UIU*UH1>1?TH1?TAU*V7U.U.TKTKU.UOU.U.XMXMV7TDU71<U7XMUOU'U.UZUZ1;XMXMV-1;XMXMV%1;XLTI1;T,UN1<1<SASASZXFSZS=1<SASZSZSZSZSZS=SZSZS2SZS2SZS2SZS2S0S0S2S2S0S0S017S0SYSYSYSXT&SXSXT&SHSXSHSXSHSXSH13SHSHSHSHSHSH1313WQSHWQ13WQS1S1WQ1314VMWQWQVMVMWQWQWQWEWEWEVMWEW<11W<XZW)11XZX-X-111213X*VXX*X*12VX13VX1314VX15VX15VX1616W0X*17WUWUW0WU16WUY$Y$Y$WDWUWD15WDWDWD15U*XNXN1516TYUAUVTDUVTDXMXM1516TD16TD17XL17TIU(TI17TITIS=17S=18S=18S5S<S2S2S218S<S<18SBS<1819S<S2S2S21919T#T#T#191:S-S-T#1:1;S.1;SYT#SY1;SY1<SK1<T$1=1>SYSYSK1>SYSXSK1>SK1>1?S@SXSX1?SX1?SXSX1@SXSXS3S3SHSHS3SFSH1>SFSFSH1>SHS/SHSFSFSF1=1>S/S/1>VM1?1@S/SUS/S/VMVMVMSUVMVMSUSU1=W'1>W'W<XZW<X-XZX-W<VXX-VXX-1<1<1=1>WK1>VXVXVXWKWKVXW0WK1=WK1>WDWDW0Y$ZHZGZHZGUVUVTDXMXMTDU+U+TD1:TDTDTDTDTDUBTIU,TITCTITIUBUBTCTCUBTCU,16U,UXUXUXUXTJU,U,TCV+UXTJV+T@XKXK13XKSV13SVSV13S.14S.1415S.XESK1516S@SQS@SL16S@S@SLS7S3S3S315S3S3SJS3S@S7S714S3S314SOSFSFSO1414SOSOSOSOSOSO14S/S/SFS/13SG14SGSGSW14SWS/S/S/SUS/SUSUSUW<W4W4W4VX11W4W>11W>W>W>11W>1213W4W?13WLY$W?1314W?WD14W?W?WCWLWCWD13WCWCWCWCWCW5W5ZPW5W5ZPY%W5W5U+U+1011U+U+11U=U=11U=U=TDTDU=U=TDUBTDUBU=U=U=TXTXUBTXUBUBV+UBUBUBV+UBV+T@U#T@U#1*U#1+U#U#U#1+U#SL1+S7S71+1,1-1.S71.S7SJSJSJSJSO1-SJSNSJ1-SOSJSOSJSOSOSOSO1,SO1-SO1-SOSO1-SG1.S>1.SWS>1/SWSW1/SWSUSUSWXW1.1/S>S>1/WLWLWLW4WLW4W4WLWLWL1.WLWCW4W4WCW5WCW5W5Y%W5ZSW5ZSW5ZSZ7Z7Z7ZBZZXIZZZ5Z=XHZOXHZOXHZ5ZO1&V*U=U=V*TXV*1&U=U<U=U<UB1%U<V$V$UBV$TPV$1$U<U<UBV+TPTPV+V+TPTPT@T@TPT-T-U#T-U#TPT-TPV.T-0W0XT=U#U#T=T=0W0X0Y0ZT=0ZT=T=0Z1#U@U@SNSNSN1#SOSOSOSPSNSPSPSP0Y0ZSPSP0Z1#SPSPSP1#SP1$1$SR1%SRZ.Z.XWZ3Z3Z*Z3Z*W4W4Z,Y#W40ZY$Y$WCW*WCW*W5W5Y%X>W5Y%X>Y%Y%X>XCX>Y%W5X>Y%W5ZSY%X;ZSZSX;XSZBZBZSXSZBZBZ;Z;Z>Z>Z>ZXZTXGXGZVZVZVZVZAU=U<0NU<V,0NV,0OU<U<U<0OU<T;0OT;TPTPU<TGTPTPTGTGT;0MT;TGTGTG0MTG0MV.V.V.0MV.0NV.0NT=0OT=SNSNT(T(SNSN0NT(T(SCT(SCSPSPSC0MSP0M0NSDSDSD0N0OSDSRSDSD0NSRSRSRSD0N0OSRXCX>XCX>XCX>XCX>X>0MX>X>Z;XTZNZNV,T/0L0MT10MT50N0NT;T0T00N0O0P0QT;T;0Q0R0R0S0TV.T0T;T00T0T0U0VV.T(SCT(SCT(T(T(SET(SESESESCSCSC0S0SSESESESESE0S0TSESR0TSR0TSESESEXCX>XCX>XCX:XCX:X:X;X:XDX;X;XDXDX;X;XD0PX;X;0P0Q0QT60R0S0ST30T0UT2T0T70UT0T0T00UT70UT5T50U0V0WT.T00W0X0Y0YV.UM0Z0Z1#T.T.UMUMT.XL0ZSESESEXCXCXCX?0YX:X?Y%X:XDX:0YX:0YX:0ZXDXDXB0ZXDXD0ZXDV,V,V,0Z0ZT5T5T5V,0ZV,V,T.T.0ZT.T/0ZT/T/X:0ZY%Y%XBXBX=0ZXBXBX@X@V,0YV,T40Y0ZT4T4V&T4V&V&T4T40YT40YT/T4T4V&T9V&V&XLX9T9XLT9T9V&T9VIVFVIVFVDVGVDVGXJXJT9VHXFXFVHY&VHY&VHY&Y&SEY&SEY&SEY&SEVJVIVJVIVJVIVJVIVIVFVIVFVIVFVIVFVFVCVFVCVFVCVFVCVBVBVKVKVBVBVKVKVBVBVKVKVBVBVKVKVBVBVKXCVBVBXCXCVKXCVKXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVDXCXCVDVGXCVGXCVGXCVGT9VHT9VHT9VHT9VHVHY&VHY&VHY&VHY&Y&SEY&SEY&SEY&SEVJVIVJVIVJVIVJVIVIVFVIVFVIVFVIVFVFVCVFVCVFVCVFVCVKXCVKXCVKXCVKXCXCVGXCVGXCVGXCVGXMVHVGVHT9VHT9VHVHY&VHY&Y&SEY&SEVJVIVJVIVIVFVIVFVFVCVFVCVKXCVKXCXCVGXCVGYHYH/U/VYHYH/VYGYGX.YGYGYHYHYH/UYH/UYHYU/UY7Y7Y7XRY7/UYDY7Y7/UY7YU/UY7Y7Y7Y7/U/VY7/VYGYGYGYG/VYGYGYG/VY=YGX.X.X.X.X./U/VX.X.X&X&X,X,/UW3X,W;X,X,V=V=U8V=TWV)TWV)V)V?V)V?V)/QV)V)Y4Y4Y4/QY@Y@/QY@/Q/RY4Y4Y8/RY@Y@Y'Y,Y'/RYHYHYH/RYHY3Y3Y3Y3/QY3Y3/QYUYUYUYUYUY3YUY3Y3/P/QY3Y3/Q/RY3/RY3Y3YUYU/R/SY,/SY,/TYUYDYUYUYDY7YVYV/R/SYL/T/TYUY3Z&YUXRZ&Z&XRY;/SY;/SZ$Y;/TY7/TYVYVYLYLYL/TYL/TYLYL/T/UYVYG/UYGYGYG/UYGYL/VZ$Z$/VZ$Z$Z$Z$/V/V/WZ&/X/X/YYEYE/YYEYEYE/YYEYEYEYGYGYEYGYE/XYEYEYGYG/XYG/XY=/YYG/YY=Y=Y=Y=Y=Y=/YY=Y=YGY=Y=YN/XYNYGYGYG/XYGYGYG/XYG/XYGYGYXYXYX/X/X/Y/Z0#0#0$YNYNYN0$YN0%Y=X.0%X.YN0%0&0'X.X.0'X.0'0(0)0*0*X.X.X.X.0*X.WOX.X.VNVNX.WIVN0)0)0*0+X&WIX&WIWHX&X&WHWHX&X&WHX&WHWHWIWHWH0'VN0(0(WHVYVYX&X&X&0(WH0(WHWH0(WG0)WGWH0)VYVYVY0)VYVY0)0*W=W=0*WGVYWGWGW=WGW=W=0)W=W30)W3W3W3X,X,WUWUX,X,WUWUV=V=0'0(0(U>U>U>TWTWV=TWV=V=0'0(V=V=0(TOTWTW0(TWTWTWTW0(U>U>U>0(TLTL0(US0(TLTTTL0(TLTLTLTL0(TLTL0(V;TUTU0(TUTLTL0(TU0)0*TU0*TUTU0*V;TU0+V;V;UP0+V;UPV;UPUP0*UP0+V;V;UKUKUKU-UKU-U-0)U-U-U&V20)V2Y4Y4XEY@Y@Y@YIYIY@0'YI0(Y@Y@YIYIY@Y@Y@0'Y@Y'0'0(YI0(YIYIY'Y'0(0)0)0*0+Y,0+0,YIYI0,Y,0-0.YIYIYI0.0.0/YI00Y,Y,00Y,Y,000102Y,02Y,0303YK04YK04Y,0506Y,Y,06070708YM09090:YMYMY,0:0;0<0<0=Z#Z#YM0=YMYM0=0>0?0@Z&Z&0@Z&YK0@0A0B0B0C0D0EZ&Z&0E0FZ&Z&0F0GZ#0GZ#0H0HY-0I0J0J0K0L0M0MY00N0O0O0PY0Y00P0QY00R0R0S0TY+0TY/0UY/0U0VZ&0W0W0XY<Y<0X0YY<Y<0YYEY<Y<YEYEY<Y<0X0YY/Y/Y<0YY/Y/0Y0ZY/1#1#Y<Y21$1$1%1&1'1'1(1)Y<1)Y<Y<Y<YGYGY<1)Y<1)Y<Y<1)1*Y<Y<Y<1*YRYRY<1*1+1,1,Y<Z(1-1-1.YRYRZ(1.YRYG1.1/Y<Y<YGYG1/YGYG1/101111121314Z%Z%YGZ%Y<Y<131414YGYGYGYG14YG15Z%1516YG16YQ171818YQWJWJYQ18YQWJ18X.WJWJ1819YGYGWJWJY)19Y)Y)YGY)VTVTVQVQX.X.17WJX.X.X.17X.X.17X.1718VQVQ18VQVQVQVYVY18VYX(X(18X(X'18X'X'W3W318W%18W%WU1919WUWUWUW%WUWUWUWU18WUWU18X,WUWUX,X+X+X+WUX+WUWUX+X+WUWUWUWU15WU15X+16X+WRWRX%16U>TETETETETEU>U>TETETTTT13TTTTTTTETTTETETETE12TT12TLTLTLTL12TLTUTLTUTL12TUTU12TUTU121314141516U016171819U019U01:U01:1;UPV;V;V;1;1;V;1<UP1<1=UPUPV;V;1=1>V;1>UPUP1>UPUPUP1>U-XLU-YBYB1>1?YBYB1?1@YIYI1@YI1@1AYBYB1AYB1BYB1BYBYBYB1B1CYBYB1C1DYBYBYI1DYI1E1EYM1FYMYIYIYI1F1FYM1GYMYMYMYM1GZ'Z'YMZ'1F1GZ'Z'YPYP1GYPZ'Z'YMYM1F1GYMYJ1GY+YPY+Y+1GY+1H1H1I1J1KY+1K1LYSYWYWY*Y*1K1LY*Y*1LY/1M1NY/Y/1N1OYTYT1O1PYTYT1PYT1P1Q1R1SY/Y/1SXVYTYT1SY9YTXVY9Y9Y*1RY*Y*Y*Y*Y*1R1RY91SY9YRYGXVXVYGYG1RYGWZWZY9Y9WZWZWZ1QWZ1QWZWZ1QX/1R1SY91SY91T1TYG1UWZYGYG1U1V1VVW1W1XVWVWVW1X1X1YX#X#1Y1ZX#X#1ZXW2#X#2#2$VSVSVSVSX#2$VSVS2$2%WSWS2%WSWSWS2%2&VS2&VSVSWSWYWS2&2&2'VSVSWSWSVSWS2&VN2'VNVNVNVN2'VNVN2'2(2(2)2*W#2*2+W#W#WY2+2,2-2-2.2/2020W,21W,W,W,21W7212223W#W#W#W#X(22W#W#W#W#22W#W#W#W#X(X(X'X'WUWUX'WUWUWUWUWUWU2/WU2/20WM20WMWMWMWMWM2021WU21WUWUWUWU21WM2122WMWM22WT23WTX%X)X%X)U>U>U>2222TTUYUYU>22U>U>UYUY22UYU>U>2223U>U>2324TT24UYTTUY24UYUYUY24UY25UY25UYUYU/25U/U/2526U/U/26TTTMUUTTTLTLTLTLTL25TL2526TL272728TLUPTL28TL29TL29TL2:2:YBYB2;YBYB2;YBYBYBS0S02:2;S:S:2;S02<S0S0S0S:S0S0T'2;T'2;T'2<T'YMYMYCYCT'T'S0T'2:T&T&T&Y*2:Y*2;Y9Y92;2<2<2=WFWFY9Y92=Y9Y92=2>2?2?W(WFVZW(W(2?W(XV2?W62@2@W(2A2B2B2CS9W62CY9W(W(2C2DW(W(W(2DW(2E2E2F2GVU2GVUVUVUWQ2GWQWQ2GX#2H2IVU2I2JX#VU2JVUVUX#X#2JX#2JX#VU2KX#2KX#X#X#2KX#X#2K2LX#2MX#W72MW72MW7W7W7VS2MW7W7W72MW7W7X#2MX#X#W7W7W7W9W72LW7W72LW7W7W7W7W72L2MW,W,2MW9W7W9W9W92LW9W9W9W9W9W9W<W7W7W72K2KW92LW92L2MW92NW92N2O2PW<W<2PW<WT2PWTX%2PX%X%X%V:U/V:V:UFU/UFUFTMUUTMTMTMTMTM2MUFULUFUF2LTLTMUETM2L2M2NUEULULULTLTL2MTLUL2MULULTLTL2MTLULUIULUIULUL2LULUL2LULUL2LULUIUL2LXNUEXN2LUPXNXNUPUOUPUOUPUOUPUOUPU.U.U.X2SASASAS:S:SASASAS0SASZ2FS9T&S9S9VO2F2GVOWQWQWQS9WQS9S9WQWQS9WQVUVUWQWQW@2CWQ2DX#X#WQX#WQWQWQ2CWQ2CWQWQ2CWN2D2EX#X#2EX#WNX#W+W+X#2DW+2EW+2EW+WE2EX#2FXXX#2FX#2GX#W9X#W92FW<W<W<W92FW92G2GW<W<W<W9W<W9W9W<2FW<2GW<2GW<W<W:WUW:W:W:W:W<W<W:W:2EW:2EW:W:2FW<X$2F2GW<W<W<2G2G2H2IW)2IW)W<W)X$X$2IW<W<W<W<2IW<W<W)2IW<W<2IW<W)2IW)2JW<X-W<X-X-WU2IWU2IWUX-X-WUWUWU2IWUWUVXWUWUWUWU2HWUWU2HWUWUWU2HWUWUWXY$WXWUWX2GWXWXY$2GX%UFUFUF2GUFUI2GUIUI2GUIUIUHUHUIU*UHTH2FTHUH2FUHTHUH2FU*TAU7UZU7U7UZV-XMV-V-V%XMXM2CV<V5V52CV1U;2DU)U)TVUDXFSAXF2C2CS=S=S=S0SYSYSYS92BSHSHSHS1SHS1XWWQSHWQSHSHS1S1WQWQVM2?WQ2?VMVMW<W)W<W)W)X-2>X-WUWUX-X*X-X-VXVX2<X*VXVXVXVXX-VXX-2;X-VXX*2;VXVXVXX*VX2;VX2;VXVXWUWUVXVXVXVXY#WU29VXX*VX29W0X*W0WU29WUWUWXWXWXWDUI28XNXNU*V7TYTYV7V72728TI28TITITQU;28TITDTITITITITI27TIUDUDV6V4V#V#26TIS=S=262727S=S5S5S=S2S=S2S2S2S<S2XF25XFSBS<S2S<S-SBS<24SVS2T#S2T#S2S2S2T#S2S2S-S-T#T#21T#S.21S.S.S-S.S-21SYSY21SYSYSYSY2121SKSKSK21T$SMT$S.21S.SMT$SKT$SK20SKSKSKSKS@SK2020S@21SXSK21SKS@SXSX21SX21SX22SXSXSXSXS3SHSHSHSFSHS1SHS/S/2/S/S/2/S1S/S/S1VMS1S1S/2.S/S?VMVM2.XWW<W<2.W'W<W'W'W'VXVX2-Y#VXVXVXWK2,VXWKWKVX2,VXVXX-2,X-VXX*W0WKW0WKW0W0W0TITITD2*U,XLU,UXTJXKTJT@SV2(SVSV2(S.S-S.2(S.XES.2(2)2*2+2+SK2,SKSKSKS@S@SKS@2+2,SQSQSLSLS3S3S32+S7SJS7SJ2*S3SOSOSFSF2*SOSOSOSJSOSOSOSO2)SOSGSO2)2)SGSGSGSG2)2*SWVXVXW>2*VXVXVXW>W>W>2)W>W42)W4W42)W4W4W4WL2)WLWLY$W$W?2)2)W?W?W?W?W?WC2)WDWDWDWCXMU+U=U+U+U+2'U+U+U+2'U=U=U+U=U=T@U#T@2&T-U#T-U#U#U#U#2%SLS7SLS7S72$2%2&S7S7SJ2&SN2&XRSN2&SNSNSNS7SJSJSJ2%SJSJSJSJSJSJSOSO2$SO2%2%2&SO2'SOS8SO2'SGSG2'S>2'S>S8S>2'SW2(2)S>SWS>S>SWSW2(SWS>SWS>S>SWXW2'XWWLWLW4WLWLWC2&WCU=V*U=U=V*V*V*U<UBUBUB2$V$V$V$2$T-T=T-T=2#V.V.V.U#V(2#T=V(V(T=2#2#T=T=T=T=2#T=U@T=2#T=T=2#2$2%2&V(V(2&XJSNSNSN2&SO2&SP2'SPSP2'SOSOS>SPSPS>S>2&S>SPSPSP2&2&2'SR2(S6SRS6SRS6SR2'S6WCWC2'WCU=U=2'2(2(U<V,U<V,U<V,U<U<U<2'U<U<U<2'T;2'TGTGTGTGTG2'TG2'V.V.V.TGV.TG2'2'V.V.V.T=T=V.2'V.T=V.V.2&SNT(T(SPSPSC2&SPSPSPSDSPSDSDSDSC2$SCSCSDSDSC2$SRS6SR2$2$SRSDSRSDSD2$SDX>X;X>X;V,V,V,T6T2T2T6T2T1T5T1T51XT5T5T5T51XT5T5T/T/T/1XT8T01XT0T21XT2T21XT0T/T0T0T0T01X1XT;1YT;1YTGT;TGTGV.V.V.T;T;T;1XT0T0T01XT;T01X1YT0V.V.V.1XV.V.V.SC1XSE1YSC1YSCSESE1YSE1Z1ZSESSSESESESE1ZSESTSESEX;X;XDXDX;X;XDXD1W1XXDXDV,T6V,T6V,T6V,T31VT3T3T3V,T3V,T3V,T3T51UT3T31UT51UT01VT0T0T0T01VT7T0T71VT01V1WT.1WT.T.T.1WT.T.T.1W1X1YUMT01Y1Z2#2#UMUMUM2#V.UM2$2$2%UMV.T.2%T.T.2%UMT.2&SE2&SESEXCXCX?2&2&XDXDXDXB2&XBXBXBXB2&XB2&2'XBXB2'XBXBXBV,2'V,2(2(T5T5T5V,T5V,T/T.T.2'T.T5T5T/T/2&XBXBXBX=XSX@X@V,2%V,T4T/T/T42%T/T/2%2&T4T4V&T4T/T/T4T4YU2$YUYU2$Y72%Y7YHYH2%2&YHYHYHYUYUYUYH2%YUY7Y7Y7YUYDYUYDYDY7YDY7YUY7Y7Y7Y7Y7Y71YY7Y7YGYGY7Y7YGYGYGYGY7YG1VY=Y=Y=1V1WX&X&X&1WX&X&X,X,X,W3V?V?V)V?Y4Y4Y41U1UY@Y@1V1V1WY4Y4Y@Y@Y4Y4Y8Y8Y@Y@1U1V1W1XYH1XYUYUY3YUY3Y3YHYU1WYUY,1WY,Y,1WY3Y,1XY3Y31XY,Y3Y3Y31X1XYUY31YYUYUY,Y,Y3Y3Y,Y3Z&Z&1WZ&1WZ&1X1YXRYVYLYLYVYVYLYLYLYLYL1WYUYUY3YUZ&Y;Z&Z&Z$1UZ$Z$Y;Z$Y;Y;Y7Y7YVYVYLYL1SYLYL1SYLYLYVYGYVYVYGYGYV1RYGYG1RYGYVYVYLYLYLYGYLYLZ$Z$Y;Z$Z$Z$Z$YEZ&1NZ&Z&Z$Z$1NYE1NYEZ&YEZ$1NYEYE1NYEYEYEYLYLZ$YEYEYGYEYEYEYGYE1LYEYGYGYG1KY=Y=Y=Y=Y=YGYGYGYGY=1JY=Y=Y=1JY=Y=Y=1JYGYGYG1JYGYGYX1JYGYX1JYX1J1KYQYN1K1LYGYGYN1LYGYGYGYGYG1LYGYGYG1LYXYX1LYNYXYN1LYNYNYNYN1LYNX.X.X.Y=Y=1KYNYNX.YNYNYNYN1J1KYN1KYN1LX.X.1LX.1LYGYGYGYN1LYG1MYGYGYG1MX.X.1MX.X.1MX.X.X.1MX.WOVN1MVNVNX.X.X.1MX.X.X&X&X.1LX&X&WHWH1LWHVYVYVN1LVYWHVYVYX&X&X&WGX&WHWHWHWGWG1IWGWHWGWHWGWHVYVYVYVY1GVYVYWGWGWGW=W=W=1FW=WGWG1FWGW=1FW=W3W=W=1FW3V=V=V=1FV=V=1F1GV=1GU>U>V=V=U>U>V=V=U>1FV=V=1FU>TWTWTTTTTWTWTTTTU>TEU>1DTT1DTTTT1D1ETLTL1ETLTLTLTL1ETLTLV;1EV;V;1ETU1F1GTUTUUGTU1FUG1G1HTUTUTLTLTU1GTUTU1GV;TUV;V;V;TUTU1FUKUPUKUP1FUPUKUP1FUPUPU-U-U-1FTBTBTBV2Y@Y@Y61E1EY6YI1FY@Y@1FYIYI1FYI1G1G1H1IY.YI1IYIYI1I1JY.Y.1J1KY.Y.Y'Y'1K1L1L1M1NY,1N1O1P1Q1QY.YI1RY.Y.1RY.Y.Y,1R1S1S1TYIYI1TY,1U1V1V1WZ)Z)YI1W1X1Y1YZ)1ZZ)1Z2#2$2%Y,Y,2%2&Y,2&Y,2'Y,Y,Y,2'Y,2'2(2)2)2*2+YKY,YKY,Y,2*YKYKYKYKYKY,YK2)Y,2*Y,2*2+Z)Z)2+2,Z)Z)2,2-2.Z#2.Y,Z#2/Z)Z)Z)2/Z)Z)2/20YM20YMYMZ)20212222YMYMYMY,Y,Y,2222232425Z#25Z#Z#25Z#Z#Z#2526Z#Z#2627YMYM2728292:2:2;Y?Y?2;2<Z'Z'Y?Y?Z'Z'Z&Z&2;2<YKZ&YKYKYKYKYK2;YKYK2;2<2<Z&YKYKZ&Z&2<2=YKYK2=2>YK2>2?Y-2?2@Y-Y-Z&Z&Y-Y-2?2@Y-Y-2@Z&Y-Y-Z#2@Z#Z#Z#2@2A2B2BY-2C2DY02DY0Y02D2EY0Y0Y?2EY?Y?2E2FZ'Z'2F2GZ'Z'Z'Z'2G2HY0Y0Y02HZ'Z'Z'2HZ'2H2I2JY-Y-2J2KY-2K2L2M2M2NY0Y02N2OY0Y0Y0Y/2OY/Y0Y02O2PY0Y02P2Q2QY+2RY+Y02RY/2SY/Y/Y+2SZ&2SZ&Z&2SYEYEYE2SY<Z&2TYEYE2TY<YEYEY<Y<Z&Z&2SY<2SY<Y<Y<YEYEY<YEYYYY2RYYYYY<2R2SY<Y<Y<2SY<Y<Y/Y/Y<2RY2Y2Y2Y2Y/2RY<Y<2R2S2SY<Y22TY2Y2Y22TY22TY<Y<2TY<2U2VY<Y<2VY/YEYEYE2VYEYEY<Y<2U2VY<Y<YGY<Y<Y<YGYGY<Y<Y<2TY<Y<2T2UY<Y<2UY<Y<Y<Y<Y<Y<2UY<Y<2U2VY<2VY<Y<2VZ(Z(Z(Y<Y<Z(Y<Z(Y<Z(Y<Y<Y<2TY<Z(Z(Y<Z(Z(Y<XVXVYGYGY<2RYGYGY<YGY<2QY<YGYGYGYGYQYGYG2PZ%2P2QZ%Z%YQ2QYQYQ2QYQYQYQYQYQZ%2QYQYQZ%Z%Y<2PY<Y<2PYGYGYGY<2P2Q2R2RZ%Z%Z%YG2RYGYGZ%Z%Z%YG2QYGYGYG2QYQYQYQYQYQ2Q2RYQYQ2RYQZ%WJ2RWJYNYNYQYQYNYNYN2Q2Q2RYGY)Y)WJY)Y)Y)VTY)Y)WJ2PWJWJX.X.VRVR2OX.VRX.VTVTVT2OVTVT2O2PVTVT2PVQVYVYVNVNX(X(2OX(2O2PX'X'2PW%W%W%W%W%W&W%2O2PWUWUW%W%2PWUWU2PWUWU2PX,X,X,WUWUWUX+WUWUWUX+2NX+X+X+WRWRX%X%2MTT2NTTTT2NTTTTTTTTTT2NTLTUTLTU2M2NTL2O2OTUU0U0TUTU2O2PTU2PUPUP2PV;UPUPTLTLTLU0TLU0U0U0TL2NTL2OTLU0TL2OU0U0U5U0TL2NTLTL2NU22OTLU0UPU0UPU02NU02OU0UPUPUP2N2OUPUPV;V;V;2O2OV;V;V;V;UPUPUPV;V;V;UPV;2MUPUPV;V;UPUPV;V;UPUP2KUPUPUP2KUPUPUPUPUKUPUKYB2JY>Y>Y>2JY>Y>2J2KY>Y>YBYB2KYBYIYI2KYIYB2KYBYBYIYIYBYBY>2JY>2KY>2KY>YBY>2KY>YBYIYIYBYBYIYIYB2JYIYI2J2KYIYI2K2L2LYM2M2NYI2NYIYIYMYM2NYM2NYMYIXRYIYIYI2N2NYMYIYMYIYMYIXR2MYMYMYMZ'2MZ'Z'YPYP2MYPYPYPZ'2MZ'2MZ'Z'2M2N2O2P2P2Q2R2SY/Y/Y+Y+Y+2RY+Y+YJYJYJ2RYJ2RYW2SYJ2SXRYWYWYWYW2SY+Y+2SY+2S2TYSYS2T2UYWY*2UY*Y*Y*2UY/Y/Y/2U2V2WYTY/Y/YTYTY/2VYTYT2V2WYTYTYSYTYSYTYTYTYTY*YTYT2UYTY/Y/2UY/Y/Y/2UY/2UYTYTYTYT2UYTYT2U2VYTYT2VY92WY9Y*Y*Y*Y9Y*2VY*Y*Y*Y9Y9Y92UY9Y*Y*YGYGYG2UWZWZY9WZYGYGWZWZY92SY92TY92TY9Y92T2U2VX#2VX#X#X#Y9X#Y9X#YGYGWZYGWZWZ2TWZYGYG2TYGYG2TYGVWX/VWX/VWX/X/2SX/VWVWX/VWVWVW2RVW2R2SX#X#2S2TX#X#2TX#X#X#X#VWX#2TVWVW2TVWX#VWX#X#WSWSVSVSWSWS2R2SVSVSX#X#VSVS2RVSVSVS2RVS2RWS2SWSVS2SVSVSWSWSVSWSVS2RVSVSWSWYWS2R2R2SVS2TWSWS2TWSVNVN2TVNWP2TWPVNVNVNVN2TVNVN2TWYWYW#W#W#2SVNW#W#VNVNW#W#W#W#2R2SVNW#W#W#W#2RW#W#2R2S2TWYWYWY2T2U2U2V2WW,WY2W2X2Y2Y2Z3#3$3$3%W#3&3&3'W#W#W,3'WS3(WS3(WSW,W,W,3(W,3(3)3*3+3+3,3-3.3.3/W#W#3/30W#W#VNVNW#W#3/WUWMWMWUWU3/WMWU3/30WMWU30WMWMWMWMWM30303132WTWUWUWU32WUWUWU32WU32WMWM32X+WMX+WMWMWM323233WTWTU>U>U>33U>TTU>UYU>32U>3333UYUYUYU>33XPV:3334V:V:V:34V:V:V:34V:U/TTTT34TT34TTUYUYTTTTUYTTUYTTUY33UYTTUYTTUYUYU/32UYUYU/U/UYTT31U/3132UUUU32TLTLTLTL32TLTLUPUP3233TLUPTLUPTLTLTL3232UPUPUPUPUP32UP32UP33UP33UPTLUPTLUPUPUP32YBYBYBYBYBS:3232YB33S:S:33S:S:S:S0S:33S0S033S033S0S0S0S033S034S0S0S034S034T'T'T'T&34T&Y9Y93435Y*35Y*Y*35Y9Y*XV35Y9Y*Y9WFW-WFWFW-34WF35Y9Y9W-W-Y9Y93435Y935363737W(W(W(W-W-37WF3738393:VZVZ3:3;3;3<3=W/3=W(3>W(3>3?VOVOW(W(VOVOW.3>S93?3?3@W63AY9Y93A3BY9Y9Y9W(Y93AW(W(W(W(W(3AW(3AVUVU3AY9W(W(3A3BVUVU3BVUVUVU3B3CVUVUWQVUWQWQX#X#3BX#3BX#VU3CX#X#3CX#3CX#X#X#VU3C3D3E3EX#3FX#3FX#VU3GVUVUVU3G3GX#3H3IVSX#X#X#3HVSX#X#VSVSVS3HVSVS3HVS3HVSX#VSX#X#X#W7VSVSW7W73F3GW7W7W73GW7W7W7W7X#3GW,3GW7W73GW7W7W7W7W7W73GW7W73G3HW7W93HW9W7W9W9W9W73GW7W7W73G3H3I3IW9W9W9W93IW93J3JW<3KW<W93KW9W9W93K3L3MW93MW93N3NW<W<W<W<W<3NW<WTWTWT3NWTY%X%Y%TMTMULULUU3LUUUUULUEUL3LTM3LTMUL3LULULULUE3LULUEUETLUE3LTLTLUE3LULUL3LUL3L3MUEUEUIULUI3M3MTLUEUETL3MXNUPT&S9T&3MS9S9S93M3MWQWQWQW@3MW@W@W@W@WQ3MWQWQWQ3MWQ3MWQWQVVWN3MWNWNWNWQWNWNWNW+W+X#X#WEX#X#3JW+3KW+W+W+WE3J3KWEWEWEX#3KX#3KXXWEWE3KW7X#3LX#3LX#X#W9W9W9W<W9W9W93KW9W<W<W<3JW<W<W<W<W<3JW:3JW:W<W<W<W:W<W<3I3JW<W<W:3JW:W:W:W:3JW:W<W<3JW<X$X$W<W<W<W<W<3IW)W)3I3J3JW<W)W)3J3K3LW)3L3MW<W)X$X$W<W<W<W<W<X-W)3KW)W)3KW<W)W<W)W)3KW<W)W<W)W)X-WUWUWU3IWUX-X-WUWUVXVXWUWUWU3HWUWU3HWUWUWU3HWUWUWXWXWXWXY$WXX%UFUFT>3FUFUFUIUIUI3EUIUIUH3EUH3FUHUH3FTHTH3FTHTAV%3FV%V5T+T+T+3FV3T,3FT,XFSASA3FSZSZ3FS=S9S9SHSH3EWQVMVMWQWQVMVM3DX-W)X-X-3DVXVXVXVXX-VXX*X*3C3DVX3DVXVXVX3DVXVXVXVXX*VXW0W0X*W03B3CWUWUUI3CUIU*TYV7TYV7V7V7V7UAT:T:3AT:3ATQTITITDTDTD3A3AV#TITIS=S=3AS4S=3A3B3CS=S=S=3CS<S<XFSBSBSBSBSVS-T#S-S-T#3@S.S.3@S.S.S.T#SYT#T#SYSYSKSKSYSKSKSKSMT#SM3=SMT$SMT$SYSKSKSKSK3;SKS@SKS@SKS@3:S@S@S@SKS@SKS@39SXSXSXSXSX39SX39SXSXSXS1S1S/S/S1S1S/S/S1S1S?S?S?S?36SUW<W<W<W'35VXVXVXVXVXWKWKVXWKVXWKX-VXX-VXTITITD3232S-S-S-S-S-S-S.S-S-S-S.S.30S.31SMSMSM31S.31S.S.313233SMT$T$T$33T$33T$XESKSKXRSQS@S@SQS@S331S3S3S3S331S331SOSOSOSOSOSO3131SG32SGSOSO32SGSGSWSWSW3132SGSWW>VXW>W>W>W>W431W431W4W4W>31W432W?W?WLW?W?31W?W?Y$W?W$31W?W?WCWCU+U+U=U+U+U+U+U=U#U#3.U#U#U#U#3.S7S7S73.S73.XRSNSNSJ3.SJ3.SJSJSJ3.SJSNSN3.SJSNSNS7S73.SJSOSGSO3.SO3.3/SISOSOSO3/SISISI3/S8S83/S8SOS>SOS>3.S>SISISI3.3/3030SWSWSWS>30S>S>30SWS>SWSWSW30SW30S>S>S>30WCWCWCUB30V$V$V$V$V$30V.30V.V.V(V(T=30V(V(30U@T=30T=T=30U@T=U@T=U@T=T=V(U#3/V(3/U#V(V(V(V(3/V(V(V(V(U@3.V(U@U@SN3.SNSOSOSO3.SOSP3.SPSP3.SO3/30S>S>SP30SPS6S6S6SPSPSP3/S6S6S63/SR3/SR30S630SRSRW4WCW4WCU=U=U=3/U=V,V,V,V,U<V,V,U<U<3-T5U<U<T5T53,TGTGTGTGTGTG3,TPTP3,V.TGV.3,V.TG3,TGV.V.T=T=T=SNSNT(T(SD3*SCSDSCSDSCSDSDSDSE3)S6S63)SRSD3)SDSDSDSD3)SDT53)T5T5T5T;T53)T/3)T/T/T83)T8T0T/T/T2T/T/T03(3)T0T0T03)T;T;3)T;3)3*T;T;T;3*T;TGT;3*T;T0T03*3+V.3+T0T0T0T0T0V.V.T0V.3*V.SC3*3+SESCSESESESCSCSC3*SESESE3*3*SSSSSSSESESSSSSESE3)ST3)XDXDXDXD3)XDXDT3T6T3T3T53(T53)T3T33)3*3*3+T73,T7T0T7T0T0T0T03+T0T0T5T5T0T03*T.T0T.T5T.T03)T.T.T5T.T5T.T03(3)UMUM3)UMUM3)UM3*UMT03*T03+T0T03+T0T03+T0UM3+UMUMUMV.V.V.3+V.V.UMUMUMV.UMUMV.V.3)V.3)UMT.T.UMUM3)UMUMUMT.T.3(SSSESEXCX:X?X:X:3'X:XDXD3'XBXBX:XB3'XBXDXD3'XBXDXDXBXBXD3&XB3'V,T5V,T5V,T5V,T5T5T5V,T5T5T.T53$3$XBX:XBV,V,V,T/T43#T4T43#T4T4T4T43#T4T4Y7Y73#3$Y7Y73$Y73$Y7Y7Y7YHYH3$YGYHYH3$3%YHYUYUYUY7Y7YGYGYGY=Y=Y=2Z3#X.X&3#3$X&X&3$X.X&X&Y43$3%Y@Y4Y43%Y@Y@Y@3%Y@Y@Y43%Y4Y43%Y4Y4Y'3%Y'Y'3%Y,3&Y,Y'Y'Y'3&3&Y,3'Y,YH3'YUYUYHYH3'YHY3Y3Y,Y,Y3Y3Y,3&Y,3&Y,Y,3&Y,Y,Y,Y3Y3Y,Y,Y33%Y3Y33%YUYUYUY,Z&Y,Z&Y,3$3%3&3&Z&Y,Y,Z&Z&3&Z&YLYL3&3'YLZ$Z$Z$YLYL3&YLYVYV3&3'YV3'YVYG3'YGYGYGZ&Z$Z&Z&Z&YEZ&YEZ&YEZ&Z&Z$Z$YEYEYEZ$YEYEYE2ZYEYE2Z3#YGYGY=YGY=Y=Y=Y=YNYNYNYN2YYN2YYGYXYXYGYGYXYXYG2XYGYGYXYNYX2XYNYN2XYNYG2XYGYG2XYNYGYGYNYN2XYGYGYGYNYNYGYGYG2WYXYNYNYNYN2VYNYNYN2V2WX.Y=Y=YNYNYN2VYNYG2VYNYNYNYNYN2VX.2VX.YNYNX.X.2VX.YNYGYGYGYN2UX.X.2UX.X.X.YGYGYG2U2UX.2VX.2VYGX.2WX.X.2WX.WIWIVNWIX.X.2V2WX.X&X&X&WHWHWHVYVYVYVNVYWHWGWHWHWGWGVYWG2RW=W=W=WGWGVYWG2QW=W3W3W=W32QW3V=2QV=U>2Q2RU>U>2RV=U>U>U>U>2RU>2RV=U>U>V=V=U>U>2QTETETETLTLTTTTUT2PUTUTTLTLUTTLV?2OTLTLTLTUTL2OV;V;2O2PTUTUUGTUTL2OTLTLUG2OTLTL2OUGTLUGTLTLTL2OUGTU2OTLV;V;TU2OV;V;2OV;UKUK2OUKUPUK2OUKUPUKUP2O2OU$U$U$Y6YIY6YIY6Y6Y62NY:Y:YIYIY@2MY@YIY.Y.2MY.2MY.YI2NY.2NY.Y.2NY'2O2PY.Y.2P2Q2Q2RYI2SY'Y'2S2T2T2UY.Y.2U2VY.Y.Y'Y'2V2WY'2WY'2X2X2Y2ZY,2Z3#Y'3$3$Y,3%Y,3%Y,Y,Y,Y'Y'3%3&3&Y,3'Y,3'3(3)3*Y,Y,3*Y,Y.Y.3*3+Y.Y.YIYI3*Y.YI3+Y.YA3+3,Y,Y,YAY,3+3,YIYI3,3-YIYIY,Y,3-Y,3-3.YIYI3.YIYIYIYIYIYI3.YIYIZ)YIYIZ)Z)3-YI3-YI3.3.YI3/YIZ)Z)3/Z)YIZ)YI3/YI3/YI3030YM31YMYIYI3132YMYM32YM3233YIYI33Y,343535Z&36Z&36Z&37Z&Y,Y,3738Y,Y,Y,38Y,3839YK393:YKYKY,Y,Y,YKY,39YKYK39YKY,YK39YKYKYKYI39YI3:3:Y,3;Y,3;3<3=3>3>3?3@Z)3@3AZ)Z)3A3BZ)Z)3BY,3C3DY,Y,Z#Y,3CZ#Z)Z)Y,Y,Y,Z#Z#Z#Z#3B3BYM3CYMZ)Z)YM3CZ)YM3CYM3CYMYMYMZ)Z)3C3D3DYMYMYM3D3EYMYMZ)YM3EYM3E3FY,3GY,Y,Y,3GY,Y,Z#Z#Z#Z#Z#YMZ#Z#YMYMY,3DZ#Z#Y,3D3EZ#YKYKZ#Z#YKZ#Z#Z#YMZ#YMYMZ#Z#YMYMZ#Z#YMYMZ#Z#3@3AYMY?YM3AY?Y?3AY?Z#Z#3AZ#Z#Z#Z#Y?YM3@3A3B3BY?3C3DYKZ&YKYKZ&Z&3CZ&YKYKZ#YKYKYK3BYKYKYK3B3CZ&Z&YKYK3B3CYKYK3CZ&3D3EYKYK3E3FYKYK3FY-YKYKY-Y-YK3EY-Y-Z&Z&Y-Y-3DZ&Y-Y-Z&Z&Y-Y-Z&Z&Y-Y-Z&Z&Y-Y-Z#3AZ#Z#3A3BZ#Y0Z#Z#Z#3B3BY03CY03CY-Y-Y-3CY-3D3EY-Y-3EY-Y03EY0Y03E3FY0Y03F3GY0Y03GZ#Y?Y?3G3HY?3I3IY03JY0Y?Y?Y?Z'3IZ'Z'Z'Z'Z'YPZ'Z'Z'YPYPY0Y03GY0Z'Z'YPZ'Y0Z'Z'Z'Z'Z'3E3FZ'Z'Z'3FY-Y-3FY03FY0Y0Y0Y-Y-Y-3F3FY0Y0Y03FY0Y0Y0Y-Y-Y0Y0Y-Y-Y0Y0Y-Y-3D3E3E3F3G3HY03H3IY/Y0Y0Y03IY03IY03J3JY0Y+Y+Y03J3K3LZ'Y+Z'Y+Z'Y+Z'3KY0Y03KY/3KY/Y/Y/Y/Y/Y+3KZ&YEZ&3KYEYE3KYEZ&Y<Z&Y<Y<Y<Z&Y<YE3IY<Y<Z&Z&Z&3IZ&Z&Z&Y<YYYYY03HYYYYY/3HYYYY3HYYY<Y<Y/Y/Y<Y<3GY<3GY2Y/Y/3GY<Y2Y2Y<Y<Y23G3GY<3HY<Y<Y<3HY<Y23HY2Y2Y23HY23IY2Y23IY23IY<Y/Y/3I3J3KY/3KY/Y/Y/YEY<Y<Y<3JYEY<Y<YEY<Y<Y<Y<YGY<Y<YGYGY<Y<3GYG3HY<YGYGYG3HY<Y<Y<3HY<Y<Y<Z(Y<Y<Z(Z(Y<Y<3F3GY<Z(3GZ(Y<Y<YRYRYGY<Y<Y<Y<YGY<3EYG3EZ%Z%YGYG3EYGYQYQZ%YQ3D3EYQYQ3EYQYQYQ3EZ%Z%Z%Y<Y<Y<YG3D3EYGYGYGYG3EYGY<Y<Y<3E3EYGYGYGYG3EZ%Z%YGZ%YGYGZ%Z%YGYGYG3CYQYQZ%YQZ%YQYQYQYQZ%YQYQ3AYQZ%Z%WJWJ3@X.X.X.Z%Z%Y)Y)3?3@Y)Y)WJ3@WJWJX.X.3@X.VTVTVT3@VTVT3@VQVT3@VQVQ3@VQVQVQ3@X(3AX(W3W33AX'W3W33AX'W3W%W%W%3@3AWUWU3AWUWUWUW%W%W%WUWUX,WU3@X,X,3@X,WUWUWU3@U>TTU>3@U>3@U>TTTETETTTTTTTLTLTLTUTUTU3>TUTUTU3>3>U0U1U0TUTU3>3?TUTUTU3?TUV;3?V;TUTU3?3@TU3@3AUP3AU0TLU03AU03BU03BU53CU5TLU3TLTLU5U5TL3BTL3BTLTLUPUP3BUP3BUPUPUPU9U9U93B3B3C3D3EV;UP3EUP3EV;3FV;3F3G3H3IV;V;3I3J3JUPUPUPYB3J3KY>YBYBY>3KYBYB3KY>YBYBY>Y>Y>3JY>3K3KYI3LYBYBYIYBYBY>YBY>YBY>YBY>YBYBYBY>YBYBYB3HYB3H3IYBYB3IYI3JYBYIYI3JYB3J3KYBYBYIYBYBYB3J3KYIYIYIYMYIYIYMYM3JYMYIYIYI3JYMYM3JYM3JYM3KYMYIYIYI3KYIYMYIYI3J3KYMYMZ'YPZ'Z'Z'YPZ'3JYPYP3JYPZ'3JZ'Z'YPYP3J3KYPYJYPYJZ'3JZ'Z'3JYJZ'YJZ'3JYP3K3KY+3LY+YP3LYPYPY+Y+YPY+Y+3KY+3LYJYJ3LYWY+Y+3LY+Y+Y+3L3M3MYW3NYWYW3NYWYWY+Y+3NYSY+3NYSYS3NYSYSYSYSYSYWYSYSYS3M3NYSYSY*Y*Y/Y/3MY/YT3MYTYT3MY/YTYTYTYTY+Y+Y/Y/YT3LY/Y/3LY/3L3M3NYTYTYTY*Y*Y/Y/Y/3MY/Y/3MY/YT3MYTYTYTY/YTYTY/Y/YT3LY/Y/3LY/YTYTYT3LY*3LY*3MY*3MY*Y*Y9Y9Y*Y93LWZWZWZWZX/3LX/Y9X/X/X/X/X/Y93KX/X/3K3LX/X/3LX/Y9Y9Y93LX#X#Y9X#WZWZWZVWVWYGVW3JYGYGYGVWX/X/3IVW3IVWX#X#3IVWX#X#VWVW3IVWX/X/VWX/3HVWX/X#VWX#X#X#VWVW3GVWVWVW3GVWWSWSVS3GWSWS3GWSVSVSX#X#VSVS3FVSWSWS3FWSVSWSVS3F3FWSVSWSVS3FVSVSWS3FWS3GWSWSVS3GWSWS3GWSVS3GVSVS3GWSVSVSVNVNWP3G3GVNVNVNVNVN3G3H3HWY3IWYVNVN3I3JW#W#3J3KW#W#3KW#3K3LW#W#VNVN3L3M3MWYWYWYVNWYWYWY3L3MW,W,WYWY3M3N3N3OWYWY3O3PW,W,WYW,3PW,WYWYWY3PW,3PW,W,3PW,W,W,WYWY3P3QWY3QWYWYW,3Q3R3S3SWYWY3T3T3UW#W#3UW,W#W#W#W#W,W,W,3T3U3V3V3WW#3XW,W,3XW,WSW,3XW,3XW,WSWSW,W,3XW,3XWYWYWY3X3YWYWYWYWY3YWYWYWYWY3Y3YW#WY3ZW#W#3Z4#4#4$4%W#4%4&W#W#W#4&W#W#4&4'W#W#VNVN4'4(VNVN4(4)WUWUWU4)WUWUWUWM4(4)4*WMWU4*WUWM4*WMWMWMWM4*WTWTWMWMWM4*4*4+WTWT4+WTWTWTWU4+WUWUWUWM4+WM4+WUWMWMWUWU4+X+WMWMWM4+WT4+WTWT4+WTWTWT4+UYU>UYU>UYU>4+4+4,U>UYUYUYU>UYU>U>V:V:U>U>4*4+U>U>V:V:4*4+V:V:4+4,4-UY4-TTTTTTUYTTUYTT4,TTUYTT4,U/U/U/4,U/U/U/UU4,UUUU4,TT4-TT4-TLTLTLTL4-TLTLTL4-TLU:4-UPU:UPTL4-TLUPTLUP4-UPUPUP4-UPUPUP4-4.TLUP4.UP4.UPTLUPYBYB4.YBYBYBS:S:YBYBYB4-YB4-S:S:S:S:S:4-4-4.S:4/S0S04/S04/S0S:S0S0T'S0S0S0T'S0T'S0S0S0T'S0T'T'T'T'T&T'T&4*Y9Y9Y9Y9Y94*Y9Y*4*Y*Y*Y*Y9Y*XVY9Y9Y94)W-W-4)W-4)4*WFWFY9Y9W(W(Y9Y94)Y9Y9Y9Y94)W(4)W(W(Y9W(W(W(W(W(4(W(4(WFWFWFVZ4(VZVZ4(4)VZVZVZVZVZ4)VZVZ4)W(W6VZW6W6VZ4(W6W6W6W6W64(W6W64(4)W64)W64*VZ4*4+W(4+W(W6W(4+4,VO4-W(W(4-W(W6W6W.4-4-W6W6W6W6W6W6W/4,W/W/VOW6VOW64,Y9Y9W(W(4+Y9W(W(Y9Y9Y94+W(4+W(W(W(VU4+VUY9Y94+Y9Y9Y9W(4+Y9Y9VUVU4*VUVUVUY9Y9VU4*Y9Y94*VUX#X#4*X#VUX#VU4*X#X#VUVUX#X#VUX#4(X#VUX#4(X#X#X#VU4(VU4)4)X#4*X#X#X#VUX#4)X#VUVUX#X#VU4)VUX#VUVUVUX#VUVUVUX#VUX#VU4&4'VU4'X#4(X#X#VSX#X#VSVS4'4(VSVS4(4)4)4*X#VSVSVSVSW7VSVSW7W74(WS4)4*X#W7X#X#4)W,4*4+4+W7W7W7W7W74+W9W7W7W9W9W74*W9W9W9W9W7W9W7W7W74)4)4*W7W74*4+4,W9W7W9W9W94+W9W9W9W94+W9W9W94+W9W9W<W<4+W<W<W<W9W<4*W<4+W9W<W<4+W<W9W9W94+W<W<4+W<W9W9W94+W94+W9W<W9W<W<W<W9W<W<W<WTWTWTX%TLTL4(TLUEUEULUETMTMTM4'TM4'TM4(UETLUE4(UE4(UEUETLTL4(TLULUL4(UI4(4)UEUETLTLUE4)UIULUIULTLTL4(UETL4(UPUPS9S9T&S9S94'S9WQ4'WQWQWQ4'4(W@VU4(WQWQWQWQVV4(VV4(VVWQVVVVWNWNWNW+WEW+4'W+4'W+W+W+4'W+WE4'WEWEWE4'W+W+W+4'W+4(WEW7W74(W9W9W94(W94(W9X#W9W9W9W94(W9W<4(W<W<W<W<4(W<4(W<W<W<4(W<W<4(W:W<W:4(WUW:W:W:W:4(W<W<4(W<W)W<4(W<W<W<4(W<W<W)W)W<W)W)W<W)W)W<W<4&W)4&4'W)W)W)W)4'W)W<4'W<W<4'W)W<W)W<W<W)W)W<W<W)W)4%4&4'4(X-WUX-4(WUWU4(4)WUWU4)WUWUWU4)4*UFUF4*UIULUL4*UIUHTH4*TH4*THTHTHUHTHTHTHTHTHTA4)V5V<V54)4)4*4+4,V3V3V3T,SA4+SASZSZSZS=4+WQWQ4+WQW)W)W)X-4*X*VXVXX*X*VX4*X*X*4*VXX*X*4*4+VXX*4+X*WU4+4,WU4,W14-4.4.U*UIU*T:T:TI4.TQTQTITI4-TITDTIV#V#TITIS4S4S44,S=S=4,S4S44,S=S=S4S=S=S=S=S=S5S54*4+S.S.S-S.4+S.SMT$SMT$S@4*S@S@SKS@SKS@4)SXSXSXS@SX4)SXS@4)SXS@4)SUSUSUX-VXX-VXTDTDTD4(S-S-SVS-S.SM4'SM4'SM4(SMSMT$SMT$S.SMS.S.SMSM4&4'SM4'4(4)S.SMS.S.T$T$T$4(T$4(T$T$S3S3S34(S3S3S34(SFSFSOSFSO4'SOSGSGSG4'SG4'SGSOSGSOSOSOSGSGSGSG4&4&SW4'SWW>W>W4W4W>W>W4W>W>W>4%4&4&4'W4W4W?W$W?W?W$W?4&W$U#U#T-4&U#U#V(U#S7S7SNS7S7S7S7SNSNSJSNSJSJ3ZSJSJ3ZSJ4#4$SJSJSNSN4#4$4%SJ4%SG4&SGSGSGSG4&SO4&4'SISO4'SO4(SI4(SISI4(S8SOS8SGSG4(SISISISI4(4(S8S84)S>4)S>S>SGSWSGSWSWSWS>4(SWSW4(SW4(SWS>SWSWS>S>S>WLWC4'WCUBV$V$V$V$4&V$TPV.T-V.V.V(V(4%4&V(V(4&4'4'4(T=T=T=4(T=T=V(U#V(V(U#U#U#4'V(V(U@4'V(V(4'V(SNSOSNSO4&SOSPSO4&SOSPSPSOSOSPSOSPSPSP4%SOSOSPSOS>S>SP4$SP4$SPSPS6S64$S64$S6SR4%SR4%SRSRS6S64%S6U=4%V,V,4%T1T1T5U<U<U<4%TGTG4%TGTPTPTP4%TGTGV.V.TG4$TGV.4$SPSDSDSESDSESES64#SRS6SD4#SDSDSDSD4#SE4#T1T5T5T04#T0T0T8T8T/T8T8T0T8T0T/3YT/T/3YT0T/T0T0T0T03YT;T;T03YT03YT0T03YT;T;T;3YTGT;TG3Y3ZT;4#4#V.V.V.4#V.V.V.T;4#T0T04#V.V.V.SCSC4#SESCSCSC4#SCSESESESESE3Z4#SE4#SE4$SESTSTSTX;X;X;XD3Z4#XDXDT3T34#T34#4$T5T54$T3T54%T3T34%T3T74%T7T7T0T04%T0T7T0T7T04$4%T.T.4%T0T.T.T04%T.T.4%V.4&UMT0UMT0UMV.V.4%4&T0UM4&UM4&UMUMUMT0T0T04&T04&T0T04&T0T.4'T0T0T0UMUMUM4&UMV.V.4&4'V.V.4'V.T0T0T.T.4&UMT.UM4&SSSESSX<X<XDX<XDXD4%XDX:XBX:XBXB4$XBXBXDXD4$4%4%XBXBXBT54%T5T5X:XBX:XB4$4%T4T44%4&T4T4T44&T4T4YU4&YUYU4&4'YU4(Y7Y74(Y74(4)Y7Y7YHYGYGYGYHYHYGYGYHYHYGYGX.4&X.X.4&X.X&X&X.X.4&4'X.X.X&X&X.X.X&4&Y44&Y@Y@Y44&Y@Y@Y44&Y@Y@Y@Y@4&Y@Y44&Y4Y4Y@Y@4&Y@Y'4&Y'Y'Y,Y,Y'Y,Y'Y,Y'Y,4$Y'Y,Y,Y'Y,4$Y,4$Y,Y,Y,YHYUYUYUYHYH4#4$Y3Y3Y34$Y,4$Y,Y,4$Y,Y,Y,4$YUY34%Y3YUY3Y3Y,Z&Y,Z&Y,Y,Y,4#4#Z&4$Z&4$Z&Y,Y,Z&Z&4$Z&4$4%Z$Z$YLYLZ$Z$YLYLZ$Z$YL4#YLYL4#YV4$YVYVYGYVYVYGYG4#YGYEYGYEYEY=Y=YGYGY=Y=YGYGY=YNY=Y=YGYGYGYXYXYXYGYXYXYNYXYXYNYN3TYNYGY=YGYGY=Y=YGYGYNYGYGYGYGYGYGYNYXYNYNYNYNX.3OX.YN3OYNX.YNYNYN3OYNYN3O3PYNYN3P3Q3QX.YNYNX.X.3QX.3QX.X.X.YG3QYGYGYG3QYG3RYGYG3RX.3RX.X.X.3R3SYGYG3SYGX.X.3SX.WOWOX.3SX.X.3S3TX&X&3T3UW=W=W=W=W=3U3UW3W3W3V=V=V=3UV=V=3UV=V=V=V=3UV=V=3UV=V=U>V=U>V=V=3T3UU>TETETEUT3TUTUTV?V?3T3UUGUG3UUGV;V9V;3UV93U3VV;UGUGTLTLTUTUUGUG3TUG3UTLTL3UTLTL3UTU3VTLV;V;TUTUV;V;3UTUUKUK3U3VUPUPUP3VUK3VUPUPU-U$U$U$Y6Y6Y6Y:Y@Y@Y@YIYIY.YI3SYI3SYIYIYIY.YIYIY.Y'Y.Y.Y'Y'3QY'Y.Y'Y.Y.3PY.Y.Y.Y.3P3Q3R3R3SYI3TY.3TYIYIY.Y.3T3UYI3UYIYI3UY'Y.Y.3U3VY.Y.Y'Y'3V3W3WY'Y.Y.3WY'Y.3XY'Y'3X3Y3Y3ZY.Y.3Z4#Y.Y.Y'Y'Y'4#4#4$Y'4%Y'Y'4%4&Y'Y'4&Y,Y,Y,4&Y,Y'4&Y'Y'Y'4&Y'Y'4&4'4(Y,4(Y,Y,Y,4(Y,Y,Y,Y'4(4)4*Y'Y'4*4+Y'4+Y'4,4,4-4.4/4/Y,40Y,Y.40414242Y,Y'434344Y.Y.Y'44Y.Y.Y,Y,44Y,YI44YIYI4445YIYI4546YIY.Y.Y.YIYIY.YAY.45YAYA45YAY.45464747YA4849YAYA49YA49Y,4:Y,Y,Y,4:4;YI4;YIYI4;4<YIYI4<Y,YIYIYIYIYIZ)Z)Z)Z)4;YIYIYI4;YI4;YIYI4;4<4=4>4>YIYIYIZ)Z)4>4?Z)Z)YIYIYI4>YMYMYIYMYI4>4>YMYMYMYMYM4>YMYI4>4?YMYIYMYMYM4>YMYMYMY,Y,YIYIY,Y,YI4=Y,Y,4=Y,YI4=4>4?4?Y,Y,Y,4?Z&4@Z&Y,4@Y,4AY,4A4BZ&Y,4BY,Y,Y,Y,YKYKY,YK4AYKY,Y,Y,4A4A4BYKYK4BYKYKYK4BY,4CY,Y,4C4D4EY,Y,Y,YKYKYKY,Y,Y,YKYKYK4B4C4DY,4DY,Y,Y,YIY,4DY,4DY,4EY,4EY,4F4GY,Y,4GY,4G4HZ)Z)4H4IZ)Z)Y,Y,Y,4IY,Y,4IY,4IZ)Z)Z)Z)4IZ)4J4J4KZ)4LY,Y,4LZ)Y,Y,4LZ)Y,Y,4LY,Z)4LZ)Z)4LZ#4MZ#Z)4MZ)4NZ#Z#4NYMZ)Z)Z)YM4MYMYMYM4M4NYMZ)Z)4N4OYM4O4PYMYMZ)4PZ)Z)4PYMYMYM4PZ)YMYMYMZ)YMYMYMYM4OYM4O4PYMYMY,4PY,4Q4Q4RZ#Z#Z#Z#4RZ#Y,Z#Z#Z#4QZ#Y,Y,Y,Y,4Q4RY,Y,Y,4RZ#Z#YMY?Z#Z#Y?4QYM4QYM4RY?Y?4RY?Z#Z#4RZ#YM4RYMYMYMYMYMZ'YMYMZ'4Q4QY?4R4SYM4SY?Y?4SY?Y?Y?Z&Z&YKYKYKYK4RYKYKYK4R4SYKYK4SYKZ&Z&4S4TZ&Z&YK4TZ&Z&4T4UYK4UYKYK4UZ&4V4WYKYKYK4W4WYK4X4YYKYKY-Y-YKY-4XY-Z&Z&Y-Y-Z#4WZ#Z#4W4X4Y4Z4ZZ#Y0Y0Z#4Z5#Y0Z#Y0Y0Y0Z#Y0Y0Y04YY-Z#Y-4YY-Z#4ZZ#4ZZ#5#5#5$Y0Y0Y-Y-Y05$5$5%Y0Y0Y-5%Y0Y05%5&Y0Y05&5'Y0Y05'5(Y0Y0Z#Z#Z#5(Z#Y?5(Y?Y?Y0Y?Y?Y?Y?Y?Z'Y0Y05&Y05&Y0Z'Z'Y?5&Z'Z'Y0Y05&Y0Z'5&Z'YP5&Z'YPYPZ'Z'YP5&Y0Y05&Y0Y-Y-5&Y-Y-Y0Y0Y0Y-Y-5%Y05%5&Y0Y0Y0Y-Y0Y0Y-Y-Y0Y0Y-5$Y-5%5%YYYYYY5%5&5'Y0YYYY5'YYY0Y/5'Y/Y05'Y0Y/Y0Y0Y0Y+Y0Y0Y05&5&Y+Y+Y+Y0Y05&Y0Y0Y05&Y0Y+Y/Y+5&Y/Y/5&Y/Z'Z'Z'Y+Y05%Y0Y0Y0Y/Y/Y/Y+Y/5$Y/Z&YEZ&Z&YEYEZ&5#YEYE5#5$Z&Z&Z&Y<Y0YY5#Y/Y/5#Y/Y/5#YYY/Y/5#5$Y2Y2Y2Y2Y/5$Y25$Y25%Y2Y<Y2Y2Y2Y<Y2Y<Y2Y<Y2Y2Y2Y<4Z5#Y25#Y2Y2Y25#Y25$Y25$Y2Y2Y2Y2Y25$Y/5$Y/Y/Y<Y<Y<5$Y<Y<5$Y/Y/5$Y/Y/Y<5$Y/Y/YEYEY<Y<YGYG5#YGY<5#Y<Y<5#5$Y<Y<Y<YRYRYR5#5$Z(Z(5$5%Z(Z(5%Z(Z(Z(5%YGY<YGYGYGZ%Z%YGYG5$YGYGYGYQYQYGYGYQYQYGYGYQYG4YZ%Z%Z%Y<Y<YGYGY<YGYGYG4WYG4X4YY<Y<Y<4YY<YG4YYGYGYG4YYGYGYGYQYQYQYQ4XYQYNX.X.X.Z%Z%Y)Y)4VY)Y)Y)X.4VWJWJX.X.X.4VVTVT4V4WVTVTVQVQVTVTVQ4VVTVT4VVQX(X(4VX(4VX(X(X(X'4VX'X'4VX'X'X'WU4VWUWU4V4WWUWUW%W%4W4XWUX,WU4XX,X,4XX,WUX+X+X+U>TT4WTT4WTTU>TTTUTU4WTUTUTUTU4WTL4WTLTLTUTU4WTUTUTU4WTUTU4W4XV;4X4YV;V;TUTUTU4YTUTU4Y4Z4ZV;TUV;TUTU4ZUPTLU0TLU0TLU0TLU0TLU0TLU0TLU5TL4W4WU5U5TLTLU4TL4WTL4WTLTLUPUP4WUP4WUPUPUPU9U9U9UPU94VU9U9UPUP4VUPU9U9UPUPU9UPUPUPV;UPV;4T4TV;4UV;4UV;4VV;V;4VV;V;UPUP4VUPV;V;UPUP4UUPUPUPV;V;V;4UV;V;4UUP4UUPUPUPYBYB4UY>4UY>Y>Y>YBYBY>Y>YBYBY>Y>YBYB4SYB4SYBYBYBYBYI4SYI4S4TYBYBYBYB4TYBY(4TY(Y(4TYIYBYBYIYI4T4U4UYIYBYBYBYIYBYBYIYI4T4UYIYI4U4VYI4VYIYIYMYMYIYIYM4UYIYIYI4UYIYIYMYMYIYIYIYM4TYM4TYMYIYMYIYIYIYMYM4SYM4T4TYM4UYMYPYPZ'YPYPYPZ'YP4SYPZ'YPZ'YPZ'Z'YPYP4RYPZ'4RZ'Z'Z'YPZ'4RZ'Y+YPYPYPYPYP4QY+Y+YPY+4PY+Y+Y+YP4PYPY+Y+Y+Y+YTY+YTY+Y+YJYJYJYWYJY+Y+Y+YWY+YWYWY+Y+YWY+YJYWYJYWYJYWYJYWYWYS4H4IY+Y+YS4IY+YSYSYSYSY+YSYSYSYSY*Y*YSYSY*Y*4EY/4F4GYT4GYTY/4GY/Y/Y/Y/Y/YT4GY/Y/4GY/Y/Y/Y/4GY/Y/4GYTY/4GYTYTY/Y/Y/4GY/Y/4GY/YT4GYTYTY/Y/YTYTY/Y/YTYTYTY9Y9Y94DY94EY9Y*Y9Y9Y9Y*4DY*4EYGYGYG4EX/X/Y9X/Y94DY9Y94DY9Y9Y9Y9X/Y9Y9X/X/4CX/Y9X#4C4DVWYGVWVWVWVW4CVWVWVW4C4D4DVWX#X#VWVW4D4EX/VW4EVWVWVWX#X#VWVW4DVW4DWSVSVSWSWSVSVSVSVS4CVS4CWS4DWSWSWSVSWS4CWSVSWSVSWSVS4CWSWSWSWYWS4BWSWSWSWSVSVSWSWSVS4AVS4AVS4BWSWS4BWSVNVN4B4CWPVNVNVNVN4BVN4C4C4DWYWYVNVNVN4D4DWYWYWYVNVNW#W#VNVNW#W#W#W#W#4BW#W#4B4CW#W#WY4CW#4CW#W#VNVN4C4DVNWYVNWY4CWYWYWY4CWYWYWYWYWYWY4CWYWY4CWY4C4DW,W,4D4EW,W,WYWY4E4FWY4FW,W,4F4GW,W,4G4HW,W,WYW,W,W,WYWYWYW,WY4FW,W,4FW,W,W,WYW,W,W,WYWYW,WY4D4EWYWYW,4E4F4GW,WY4G4HWYWY4HWY4HWYWYWYWYWY4H4IW,W,W,4IW,W,4I4JW,W,W#W#WYWY4I4JW#4JW#W#4JW#W#W#4JWY4KW#4KW#4LW#4L4M4N4OW,W,WSWSWSW,WSW,4M4NWSWSW,W,W,4NW#4NWYWYWY4NWYWYW#4N4O4PWYWY4PWYWY4P4QW#W#W#W#4Q4Q4RWYWYW#W#4R4SW#W#4S4TWYWYWY4TWYWY4TWY4TWYW#W#4T4U4V4W4W4XW#W#4X4YW#4ZWY4Z5#W#5#W#W#W#W#5#W#W#5#W#W#W#W#5#W#W#5#W#W#W#WUWU5#5$WUWUWU5$WUWM5$WMWU5$WMWMWU5$WUWMWUWU5$WMWMWMWT5$WM5$WTWTWM5$5%5&WMWMWTWTWMWT5%5&WUX+WU5&WU5&WMWMWUWU5&WMWUWUWUX+WMWT5%WTWM5%WTWTWM5%5&WTU>UYU>UYUYUY5%UYU>5%U>U>5%UYUYUY5%5&V:V:5&V:V:V:U>U>V:5&U>U>5&5'U>5'V:UY5'UYUYUY5'UYU/U/5'5(5)5*UYTTUYTT5)5*U/U/5*5+U/U/5+5,UU5-TTTT5-TT5-TTUUUU5-TLTTTLUPUPTLUPTLTLU:U:U:UPU:U:TL5*UPUPTLUPUPUPTLUP5)UPTLUPTLTLUPUP5(UPTLTLTL5(TL5(TLTL5(YBY>YBYBYB5(YBYBS:5(S:5(S:S:S:S:S0S:5(S0S05(S0S:S0S:S:S0S05'S05'S0S:S0Y9Y9Y*Y*Y9Y9Y*Y*Y*Y9Y*Y*Y9Y9Y9Y*W-W-5#5$WF5$WFWFW-W-WFWFY9Y95#W(Y95#W(W(Y9Y9W(Y94ZW(W(W(W-4ZWFWF4Z5#VZVZ5#5$VZVZ5$5%VZW(VZVZVZ5%VZVZ5%W(VZ5%VZW6W6W6W6W/5$5%W/W/W6W6W6VOW6W/5$W/W6W/W6W6VZW(VZW(VZVZ4Z5#W65#W6W6W6W(VOVOW(W(VO4ZVO4ZVOVO4Z5#VOVO5#W65$W6W.5$S9W6W6W/5$W/5$VO5%VOY9Y9Y9W(Y9Y9W(5$W(W(W(5$W(5$VUVUY9Y95$Y9Y95$VUVUW(VUW(VUVU5#VUVU5#VUVUVU5#X#5$X#X#X#VUX#VUX#VUX#VUVU4Z5#VUVUVU5#VU5#VUVUVUX#5#X#5#X#VUX#VUVUVU5#5#5$VUVU5$5%VU5&VUVU5&VUX#X#5&X#VUX#VU5&VSVSX#5&VSVS5&X#VSVSX#5&VSVS5&VSX#5&X#X#5&VSVSVSWSWSW7WSW75%W7W75%W7W7W7W,W,5%W,W75%W7W75%W,5&W7W7W75&W75&W95'W95'W95(W9W7W9W7W9W75'W7W75'W9W7W9W7W7W75'W7W7W75'W75'5(5)5)W95*W9W9W<W95*W95*W9W9W9W<5*W<W9W<W9W<W9W<W9W95(W<W9W<W95(W95)W<W<5)W<W9W95)5*5*W<W9W<TLTL5*5+TMTMULTMULUL5*UL5*ULTMUL5*TL5+TL5+TL5,5-TLTLUETLUI5,UIUI5,TLUE5-TLTL5-TLUE5-UE5.TLTL5.UETL5.UPUPS9S9S9WQ5-WQWQWQVU5-W@VU5-X#VUVUW@5-WQWQWQWQWQVVWQVVWQVVW+WEW+WEW+WEW+5*W+5*W+5+5+WE5,WEWEWE5,W+5,W+W+W+W+W+W+WEX#W9X#W9W9W95*W95*W9X#X#W9W9W9W<W9W9W9W<W<W<W<5(W<5(W<W:W<W:W<5(W:W:5(W:WUWUW:5(5(5)W<W<W<W<W)W<W<W<W<W)W)W)W<W)W<W<W)W<W<W<W)W)W<W)W)W)W)W)W<W<W<4ZW<W<4ZW)W<W)W)W)W)4Z4ZW<5#W<W)5#W)W)5#W<5$W<WUWU5$5%WUWU5%5&WUWU5&5'WUWU5'WUWUWU5'WX5'WUWXWUT>T>T>5'5'5(UIUIUHTHUHTHUHTHUHTH5&THTATAV<V<V5V5T+T+T+5%T+T+5%UCUCU?U?U?5$V1V1V1SASZ5$SZSZSZS=S=WQWQWQVMX-X-4ZX-X*4ZVX5#X*5#5$VXVX5$VX5%X*X*5%X*VX5%VXVXWU5%WUWU5%5&5'5(5(W1W1W1W1W1WUWUW1W1WUWUUIUIUIU*T:T:TITITD5$TD5%S4S45%S4S=S4S4S4S45$S4S4T#T#S.S.T#T#S.S.S-S-S-S.S@4YS@S@4YSX4ZSXS@4ZS@S@4Z5#S@S@S?S?S?SUTDTI4ZTIS.SMS.SMS.SMS.SMS.SMS.S.4WSMS.4XSMSM4XSM4XT$SMT$SM4XSMSM4XT$T$T$T$4XT$4YT$4YT$4Z4Z5#SJSJS3S35#5$SO5$SOSGSGSG5$SGSO5$SOSOSG5$SGSWSGSGSGSW5#SWSWSWW>W>5#5$W>W>5$5%5%WVWVWVWVWV5%5&W$5&W?W?5&U#5'U#SJS75'S7SNSNSJSJSJSJSNSJSJSJSJSNS75$S75%5%5&SJSJS7SJSJSJSOSG5%5&5&SGSOSGSGSGSISGSOSO5%SISO5%SOSISOSI5%SI5%SISOSOSISISIS8SO5$SOS8SGSGSG5$SIS>SIS>5#5$S8S8S85$S8S85$S>S>S>SWSWS>5$SWSW5$SWS>S>5$SWWLWCWCWCV$5#V$TPT=V(V(V(V(V(4ZV(T=V(T=4ZV(U@U@U@V(4YT=T=4YT=T=T=4YU@T=T=U#V(V(V(V(V(U@U@V(V(U@U@4VSOSPSPSOSPSPSPSP4USPSPS>S>SP4U4US6SPSPS6S64US64US6SRS6S6S6SR4USR4USRSR4US64V4WU=V,V,V,4VT1T1T1U<4VTGTGTGTG4VTGTPTP4VTPTGTGTG4V4VSPSDSPS6S6S64VSDSDSD4V4VSESESET1T1T5T1T0T;T0T0T/4TT/T/4TT0T/T0T0T0T04TT0T;T04TT04TT0T04TT;4UT;4UTGT;TGT;T;T;4UV.V.4UV.4UV.T0T0T04UT0V.T0T04U4VT;T;4V4WT04WV.V.SCSCSCSESCSCSC4VSE4VSSSS4VSSSSSSSESE4VSS4VSSSSSSX;4VXDXD4VXDXDXDT3T3T5T3T54UT5T5T3T34UT5T3T3T54U4U4VT5T5T3T34VT5T0T0T7T0T0T04U4VT04VT0T.4V4WT.4XT0T0T.T.4WT.T.T.T0T04WV.4WUMUMUMUMV.UM4WV.V.4WV.T0T0T04W4WUMT0UMT04WT0T0T04WT04XT0T04XT0T0T0T.4XUMUM4XUMV.V.V.4XV.V.4XV.4XUMUMUMUMUMT.4XSESSSE4XXDXD4X4YXB4YXBXBXDXD4Y4ZXDXD4ZXBXB4ZXBXB4ZT.T5T54Z5#T4T4T/T/T4T4T/4ZT4T44ZT/T4T4T/4ZT4T4YUY7YU4ZY7Y7YUYUY7Y74YY7YU4YYUYU4YY7YUYUYUYUYUY7YU4XY7Y7X.X.X.4XX.X.4X4YX&4YX&X&4YX&X&X&4Y4ZX&X&Y4Y44Z5#5#5$5%Y@5%5&Y@Y@Y@Y@5&5'5'Y4Y4Y4Y@Y@5'5(Y,Y,5(Y,Y'Y'Y,Y,5'Y,5(Y,5(Y,5)Y,YHYH5)5*YHYH5*YHY3Y3Y,Y,Y35)Y,Y,5)Y,Y,Y,YUYUY3YUY3YUY35(Y,Y,Y,Z&Y,Z&Y,Z&5&Z&Z&Z&Y,Z&Y,5&Y,5&Y,Z&YLYLZ$Z$YLYLZ$5%YV5%YLYLYVYV5%YV5%YLYLYL5%5&5'YG5'5(YXYNYNX.X.X.YN5'YNX.YNYNYN5'YNYN5'5(YNYN5(YNYNYN5(5)5)X.5*X.X.X.YNYNX.X.5)X.YNYN5)X.5)5*YGYGYGYGYG5*YG5*YGX.YGYGYG5*5*X.X.X.YG5*X.X.YGYGX.YGYGYGX.5)X.X.WO5)X.X.X.X&5(5)X&X&5)X&X&X&WGWGW=5)5)WGW=W=W35)W3W3W=W=W=W3V=V=V=5(V=V=5(V=V=V=V=5(V=V=5(5)V=V=V=5)V=V=5)V=5)TLUT5*5*5+V?TL5+TLTLTL5+UG5,5-5-V9V;5.5.V;V;V;5.5/V;V;UGUG5/UG5/50TLTLTLUGTL50UGUG50TU50TLTLTL5051TUTUUKUKUK51UKUK51UKUPUKUPUKUKUK50UKY.Y.YI50YI50YIYIY.Y'Y.50Y'Y'Y.Y.Y.Y.5/505051YIYI51YIYIYIY.Y.5152Y.Y.52Y.5253YI54Y.Y.Y.545455YIYI55Y.56Y.56Y.YIYIY'Y'56Y'Y'Y'56575758Y.Y.Y'Y'5859Y'Y.595:Y'Y'Y.Y'Y'Y'Y'Y.Y.Y'Y.Y.57Y.Y.Y.Y.Y'Y.57Y.57Y.Y.Y'Y'57Y.Y'57Y.Y.57Y'5859Y'Y'Y,Y,Y'58Y'Y'Y,Y,Y'Y,Y'57Y'Y'Y'57Y,Y,5758Y,Y,Y'Y'Y,Y,Y,Y,57Y,Y'Y,Y'Y'Y,56Y'57Y'Y'Y'57Y'5758Y,Y'Y,Y,Y,Y,Y,57Y,57Y,Y,Y,Y'57Y'Y'5758Y,Y,58Y,Y,Y,58Y.Y.Y.Y'58Y.59Y'Y'Y'59Y'59Y'5:Y'5:Y'Y'Y,Y,5:Y,Y'Y'Y'5:Y,Y,5:Y,5:5;Y,Y,5;Y,5<Y,5<Y'5=Y'Y.5=5>5?5?Y'Y'Y'5?Y'5@5A5A5BY'5C5C5DY.5EY'Y'5EY'5E5FY'Y,Y,Y,Y.Y,Y.Y.YIYIY.Y.YI5DY.Y.5DY.Y.5DYIYIYIY.YIY.Y.YAY.5CYAYA5CYAY.Y.Y.5CYI5CYIYI5C5DYIYI5DYAYAYAYAYA5D5EYAYAYA5EYAYA5EYIYAYA5E5F5FY,YAY,YI5FYI5GY,Y,5GY,5GY,YIYI5G5H5IYI5I5JYIYIY,Y,5J5KZ)Z)YIYIYI5JZ)Z)Z)5JYIYI5J5K5LZ)5L5MYIYI5MZ)Z)5NZ)YI5N5O5O5PYIYIZ)Z)YIYIZ)Z)YIYIYIYIYMYMYIYMYI5MZ)Z)YMYMYMYM5LYMYIYI5L5MYIYMYIYI5LYMYMYMY,5LYIYIY,Y,5LY,YI5L5M5NYIYI5NY,5NY,Y,Y,5NY,Y,Y,Y,Z&5NZ&5NZ&5OZ&Y,Z&5OZ&5OZ&Y,Y,Y,5OY,5PY,Y,Y,Z&5OZ&5PZ&5PYKYKYKY,Y,Y,5PY,Y,YKYKY,Y,YKYKY,YKYKYKY,Y,5MY,YKY,YKYKY,5L5MZ&Y,5MY,5N5NZ&Z&Z&YIYIYI5NYI5N5OY,YI5OYI5P5P5Q5RY,YIYIYI5RYI5RYIYIYIY,5RY,5RY,YIY,5RY,YI5SY,Y,5SY,Y,Y,Y,5S5SZ)Z)Z)5S5TZ)Z)5T5UZ)Z)Z)5UZ)Z)Y,Y,Y,5UY,Y,5UY,5U5VZ)Z)Z)Y,Z)Z)5UZ)Z)Z)Y,Y,5UY,Y,Y,5UY,Z)Y,Z)Z)Y,Z)Z)Z)5S5TZ)Z)Y,Y,Z)Y,Y,Y,Z)5SY,Y,Z#Z#5RZ#5SZ#Z)Z#Z)5S5SZ#5TYZZ#Z#Z#YMZ)Z)Z)YMZ)Z)YMYMZ)Z)YMZ)Z)Z)Z)YMZ)Z)Z)5O5OZ)5P5QZ)YM5QYMZ)Z)Z)5Q5QYM5RYMYM5RYMYMZ)5RYMYMZ)Z)Z)5RZ)YM5RYMY,Y,Y,5R5RZ#Z#Z#Y,Y,Z#Z#5QZ#Z#Z#Y,Z#Y,5QY,5QY,Z#Y,Y,Y,5QY,Y,5QZ#Y,Y,Y,Z#Y?Z#Y?Y?YMYMYMY?5NY?5O5PY?Y?5PY?Z#Z#Y?Y?YMYMYM5OY?Y?Z'5O5OY?Y?Y?5O5PYMYMY?Y?5P5QYMYM5QYM5QY?5R5SYKYKZ#YKYKYKYKZ#YKYKZ#5QYKYK5QYKZ&Z&YKYKZ&YKYKYKZ&Z&YK5OZ&Z&5O5PZ&Z&5PZ&YK5PYKYK5PZ&YK5QYK5QYKYKZ&Z&5QZ&YKYKYKY-YKYKYK5P5PY-Y-Y-5PY-Y-Y-YKY-Y-Y-YK5OZ#Z#Z#Z#Z#5OZ#Z#5OY0Z#Y0Z#Z#Y0Y0Z#Z#Z#Z#5MZ#Z#Z#5MZ#Z#5MY0Y05MYKZ#YKZ#5MZ#5N5N5OZ#5PZ#5PZ#5QZ#5QZ#Y05QY-Y0Y0Y-Y-Y0Y0Y-Y-Y05PY05PY0Y0Y-Y-Y0Y0Y-Y-Y0Y0Y-Y-Y05NY-Y-5N5OY-Y-5O5PY-5PY0Y05PY-Y0Y05P5QY0Y0Z#5QY?Y?Z#5Q5R5SY0Y05SY05SY0Y?Y?Y?Y?Y?5SY0Y05SY0Z'Z'5S5TZ'Z'5TZ'5TZ'YP5UY0Y05UY0Y-Y-5U5VY05VY0Y0Y-Y0Y0Y05UY0Y0Y0Y-Y-Y-5UY-YYYYYYY-YY5TYYY-Y-Y-5TYYYY5T5U5U5VY0Y0YYYYY0YYY0Y/Y/Y/Y0Y/Y/Y/Y0Y0Y05SY05SY+Y+Y0Y05SY0Y0Y0Y05SY+Y/Y+Y+Y/Y/5R5SY05SY0Y/Y+Y+Y+Y/5RYEZ&5SY<5SY<Y<5SY<Y<Y<Y0Y/Y/Y/YYYYY/5RYYYY5RY/Y<Y<Y2Y2Y<Y<5QY<5QY2Y/Y2Y<Y<Y2Y2Y25PY2Y2Y2Y<Y2Y2Y<Y<Y2Y<5NY<5OY<Y<Y<Y25OY25OY25PY25PY2Y<Y2Y2Y<Y<5OY<5PY<Y<5PY<Y/5PY<Y/Y/5PY/Y/Y/Y<5PY/Y/YGYGY<5P5PYGY<YGYGYGY<Y<YGYGY<Y<Y<Y<Z(Z(Y<5MZ(Z(5MZ(Z(Z(5M5NZ(Z(Y<Y<Z(Z(YGYG5M5NYGYGZ%Z%YQZ%Z%Z%YGYGY<YGY<5K5L5MYGYG5MYGY<YGYGYGY<YG5LYGYGYGYG5LYQYQZ%Z%Z%Z%5KY)X.X.WJWJX.X.VRVRVTVTVQVQVTVTVQVQVT5GVQVQ5GVQVQVQVNX(VN5G5G5HX(X(5HW3X'X'W35H5I5JW%W%WUWUW%W%WU5IW%W%5IW%WUW%WUWUW%W%WUWUWU5GWUWU5G5HWUWUU>U>U>5H5H5IU>U>TUTU5I5JTUTU5J5KTL5KTL5LTUTU5L5MTUTU5M5NTUTU5N5OTU5OTU5PTUTU5PV;TUV;V;V;TUTUTU5OTUTU5O5PTUTU5P5QTU5QTU5RTUTU5RUPTLU55RU5TLU5U5U5TLU4TLU4TL5PTLTLU0UP5PUP5PUPU0UPU9UPU95P5PUPU9U95PUP5QUPTUTUTU5QTU5Q5RV;5RV;5SV;5SV;V;V;5SUPV;V;5SUPV;5TV;UPUPUPV;V;V;5SV;UP5SUPUP5SUPUP5S5TY>Y>YB5T5UY>Y>Y>Y>5U5UYBYBYBYBYBYB5UYB5UYBYB5UYIYBYBY>YB5UYBY(5UY(Y(YIYIY(Y(YI5T5U5VYIYI5VYIYB5VYBYBYIYI5V5WYIYIYBYBYIYI5V5WYIYI5WYIYIYMYIYMYMYM5VYMYIYI5V5WYIYM5WYM5WYMYIYMYMYMYM5WYM5WYMYMYMYM5W5X5X5YYMYM5Y5ZZ'6#6#YPZ'6$6$YPZ'Z'6$YJZ'6%YPYPYP6%YPYPYPY+YPY+YPY+YW6#YW6$6$YSYSYSY+Y+YSYSY/Y/6#Y/Y+6#Y+Y+6#6$Y+Y+YTYT6$Y/YTY/Y/Y/YTY/YTYTY/Y/5Z6#Y/Y/6#6$6$YTYTYT6$YTYTYTY/Y/Y/6$Y/Y/YT6$6$YTYTYT6$Y96%Y9Y*6%Y*6&Y*Y*Y*Y9Y*Y9Y*Y9YGWZYGWZX/X/Y9Y9X/X/Y9Y9X/X/Y9X/Y9Y95X5YX#X#5YX#VWVW5YVWVWVWX#X#5XVWX#X#X#5XX#X#VWVWX#X#VWVW5W5XX/X/5XVWVWVW5X5YWSWSVSVSX#VSX#X#5WWSVSVSVSVSVSWS5VWS5WWSVSWSVSVSWSWS5VW,5VWSVS5WWSWS5WWSVS5WVSVS5WWSVSVSWP5WWPWPVNVNWP5WVNVNVN5WWY5WWYWY5W5X5YWY5Y5ZWYWYVNWYWYWY5Y5ZWYWYW#W#W#5ZW#W#5Z6#6#WYWYWY6#W#WYW#VNVN6#6$W#6$W#W#VNVNW#W#6#6$WYWYVNVNWYWYWYWYWY6#WYWY6#W,W,6#W,W,WYWYW,W,WYWYW,W,WYWYW,W,WY5XWY5Y5YW,W,W,WYWYWY5YWYWY5YWYWYWYW,5YWY5Y5Z6#6#W,6$W,WYWYWY6$WYWYW,W,W#W#WY6#W#W#6#WYW,W,W,6#W,6#W,WY6#6$WYWYW,WYW,W,WYWY6#6$WYWY6$WY6$WYWYWYWYWYWY6$WYWYWY6$W,W,W,W#W,W,W#W#5Z6#W#W#W,6#W,W,6#6$6%W#W#W,W#6%W,W,6%6&WYWY6&W,6&W#W#W#6&W#6'W#6'W#WYW#WYWYW#6'W#W#6'W#W#6'W#W#6'W#W#W#WS6'WSWS6'W,WSWSW,6'W7W7W#6'W#WY6'W#WYW#W#W#6'6(WY6(WYWY6(6)WYWYWYWY6)WYWYWYWYW#WYWY6(6)W#W#6)6*WY6*WYWYW#W#6*W#W#6*WYWY6*W#WYWYW#W#6*6+W#W#WYWYWYWYWYW#WYWYW#WYWYWYW#6(WYWYWY6(WYWY6(6)WY6)6*6+6+W#W#W#6+6,W#W#6,W#W#W#6,WYW#6-6-WY6.W#W#6.W#W#WYWYW#W#6-W#W#W#6-6.W#W#W#6.W#W#6.6/W#W#VNVN6/60VNW#60W#WU60WUWM60WUWMWMWU6061WM61WMWMWM61WM62WMWUWMWUWMWU61WMWM61WMWT6262WT63WTWMWMWM63WM63WTWT63WTWTWTWM63646565WTWTWTWUX+WUX+WUWUWU6464WMWMWMWM64WMWMWMWM64WMWMWM64WTWT64WTWT64UY65UYU>65U>6666UYUYUYU>66V:V:6667V:V:6768V:V:U>68V:V:6869V:V:696:V:V:U>U>6:6;U>UY6;UY6;UY6<6=TTTTUYUYTTTT6<TTUY6<TTTT6<TTTTTTUYUYU/6<UYUY6<6=UYUYU/6=UYUY6=U/TTTT6=6>TTTT6>TT6>6?UUUU6?TTUU6@UU6@UUUUTTTLTTTLTLUPTLUPTLUPTLUPUPUPUP6=TLTLTL6=TLUPTLUPY>6<Y>6=YBYBY5Y5S:S:6<6=S:S:S:6=S:6=S:S:S0S06=S0S:S0S:S:S:S0S:S0W-W-6;6<W-W-6<W-6<W-WFWF6<6=W(W(Y9Y9Y96=Y9Y96=Y96=W-WF6>W(W(VZVZ6=W(VZVZ6=W(VZVZW(W(VZVZVZW(VZ6<W(W(6<W(VZ6<6=W(VZW(W(W(VZW66<W6W6W6W/W/W6W6W/W66:W6W6W6VZVZVZW6VZW(W6W(6869W66:W(W(6:6;VO6;VOVOW(W(VOVOW(W(VOW(69W6W.W.69W6W6W669W6W.W6696:W/W/W6VO6:VO6:VOVOVOY9Y9W(6:W(W(W(6:W(6:VUVUY9Y96:W(Y9Y96:VUVU6:VUVU6:Y9VUVUX#X#VUX#VUX#VUX#VU68VUX#68X#X#X#VUVUVU68VU68VUVU68X#X#X#68X#VUX#VU68VU69X#X#69X#X#X#696:VU6:VUVUX#X#6:X#6:6;VUVUVUVUW@6;6;X#VU6<X#X#6<X#VSVSX#X#VSVSX#X#VS6:X#6;VSVS6;VSX#6;X#X#6;VSVSVS6;6<W76=WSWS6=W7W,W,W76=6=6>W76?W,W,6?W,6?6@W7W76@W76AW76AW96B6CW76CW7W7W7W7W76CW7W9W9W9W76BW7W76B6CW76DW7W7W7W96CW7W9W96CW9W9W9W7W7W76CW9W96CW9W9W96CW9W7W9W7W9W9W<W9W9W96AW9W9W9W96A6B6BW<W9W<W96BW9W9W9W96B6C6CW<W<W<W9W9W96CW9W96CW<W96CW9W<UUTLUUUUTLTL6BTLTMUL6BULULUL6BULTLTL6BTL6BTLUEUETL6BUE6CUE6CUEUE6CTL6DTLUIULUIUITLTLUE6C6CTLUEUETLTLUEUETLTL6B6CUE6CUEUE6CTLUEUE6CTL6DUPS9WQS9WQVU6CVUVU6CX#VUVUW@WQWQWQW+WEW+W+W+W+W+6AW+6AW+W+W+WE6AWE6A6BW+W+6B6CW+W+WE6CW+W+W9W9X#6CX#6CX#X#W<W<W<6CW<6CW<W:W:W:W<W<W:W:6BW:W:6BW:W:W:W:W<W:W:W:W:W<W)W)W<W<W)W)W<W<W)W)W)6>W)6>W)6?W)W<6?W<W)6?W)W)6?W<W<W<W)W<W)W<WUWUWUX-6=X-X-X-WUWUWU6=WUWU6=6>WUWU6>W1WUWUW1W1WUWUW1WUWU6<6=WXWUWUWXWXT>T>T>6<UI6<UIUI6<UIUIUI6<6=TATAT+6=UC6>UCUC6>UCU?UCU?V1SASZ6=SZX-6=6>VXX*X*6>6?VX6?VXX*X*X*6?VX6?6@6AVXX*X*VX6AVX6AVXVX6AX*6BX*VXVXVX6BWUWUWU6BWU6BWU6CWUWUWAWUWU6BWUWU6BWUWUWU6B6CW1W1TD6CTD6DTDTITDTIS4S4S=S=S46BS4S4SXSXS@6BSXSX6BSXS@SXS@SX6ASXS@S@S@6AS@S@6ASX6BSXTDTDTD6BS.SMS.6B6B6CS.S.6CSM6DSM6DT$SMSMSMSMSM6DSMSM6DT$T$SKT$6D6DSK6ESK6ESK6FSKSKSK6FSKS3S3S36FS3S36FSJS3S36F6G6GSO6HSO6HSGSGSGSGSGSO6H6HSG6I6JSGSGSG6JSGSWSWSWW>W>W>6IW>6I6J6K6KW>6L6MW>W>6MWVW>WV6MWVWVWVWVW4WVW4W4W46KW$6LW$U#U#T-U#T-6KT-T-SJ6KSJ6LS7S7S76LS7SJSJSJS7S76KSJS7S7SJSJSOSOSO6J6JSGSGSGSO6JSOSOSOSISISISO6ISOSISOSISO6ISO6ISOSI6IS86JS86JSISISIS8SIS8S8SI6ISIS8S86IS8S>6I6JS>S>S>SWS>6JSWSW6JSWS>6JS>S>6JTP6KTPV(V(V(6KT=V(T=6KV(V(V(6K6K6LT=T=6LU@T=T=6LSO6M6NSP6NSPSP6N6OSP6PSP6PSPSPS6S66PS6SRS6S6S6S6S6S66OS66O6PSRS6S6S66P6PSRSRSRSRS6SRSR6O6PT1T1U<6PTGTGT;TG6PTGTPTP6PV.TGV.TGV.SPSP6O6PS66PS6S6SRSR6PSRSE6PSESET/6PT/T/6PT06QT0T06QT06R6RT;6S6TT06TT0T0T;T;6T6UT06UT0T;6UTGT;6VT;6VT;T;V.V.6VV.6V6W6XT0T06X6YV.T0T0T06Y6YV.6ZV.T;6ZT0T06ZT;7#T;T07#V.V.SCSESCSESESESS6Z6ZSESSSSSESESE6Z6ZSSSSSSX;6ZXDXD6ZXDXDXDT3T36Z7#T57#T5T5T5T3T5T5T56ZT57#T3T3T37#7#T5T5T5T0T0T07#T0T07#T0T07#T.T.7#T0T.7$T0T07$T0T.T0T.7$T0T0T0T.T0T07#7$7$7%UMUMUM7%UMUM7%V.7&7'7'UM7(UMT07(T0UMT0UMT07(T0UM7(UM7(UMT0UMT0T07(T07(T.T.T.7(UM7)UMV.7)UMUMV.V.7)V.UM7)UMUMUMUMT.UMSE7(SE7)XDXDXB7)7)XD7*7+7+7,XBXBXDXDXB7,XDXD7,XDXDXD7,XDXB7,XBXB7,7-T5T5T/T/T4T4T/T/T4T4T/T/T4T4T/T/T4T4T/T/T4T47(YUYUYUY7Y77(Y7Y7Y7YU7(Y7Y77(Y7YUY7YUY7X.X.X.X&7&7'X&X&X.X.X&X&7&7'X&X&7'X&X&X&X.X.7'7(X.X.X.7(Y4Y4Y@7(7(Y@7)Y@Y4Y4Y47)Y47)Y@Y@7)Y@Y@Y@Y4Y47)Y@Y4Y4Y@Y@Y@Y@Y4Y4Y@Y@7'Y@7'7(Y4Y4Y47(Y4Y47(Y4Y4Y4Y'Y,Y'Y'Y'Y'Y'7'Y'7'Y'Y,Y'Y,Y'Y,Y'Y,Y,Y,YH7%YUYU7%YUYUYUYHYHYUYHY3Y37$Y,Y,7$Y,Y,Y3YUY3Y3Y,Y,7#Z&Y,7#7$Z&7$Z&Y,7%7%YLZ$Z$YVYVYLYLYLYV7$YVYL7$YLYLYV7$YVYV7$YG7%YGYV7%YVYG7%7&YXYXYNYN7&YNYN7&7'X.YN7'YNYG7'7(YGYG7(7)YGYG7)YNYNYNX.7)X.X.YNYNX.X.YNYNYN7(7(X.X.X.YNX.7(X.YNX.X.X.X.YGYGYGYGX.YGYGYG7%YG7&YG7&YGX.YGYGYGX.YG7%X.X.YGYGX.7%X.YGX.YGX.X.WOX.X.X.X.7#X.X.7#X&X.X&X&X&WGW=W=W=WGWG6Y6ZW=W=W3W=V=V=U>U>V=V=U>U>V=V=U>U>V=V=U>U>V=V=U>U>V=V=U>U>V=V=U>U>6RTLUT6S6STLTLTLV?V?V?6SV?V?6STLV?V?TLTLUGUGTL6RTL6RTLTLUGUGTLUGV;V9V;V9V96PV;V;V;V;6PV;V9V96P6QV9V9V9V;TL6P6QUG6QUGTLTLUGUGTLTLUGUGTL6PUGUGUG6P6P6QTLTLV;6QTUTUV;V;TUTUUKUK6P6QUKUK6QUKUKUKUPUKY.Y.6PY.YI6PYIYI6PY'Y.Y'Y.Y.Y.6PY.Y.6PYIY.Y.YIYIY.Y.6O6P6PYIYIYI6P6QYIYI6Q6RYIYIY.Y.6RY.YI6RYIYIY.Y.YIY.6QY.YIY.Y.Y.YIYIYI6PYIYI6P6QYIYIY.Y.6QY.YI6QYI6RYIY.YIY.Y.6QY.6RY'Y'Y.Y.Y'6QY.Y.Y'Y'Y'6QY'6QY.Y.Y.6Q6RY.6R6SY.Y.Y'Y'Y.Y.Y'Y.Y.Y.Y'Y'Y.Y.6PY'Y.Y'Y'Y'6PY'6PY.Y.Y.Y'Y'6PY.Y'Y'6PY'Y.6PY.6QY'Y'6QY'Y'Y'Y'6QY'Y,Y'Y'Y,Y'Y,6PY'Y'6P6QY'Y'6QY'Y,Y,Y'6QY,Y,Y'Y,Y'6PY'Y'Y'Y'Y'Y,Y'Y'Y,6OY'6OY,Y,Y,Y,6OY,6OY,6PY,Y'Y,Y'Y'Y'6OY,Y,6OY,Y,Y,Y,Y'Y,Y,Y.Y'Y.Y.Y'Y'6MY'Y.6M6NY'Y'Y'Y'Y,Y'Y,Y'6MY'Y'6MY,Y'Y,Y'6M6MY,6NY,Y'Y'Y'6N6NY,Y,Y,Y'Y'Y'6N6NY,Y,Y,Y,Y,6NY'6N6OY,Y,Y.Y.Y.Y'Y.Y'6NY'Y.6NY.6OY.Y.6O6P6P6QY'Y'6QY'Y'Y'Y'Y'6Q6R6RY,Y'6SY,Y,6SY,Y'6SY'6TY,Y,6TY,Y'6TY'6U6UY'Y.6VY'Y'6VY'6VY'6W6X6XY'Y.Y.Y'6XY'Y,6X6YY,Y,YI6YYIYIY.Y.6YY.Y.6YYIYIY.YAY.Y.YAYA6XYAY.Y.Y.6XY.Y.YIYI6W6XYIYI6X6YYI6Z6Z7#Y.7$7$7%YIYI7%7&YIYIYAYA7&7'YAYA7'YIYAYAYA7'YAY,Y,Y,YA7&YAY,Y,Y,7&Y,YI7&YIYIY,Y,7&Y,YI7&YI7'Y,7'Y,7(YI7(YIYIYI7(YIYIYI7(YIYI7(Y,YIYI7(Y,7)7*7*7+YIYIYIYI7+7,7,7-YIYIYIZ)YIYIZ)Z)7,Z)YI7,YIZ)Z)Z)Z)7,Z)YIYIYI7+Z)7,Z)Z)Z)Z)7,Z)7,YIYI7,YIYIYIZ)Z)YIYI7+YIYIYIYIYMYIYIYMYM7*YMYIYIYM7*YIYIYMYMYMYIYMYMY,Y,Y,7(7(Y,YIYIYI7(YIY,YIYIYI7(7(Y,Y,Y,YIYI7(YIYIY,YIY,7'Y,Y,Y,Y,Z&7'Z&7'Z&Y,Z&Y,7'Y,Y,Y,7'Y,7(Y,Z&Y,Y,7'Z&7(Z&7(Z&Z&Z&Z&Z&7(Z&7(Z&Y,Y,Y,YKYKYKY,Y,Y,7'Y,Y,YK7'Y,7'Y,Z&Y,Y,Y,7'Y,Y,Y,7'7'Z&7(7)7)Z&7*Z&YIYIYI7*YIYIYIY,YIYI7)Y,YI7)7*Y,7*Y,7+Y,YI7+YIY,7+Y,Y,Y,YIY,Y,Y,7*Y,7+Y,7+Y,YIYIYIYIYI7+YI7+YIY,7+Y,YI7,7,Y,YI7-Y,Y,7-7.Y,Y,Y,7.YI7.Z)Z)Z)7.Z)7/Y,Y,7/70Y,Y,Z)Z)7/Z)Z)Z)Y,7/Z)Z)Y,7/Z)Z)7/Y,Z)Z)Y,Y,Z)Z)7.7/Z)Z)Z)Z)Y,Y,Z)Z)7.Z)Y,Y,Z)Z)Y,Y,Z)7-Y,Y,7-Z)7-Z#Z)7.Z)7.Z)7/Z)Z)7/Z#Z#Z#7/Z#7/YZYZYZ7/YZ70YZ70YMZ)Z)Z)Z)70Z)YMZ)7071Z)Z)71Z)Z)YM71YMZ)Z)Z)YMZ)Z)70YM70YMYMYMYMZ)YM70Z)YM70YMZ)Z)YMYMZ)Z)7/70Y,7071Z#Y,71Z#Z#7172Z#Z#Y,72Y,7373Z#Z#Z#7374Y,Z#74Z#Z#Z#YMY?74Y?74Y?YMYMY?74YMYM7475YM76YM76YM77Y?Y?Z'77YM7778Y?78Y?YMYMY?Y?YM78YM78YMYM78Y?YM79YMYM797:7:Y?YM7;YMYMYM7;7;Y?Y?Y?YKYKZ#Z#YKYKZ#YKYKZ&YKYKZ&Z&78Z&Z&Z&7879Z&Z&797:7:7;YKYK7;YKYKYK7;Z&7<Z&7<Z&YK7=Z&Z&YK7=YKYKYK7=YK7=Y-Y-Y-7=Y-Y-YKYKZ#Z#Z#Z#Z#7<7<Y07=Y07=7>Y0Y0Z#Z#7>Z#Z#7>7?Y0YKYKZ#YKY-Y-7>Y-Z#Y-Z#Z#7=Y-Z#Z#Y-Y-7=Y-Z#7=Z#Y-Z#Y-Z#Z#Z#Z#Z#7<Z#7<Z#Y0Y-Y-Z#Y07;Y-Y0Y-Y-Y-Y07;Y07;Y0Y07;7<Y0Y07<7=Y0Y07=Y-Y0Y07=Y0Y0Y0Y-Y-7=Y-Y-Y-7=Y-Y-Y-Y-7=Y-7=Y0Y0Z#Z#7=Z#Y?Y?7=Y?7=7>Y?Y?Z#7>Y?Y?Y?Y07>Y07>Y0Y?Y?Y?Y?Z'7>7>Y07?7@Z'Z'Z'7@Z'Z'YP7@Z'Z'YPZ'Z'Z'Z'7?7?Z'YPZ'Y-Y-Y-7?Y-Y-Y-Y07>7?Y0Y0Y07?Y0Y07?7@Y0Y0Y-Y-Y-7@Y-7@YYYYY-7@Y-7AYYYY7A7BYYYY7BYYY-Y-Y0Y07A7BY0Y0Y0Y07B7CY07CY+Y+Y0Y07CY0Y0Y0Y07CY/Y/Y+Y+Y/Y/7BY/Y07BY0Y/YEYEZ&Z&Z&7AZ&YEYE7AY<Y<YEYEY<Y<YYYYYY7@YYYY7@7A7AY<Y2Y27AY2Y/Y2Y<Y<Y2Y2Y<Y<Y2Y<Y27?Y2Y<Y<Y<Y2Y<Y2Y<Y2Y<Y2Y<7=Y<7=Y<Y2Y<7=Y<Y/7>Y/7>Y/Y/7>7?Y<Y/Y<Y<Y/Y/7>Y/Y/Y/Y<Y<Y/Y/YGYG7=7>YGYGY<Y<Y<Y<7=Y<Y<Y<Y<Z(Y<Y<Z(Z(Y<Y<Z(Z(Y<7:Y<Y<7:YGY<Y<7:YG7;YGYGYGY<Y<YGYG7:7;YGYGY<YGY<YG7:YGYGYGYG7:Z%Y)Y)Y)VT79VQVQ797:VQVQVNX(VNX(VNVN797:7:X(X(X(X'W3X'W3W3W3W379W379X'X'79X'X'X'797:WUWUW%W%WUW%797:WUWU7:X,WUWUX,X,WU7:U>TTU>7:U>U>U>TTU>79TTTTTUTUTLTLTUTUTLTLTUTUU0U07677U0U0TLU077U07778TLTL78TUU0U0TUTUU0U07778U0U0TUTUU0U0TUTU7778TUTUV;V;TU77TU7878V;79V;797:V;V;TUTUTU7:TUTU7:7;TUTU7;7<TUTU7<7=TUTU7=7>7>V;7?V;7?V;V;V;TUTUUPUP7>U57?U5U4U4TLU4U0UPU0UPU0UPU0UPUPUPU97<U97<U9U9V;7<V;7=V;7=V;7>TUTUTU7>7>V;7?V;TU7?TU7@TUV;TUV;7?V;TUV;TUV;TUV;V;7>V;7?UPUP7?7@7@UP7AUPV;V;V;UP7@UPUPUPV;UPUPUPYB7?YBY>7?YBY>Y>YBYB7?Y>YB7?Y>Y>Y>YB7?YBY>7?Y>YBYBYBYBYIYB7>YBYBYIYIYBYIY>YBYBYBYIYIY(Y(YIYIYI7;YIYIYBYBYIYB7:YI7:YIYIYIYBYIYBYIYIYIYBYBYIYIYBYBYIYIYBYIYIYI7677YIYI77YIYMYMYI77YI77YI78YIYIYFYIYMYM77YM77YMYIYMYMYMYM77YM77YMYMYMYM77YO77YMYOYMYOYO777878YMYMYM78YPZ'Z'YPYP78YP78YPZ'YPYPYPZ'YPYPYPZ'77Z'YPZ'Z'Z'YJZ'7676YJZ'YJYP76YPY+YWYWYW76YSYSYWYSYW7576YS76Y/Y+7777Y/Y+Y+Y/Y/Y+Y+Y/Y/Y+Y/YT7576Y/76Y/YTYTY/Y/YTYTY/Y/Y/7575YTYTYTY/Y/757676YTYTYTY/Y/76Y/YTY/YTYT75YTYTYTY9Y975Y9Y*Y9Y*Y*Y*Y*Y*74Y*74Y*Y*Y9Y9Y9X#Y973X#X#73X#X#X#VWVWX#73VW7374X#74VWX#VWX#74X#X#7475X#X#X/VWX/X/VWVWVW74VWVW7475VSWSVS75VSVSVS75VS75VSVS75WSWSW,WSWS75WSWSWSVSWSWSWS74757576VSVSWSWSVSWSWPVNWPWP74VNWP75VNVN75WY75WYWYWYVNVN7576VN76WYWY76WYWYWYVNVN7677VN77WYWY7778WYWYVNWYWYWYW#77W#WYWY77WYWY7778WYWYW#WYWYWYW#WYWYWYVNVNW#W#VNVN75VNW#VNW#W#VNVNVN7474WY75WYWY75W,W,75WYW,W,WYWYW,W,WYWYWY74WY74WYWYWYWYW,W,WYWY7374WYWY74W,WYWYW,W,WYWYWY73WYWY7374WYWY747575WYW,W,WY75WY76WYWYW,W,W#W#WY75W#W#75WYW,W,7576W,W,W,7676WYWYWY76WYWYWYW,76W,W,76WYW,W,WYWYW,WYWYWY75WYWYWYWY75WYWYW#W#W,W,W#W#73W#W#W#7374W,W,7475W,W,75W,W,W,W,W,W#W#W#W#W#74W#W,74W,W,W,W,W#WYWY73WYW,W,W,W#WYWYW#W#71W#W#W#7172WYWYW#727374WYWYWYW#W#WYWYWY72WYWYWYWS72WS73W,W,73WSW,W,7374W#WYW#WYWY73WYW#W#W#W#73W#W#WYW#WY72WYWY72WYWYWYWYW#WYWYWYWY7172WYWY72W#72W#W#W#W#W#WYWYW#W#71W#W#W#717272W#WYWYW#W#W#72W#W#727373W#WY747475WYWYWYWYW#WYWYWYWY74WYWYWY74WY7475W#WYWYWY757576W#W#7677W#W#77W#W#W#WYWYWY77WY7778W#78W#W#W#WYWYW#WYWYWYW#W#WYWY767777W#W#W#W#77W#W#WY7778W#WY78WY7979W#7:W#VNVNW#W#VNVNW#W#VNVNW#78W#78W#W#78VNW#W#VNW#W#W#WUWUWU77WUWU77WUWUWUWU77WUWU77WM77WMWMWMWMWM77WMWUWMWMWMWU76WMWMWMWMWT76WT76WTWTWMWMWM767677WTWTWMWMWM77WM7778WT78WTWTWTWMWMWM78WM78WTWT78WTWTWT78WTWTWTWU78WMWMWUWM7879WM79WM7:WMWMWM7:WMWM7:7;WT7;WTWTU>UYU>UYU>7:U>7;U>U>U>7;U>7;U>U>U>UYUYUYU>U>7:7;U>U>7;V:U>U>V:V:U>U>V:V:U>79V:V:U>U>79V:U>U>V:V:U>U>V:V:U>77V:V:77U>V:V:U>77UYUY77U>UYUY7778UYUYV:UYV:78V:UY78U/UYUY7879UYUYUYTTUYUYTTTT77TTTTTTUY77U/U/7778U/U/78U/U/U/U/78U/U/7879U/U/TTTTUUUUTTTTUUUUTTTT77TTUU77UUUUUU77UUUU77TTUU78TTTT78TTUUTTUUUUUPUP77UPTLUP77UP77YBY>YBY>YBY>777778S:79797:S:S:S:7:7;S;S0S07;7<7<S0S:S:W-W-7<7=W-7=7>WFW-W-7>W-WFW-WFWFY9Y9W(7=7=W(W(W(Y9Y9W(7=Y9Y97=Y9W-W-WFW-W-W-WFWFW(W(7;7<W(W(7<7=VZ7=VZW(7=W(W(W(VZVZVZW(VZVZVZW(VZW6VZW6W6W6W6W/W679W6W6W(W(79W(79W(W6W(VO79VOVOW(W(79W(VOW(VOW(W6W6W.78W.W.78W6W.W.W.W6W6W6W/W/W6W/W/W/W6W6W675W6VOW6VO7475W(W(W(VUW(VUW(74W(VU74W(W(W(Y9Y9Y974VU74VUVUY9Y9VUY9X#73X#X#7374X#X#VUVU747575X#VUVU75X#76X#X#X#VUX#VU7576X#X#X#VUX#X#X#7576X#X#X#76X#X#VUVUX#X#VU7575X#VUX#VUX#VUVU7475VUVUVUVUW@W@X#X#74X#X#X#VUX#VU73VU74VSVSX#VSX#73X#X#VSVS73VSX#X#X#7373VSVSVSW773W7W773WSW7WSW773W7W77374W7W77475W77676W,W777W,W,77W,77W,W778W,W,78W,W778W7W778W,W7W,W7W7W,W7W,W7W,W,W7W9W7W9W775W7W7W9W975W975W9W7W7W775W9W97576W7W7W9W9W7W7W9W975W975W9W7W9W7W775W975W9W9W9W7W9W7W974W9W9W9W7W9W7W773W<W<W<W9W9W97373W<W<W<73W<W9W9W9W<W9W9W9W9W972W972W<W<W9W<W<W<W9W9W971W9W9W9W<W970W9W970TLUU71TM7172UL72UL737474TLUE75UE75UEUETLTL75TL75TLUE76UETLUE76TLTL76TL76TLTLTLTLTLUE767677UE78UE78UEUE78TL79TLUE79UEUE797:UEUETLUPTL7:TL7:UPUP7:X#VUVUX#X#7:7;W+W+W+7;W+WEW+W+7:WE7;WEWEWE7;7<WEWE7<7=WEWE7=W+WEW+W+W+WE7<WEW+W9W97<W9X#7<X#W9W<7<W<7=W<W:W<W:7<W:W<W<7<WUW:7=W)W<W)7=W<W<7=W<7=W<W<W<W<W<7=W<W)7=W)7>7>W<W<W<WU7>7?7@WUWUWU7@WUWUWU7@WU7@W1W17@W1W1W1WUWUWUWXWUWXWXWX7>UIUIUIULUL7>7?UL7?7@UITHTHTATATHTHTATHT+T+UCUCUCUCUC7=UCUC7=UCSA7=SASZX-X-X-7=7=VXVXVX7=X*VXVXX*X*7=X*7=X*X*X*X*X*7=X*X*X*X*7=X*X*7=7>X*VXX*VXX*X*VXX*VX7<VXVXX*X*7<X*VX7<VX7=VXX*VXX*WUW1WUW1WUWUWU7;WU7;WU7<WU7<WUWUWAWA7<WAWU7<W1W17<W1W1W17<TI7=TI7=TITDTI7=S4S4S4SX7=S@7>7>SXS@7?S@7?S@S@S@7?S@S@SXSX7?SXS@7?S@S@TD7?TD7@S.SMS.S.S.SMS.S.SMSM7>7?SMSM7?SMS.SMS.SMSM7>SMSMSMSMSM7>7>7?T$T$T$SK7?SKT$7?T$7@T$7@T$7AT$7A7BSKT$SKSKSK7ASKT$SKS3S37A7BS3S3SJSJS3S3S37A7AS3SO7BS3SOS3SO7ASOSOSOSO7A7BSG7BSGSOSOSOSGSOSGSO7ASOSO7ASOSOSOSGSGSWSWW>W>W>WVW>W>W>7?WV7?WVWV7?WVWVWVW>W>7?W>WV7?WVWVW>W>7?7@W>W>WVWVW>WVW>WVW$W$W$W?W$W?W?W?7<U#T-U#SJSJSJ7<SJ7<SJSJS7S77<7=S77=7>SJSOSOSO7>SGSG7>SGSO7>SOSG7>SISISISISI7>SISISISOSISOS8SOS8SOS8SOS8SG7;SG7<SISISIS8S8S8S8S>SISIS>S>SISIS>S>S>78S>S>78SWS>79S>S>S>SWV$TPV$78V$TPV$TPV(V(V(7777U@T=78V(V(T=T=V(V(77T=V(7778T=U@U@78U@SPSOSP78SP78SPSP78SOSPSPSP78SPSPS>S>SPSPS>S>77S>SP77SPSPSPS6SPSPS6S6SRS6S6S6S6SRSRSR74SR7475SRSRS6S67576S676SRSRU<U<U<76U<U<76U<U<TGTGTGT;TGT;TG747576V.SD76SDSDSPSP76SPS6S6S676SRSR76SRSESDSESET/75T/7676T077T077T0T/T0T0T0T077T077T0T0T0T;T077T077T0T0T;T;77T;T0T;T0T07677T0T0T;T;77T;T077T0T;T;77T;78T;TGT;T;T;T;T;7777V.78V.78V.797:V.V.7:V.T0T0T;T0T0T079V.79V.V.V.T0T079V.T0T0T0V.78V.V.V.T;T;7879T;T;79T;T079T0T0T0T079V.SESESSSSSESESESSSESE7778SE78SESSX;X;7879X;X;797:T57:T5T5T3T37:7;7;7<T5T5T5T3T5T3T5T3T5T5T3T37:T3T57:T5T5T0T0T7T7T0T0T7T7T0T.T.T.T.T0T.T.7677T.T.T0T077T0T.77T.T.UMUMT0UMV.V.UMV.T075T0UMUMV.UMUMUMV.UM74V.V.74V.UM74UMUMV.V.UMV.T0UMT0UM72UM73UM7374UMUM74UMT075T0T0T0UMT0UMT0T073T.T.T.T0T073T073UMT0UMT0UM73UMV.V.UM7373V.UM747475UMUMSSSSSE75SESSSSSS74XBXBXBXDXD74XD7475XBXB75XD76XD76XDXBXBXDXBXBXBXDXDXB75XDXD7576XDXD76XD7677XBXB7778T5T5T.T.T5T.YUY7YUYUYUY7YUYUY7Y7YUYUY7Y7YUY7X.X.X&X&X.X.X&X&X&X.X&X&X.X.X&X&X.X&X&X&X.X.X&X&X.X.X&X&X.X.X.X&Y4Y4Y@Y@Y4Y@Y4Y@Y4Y@Y@Y@Y4Y4Y@Y@Y4Y4Y@Y@Y4Y@Y@Y@Y4Y@Y@Y@Y4Y@Y4Y4Y@Y@Y4Y4Y@Y@Y4Y4Y4Y@Y4Y4Y@Y@Y4Y4Y'Y,Y'Y,Y'Y,Y'Y,YHYHYUYUYHYHYUYUY3Y3Y,Y,Y,Y3Y,Y,Y,Y,Y,Z&Z&Z&Y,Z&Y,Y,Y,Z&Z&Z&Y,Z&Z&Z&Y,Z&YLYLZ$Z$YLYVYLYVYVYVYLYLYVYGYVYVYGYGYVYGYVYVYVYGYVYVYVYGYNYNYXYXYNYNYXYNYXYXYXYNYNYNX.X.YNYNYNX.YNYGYNYNYGYNYGYGYNYNYGYGYGYNYGYGYNYNYGYGYNYNYNYGYNYNX.X.YNX.X.X.YNYNX.X.YNX.YNX.YGYGYGX.YGX.YGX.YGYGYGX.YGYGX.X.X.YGX.YGX.X.X.X&X.X&X&X&WGWGW=W=WGWGW=W=UTTLUTUTUTTLUTUTUTTLUTTLV?V?V?TLV?V?TLTLUGUGTLUGTLUGTLTLV9V;V9V;V9V9V9V;V9V9V;V;V9V9V;V;TLUGUGUGTLUGUGUGUGUGTLUGUGUGTLUGUGUGUGTUUGUGTLTLUGTUTLTLV;V;TUV;UKUKUKUPUKUKUPUPUKUKUPUPY.Y.YIY.Y.Y.YIY.Y.Y'Y.Y.Y.Y.YIYIY.YIYIYIY.Y.YIYIY.Y.YIYIY.YIYIYIY.Y.YIY.Y.Y.Y.YIY.Y.YIYIY.Y.YIY.Y.Y.YIY.Y.Y.YIY.YIYIYIY.Y.Y.YIYIY.Y.YIYIY.Y.YIY.Y.Y.YIYIY.Y.YIY.YIY.YIY.Y'Y'Y.Y'Y.Y'Y.Y'Y'Y'Y.Y.Y'Y'Y.Y.Y'Y.Y.Y.Y'Y'Y.Y.Y'Y.Y.Y.Y'Y'Y.Y.Y'Y'Y.Y.Y'Y'Y.Y'Y.Y'Y.Y'Y.Y'Y.Y.Y'Y'Y.Y.Y.Y'Y.Y.Y.Y'Y.Y'Y.Y'Y.Y.Y'Y'Y.Y'Y'Y'Y,Y,Y,Y'Y,Y,Y'Y'Y,Y,Y'Y'Y,Y,Y'Y'Y,Y,Y,Y,Y'Y'Y'Y,Y'Y,Y'Y'Y,Y,Y'Y'Y'Y,Y,Y,Y'Y'Y'Y,Y'Y'Y'Y,Y,Y,Y'Y'Y,Y,Y'Y'Y,Y,Y'Y'Y.Y.Y.Y'Y'Y'Y.Y'Y.Y.Y'Y,Y'Y'Y'Y'Y'Y,Y'Y,Y'Y'Y,Y,Y'Y,Y'Y,Y'Y,Y'Y'Y,Y,Y'Y,Y'Y,Y'Y,Y,Y,Y'Y,Y,Y,Y,Y'Y'Y'Y'Y'Y,Y,Y'Y,Y,Y,Y.Y.Y.Y'Y.Y'Y.Y.Y.Y.Y.Y'Y.Y.Y.Y'Y.Y'Y'Y'Y.Y'Y.Y'Y.Y'Y'Y'Y'Y'Y.Y'Y'Y'Y'Y,Y'Y,Y,Y,Y'Y,Y'Y'Y'Y,Y'Y,Y,Y,Y,Y'Y'Y,Y,Y,Y'Y,Y'Y'Y,Y,Y'Y,Y'Y,Y'Y,Y'Y,Y'Y,Y.Y'Y.Y'Y'Y'Y.Y.Y'Y'Y.Y'Y.Y'Y.Y'Y'Y'Y.Y.Y'Y'Y.Y.Y'Y'Y'Y.Y'Y'Y'Y,Y'Y,Y,Y,Y'Y,Y,Y,Y.Y.YIYIYIY.YIYIY.Y.YIYIY.Y.Y.YAY.YAY.Y.Y.Y.Y.YIY.Y.YIYIY.Y.YIYAY.YAYAYAYIYAYIYAYAYAY.Y.YAYAY.YAY.YAY.YAYAYAYIYIYAYAYIYIYAYAYIYIYAYAYIYAYAYAYAYIYAYAYIYAYAYAYIYIYAY,YAY,YAY,YAY,Y,Y,YIYIYIY,YIYIYIY,YIY,YIY,YIY,Y,Y,YIYIY,YIY,Y,Y,Y,Y,YIY,YIYIYIY,YIYIYIY,Y,YIYIY,Y,YIYIY,Y,YIY,YIY,YIYIY,YIYIYIYIY,YIYIY,Y,YIY,YIYIYIZ)YIYIZ)Z)Z)Z)Z)YIZ)Z)Z)YIYIZ)Z)Z)YIZ)YIZ)Z)Z)Z)YIYIZ)YIZ)YIYIZ)Z)Z)Z)Z)YIZ)Z)Z)YIZ)YIYIYIZ)Z)YIYIYIYMYIYMYMYIYMYMY,Y,YIY,Y,Y,YIYIYIY,YIYIYIY,YIY,YIY,Y,Y,YIYIY,Y,Y,Y,YIY,Y,Z&Z&Z&Y,Z&Y,Z&Y,Z&Y,Z&Y,Z&Y,Z&Y,Y,Y,Z&Y,Y,Y,Z&Y,Z&Z&Z&Z&Z&Y,Z&Y,Z&Y,Z&Y,Z&Y,Y,Y,Z&Y,Z&YKY,YKYKY,Z&Z&Z&Y,Z&Z&Z&Y,Y,Y,Z&Y,Y,Y,Z&Z&Z&YKYKZ&Z&YKYKY,Y,Y,Z&Y,Z&Z&Z&YIYIYIY,YIY,Y,Y,YIY,Y,Y,YIY,YIY,YIY,YIY,YIY,YIY,YIYIYIY,YIY,Y,Y,YIY,YIY,YIY,YIY,YIY,YIY,YIYIYIY,YIY,Y,Y,YIY,YIY,Y,Y,YIY,YIY,YIY,Y,Y,Z)Y,Y,Y,Y,Z)Y,Y,Z)Z)Y,Y,Z)Y,YIYIZ)Z)Z)Z)Y,Y,Z)Y,Z)Z)Y,Y,Z)Z)Y,Z)Z)Z)Y,Z)Z)Z)Y,Y,Y,Z)Y,Y,Y,Z)Y,Y,Z)Y,Y,Y,Y,Z)Y,Y,Z)Z)Z)Z)Y1Y1Y,Y,Z)Z)Y,Y,Z)Z)Z)Z#Z)Z#Z#Z#Z)Z#Z)Z#Z)Z#Z)Z#Z)Z#Z)Z#Z#Z#YZZ#YZZ#Z)YZYZYZYZYZZ)YZZ)YZZ)Z)Z)Z)YMZ)YMZ)YMYMYMZ)YMYMZ)Z)YMYMZ)Z)YMYMZ)YMZ)YMZ)Z)Z)YMZ)YMYMYMYMZ)YMYMZ)Z)Z)YMZ)Z)YMYMZ)YMYMYMY,Y,Y,Z#Y,Y,Y,Z#Y,Y,Z#Z#Y,Y,Y,Z#Y,Y,Z#Z#Y,Z#Y,Y,Y,Z#Z#Z#Y,Z#Z#Z#Y,Y,Y,Z#Y,Y,Z#Z#Y,Z#Z#Z#YMY?Y?Y?YMY?YMYMY?Y?Y?YMY?Y?YMYMY?Y?YMY?YMY?YMY?YMYMYMY?YMY?YMYMZ'Y?Z'Z'YMY?Y?Y?YMY?Y?Y?Y?Y?YMYMYMY?YMYMYMY?YMYMY?Y?YMYMYMY?YMYMYMYMY?Y?YMYMY?YMY?Y?YMY?Y?Y?YMYMYMY?Y?Y?YMYMYMY?Z&Z&YKZ&Z&Z&YKYKZ&Z&YKYKZ&Z&YKYKZ&Z&YKZ&YKZ&YKYKZ&Z&YKYKZ&Z&YKYKYKYKYKZ&Z&Z&YKZ&YKZ&YKYKZ&Z&YKZ&Z&Z&YKYKYKYKY-YKYKYKYKY-Y-YKY-Y-Z#Z#Y0Y0Z#Z#Z#Y0Z#Y0Y0Y0Z#Z#Y0Y0Z#Z#Y0Y0Z#Z#Y0Y0Z#Y0Z#Y0Z#Y0Y0Y0Z#Y-Z#Y-Z#Y-Z#Z#Z#Y-Z#Z#Z#Y-Y-Y-Z#Z#Z#Y0Z#Z#Z#Y0Y0Y-Y0Y0Y0Y-Y0Y0Y0Y-Y0Y0Y-Y-Y0Y0Y-Y-Y0Y0Y-Y-Y0Y0Y-Y-Y0Y0Y-Y-Y-Y0Y-Y-Y0Y0Y-Y-Y0Y-Y-Y-Y-Y0Y-Y-Y0Y0Y-Y0Y0Y0Z#Z#Z#Y?Y?Y?Z#Z#Z#Z#Y?Y?Z#Z#Y?Y?Z#Y?Z#Y?Y?Y0Y0Y0Y0Y0Y?Y0Y?Z'Z'Z'Y0Z'Z'Z'Z'Y0Y0Y0Y0Y0Z'Y0Z'Z'Z'YPYPZ'YPYPYPYPYPZ'Z'Z'YPYPY-Y-Y0Y0Y-Y-Y-Y0Y-Y-Y0Y0Y0Y-Y0Y0Y-Y-Y0Y0Y-Y0Y0Y0Y-Y-Y-YYY-Y-YYYYY-YYY-YYY-YYY-Y-YYYYY0Y0YYY0Y0Y0Y0YYY0Y0Y-Y-Y0Y0Y-Y0Y0Y0Y0Y0Y0Y+Y0Y0Y+Y+Y0Y+Y+Y+Y0Y0Y+Y+Y0Y0Y0Y/Y+Y/Y+Y+Y0Y0Y0Y/YEYEZ&YEYEYEY<Y<YYYYY/Y/YYYYY/Y/YYY/Y/Y/Y<Y<Y2Y2Y2Y2Y/Y2Y2Y<Y2Y2Y2Y<Y<Y<Y2Y<Y2Y<Y<Y<Y/Y/Y/Y<Y/Y<Y/Y<Y/Y/Y<Y<Y<Y/Y<Y<Y/Y/Y<Y/Y/Y/Y<YGY<Y<YGYGY<YGY<Y<Z(Z(YGYGY<Y<YGYGY<YGY<YGY<YGY<Y<Y<YGYGYGY<YGYGYGY<Y<YGYGY<YGYGYGZ%Z%VTVTVTVQVTVTVQVQVTVQVQVQVNVNX(X(VNX(X(X(VNVNVNX(W3W3W3X'W3W3X'X'W3W3X'X'W%W%WUWUW%W%WUW%WUX,WUWUX,X,WUWUX,X,WUWUWUX,WUX,U>TTU>TTU>TTTTTTTUTUU0U0TUTUU0U0TLU0TLU0TLU0TLTLU0U0TLTLTUTUU0U0TUTUU0U0TUTUU0U0TUTUTUV;TUTUV;V;TUTUTUV;TUV;V;V;TUV;TUV;TUV;TUV;TUTUTUV;TUTUV;V;TUTUTUUPTUTUUPUPTUTUUPUPTUTUUPUPTUTUUPUPTUTUUPUPTUTUUPUPTUTUUPUPTUTUUPUPTUV;TUV;TUV;TUV;TUTUTUV;TLTLTLU5TLU5U5U5UPUPU9U9UPUPU9U9V;UPV;UPV;UPV;UPV;UPV;V;V;V;V;UPTUV;V;V;TUV;TUV;TUTUTUV;TUTUTUV;TUV;V;V;TUTUTUV;V;UPV;UPUPUPV;V;UPUPV;V;UPUPV;UPV;UPV;UPV;UPV;UPV;V;UPUPYBYBYBY>YBYBY>Y>YBYBYBY>YBYBYBY>Y>YBYBYBY>YBYBYBYIYIYBYBYIYIYIYBYBYIYBYIYIYIYBYIYIYIYBYBYIYIYBYBYIYIYBYBYMYMYIYMYIYIYIYFYFYFYIYFYMYMYIYMYIYMYIYMYMYMYMYOYMYOYMYOYMYMYOYOYMYMYOYOYOYOYMYMYOYOYMYMYOYOYOYMYPYPZ'Z'YPYPZ'YPZ'YPZ'Z'YPYPZ'YPZ'YJZ'YJYJYJZ'YJYPY+Y+Y+YWYWYSYSYWYSYWYSYWYSYSYSY/Y/Y+Y/Y/Y/Y+Y/Y+Y/Y+Y+YTYTY/Y/YTYTYTY/Y/Y/YTYTY/YTYTYTY/Y/YTYTY/Y/Y/YTY/YTYTYTY/YTYTYTY/Y/Y/YTY/YTYTYTY9Y9Y*Y9Y*Y9Y*Y*Y*Y*Y*Y9Y9Y9X#X#Y9X#X#X#VWVWX#VWVWVWVWX#VWVWX#X#VWVWX#X#VWVWX#X#VWVWX#X#VWVWX#X#VWVWX#X#VWVWX#X#VWVWX#X#WSWSVSVSVSWSVSWSVSWSVSWSWSWSWSW,WSWSVSVSVSWSVSVSWSWSVSWSVSWSVSVSWSWSVSWSVNVNWPVNVNVNWPWPVNVNVNWYVNWYWYWYVNVNVNWYVNWYWYWYVNVNVNWYVNWYVNVNWYVNWYWYVNVNWYWYVNVNWYWYVNVNWYWYVNVNWYWYW#WYWYWYWYW#WYWYW#W#WYWYW#WYWYWYVNVNW#VNVNVNWYWYVNWYVNWYVNWYWYWYWYWYW,W,WYWYW,WYWYWYWYW,W,W,WYW,WYWYW,W,WYWYW,W,WYW,W,W,WYW,WYWYWYWYW,W,WYWYW,W,WYWYW,W,WYWYW,W,WYWYW,W,W,W,WYW,W,W,WYW,W#W#WYWYW#WYWYWYW,W,W,WYW,WYWYWYW,WYWYWYW,W,W,WYW,WYWYWYWYWYW,W,WYWYW,W,WYWYW,WYWYWYW#W#W,W,W#W#W,WYW,W,WYWYW,W,WYWYW,W,WYW,W,W,W,WYW,W,W#W#W#W,W#W,W,W,WYWYWYW,W#WYW#WYW#W#WYWYW#W#WYW#W#WYW#WYW#WYW#W#WYWYW#WYWYW#WYWYWSWSWSW,W,W,WSWSW,W,WSWSW,W,W7W7W,W,W7W7WYW#WYW#W#W#WYWYWYW#WYWYW#WYWYWYWYW#W#W#W#WYW#WYWYWYWYW#WYWYW#W#WYW#WYWYWYW#WYWYW#W#WYW#WYW#WYWYW#W#WYWYW#W#WYWYW#W#WYWYW#W#WYW#WYW#WYWYW#W#W#WYW#WYWYWYWYWYWYW#WYWYW#W#WYWYW#W#WYWYW#W#WYW#WYW#WYWYWYW#WYWYW#W#WYWYW#WYW#W#WYW#WYW#W#W#WYWYWYW#WYWYW#W#WYW#W#W#WYWYW#W#WYWYWYW#WYWYW#W#WYW#WYW#WYWYW#W#WYW#W#W#WYW#W#W#W#W#WYWYWYWYW#W#W#W#WYWYWYWYW#W#W#VNW#W#VNVNW#W#VNVNW#VNWUWUWMWMWMWMWMWUWUWUWUWMWUWUWUWMWUWUWUWMWUWMWUWUWUWUWMWMWMWMWTWTWMWMWTWTWMWTWMWTWMWMWMWTWMWTWTWTWMWMWTWMWMWMWTWTWMWTWTWTWMWMWTWTWMWTWTWTWMWMWMWTWMWMWTWTWMWTWTWTWUWUWMWMWUWMWMWMWMWUWMWMWMWTWMWMWMWTWMWTWMWMWTWMWMWMWMWTWMWMWTWTWMWTWTWTUYUYU>UYU>UYU>UYU>UYUYUYU>UYU>U>U>U>V:V:U>U>V:V:U>U>V:V:U>U>V:V:U>U>V:V:U>U>U>V:U>U>V:V:U>U>UYUYU>U>UYUYU>U>UYUYU>UYUYUYV:UYV:UYV:V:U/U/U/UYU/U/UYUYU/U/UYUYUYTTUYUYU/U/UYUYU/U/UYUYU/U/UYUYU/U/UYUYU/U/UYUYU/U/UYUYU/U/TTTTUUTTTTUUUUUUUUTTUUUUTTTTUUTTTTTTUUTTUUTTUUUUUPUPTLUPTLTLUPUPY>YBY>YBY>YBY>YBS:S;S:S;S:S:S;S;S;S;S:S:S:S:S;S:S:S:S;S:S:S:S;S:S:S;S:S:S:S0S:S:S0S0S:S0S0S0S:S0W-W-WFWFW-WFWFWFW-W-W-WFWFW-WFWFWFW-WFW-Y9Y9W(W(Y9Y9Y9W(W(Y9W(W(W(Y9W(W(W(W(VZVZW(W(VZW(W(W(W(VZW(W(VZW(VZVZW(VZVZW(VZW(W6W(W6W6W6W(W6W(W6W(W6W6VOW(VOW(W(W(VOW(W6W6W.W6W.W.W.W6W6W6W6VOY9Y9W(Y9Y9Y9W(W(W(W(W(VUY9Y9W(W(Y9VUY9VUY9Y9VUY9X#VUX#X#VUVUX#X#VUVUX#X#VUVUVUX#VUX#X#X#X#X#VUX#VUVUVUX#X#X#VUX#VUVUVUX#VUVUX#X#VUX#VUVUX#X#VUX#X#VUVUVUVUX#VUVUVUX#VUX#X#X#X#VUX#X#VUVUVUX#VUVUVUX#VUX#VUX#VUX#X#VSX#X#VSVSX#VSX#X#X#VSX#VSVSVSW7WSW7W7WSWSW7WSWSWSW7WSWSWSWSW7WSWSW7W7W7W,W7W7W,W,W7W,W7W,W7W7W,W,W7W,W7W,W7W7W,W,W7W,W7W,W7W7W7W,W7W7W,W,W7W,W7W,W7W7W,W,W7W,W7W9W7W7W7W9W7W9W7W9W7W7W7W9W9W9W9W9W7W7W9W9W7W9W9W9W7W9W7W9W7W9W7W7W7W9W7W7W7W9W7W9W9W9W9W9W9W<W9W9W<W<W9W9W9W<W9W<W9W<W9W<W<W<W9W9W9W<W9W9W9W<W9W<W9W<TLTLUUTLTLTLUUTLTMULTMULTMTMTMULULULTMULTMULTMTMULULTMULUETLUEUEUETLUETLTLTLUETLTLTLUETLUETLUEUEUETLTLTLTLTLUEUETLTLUETLUETLTLTLUETLUETLTLTLUEUETLTLUETLUETLUEUETLTLUETLTLTLUETLUETLUEUEUETLUEUETLTLUEUETLTLUETLTLUPTLUPTLUPUPUPX#X#VUVUX#X#VUVUX#X#VUX#W+W+W+WEW+W+W+WEW+WEWEWEW+WEW+W+WEWEW+WEWEWEW+W+WEWEW+W+WEW+WEW+W+W+WEW+X#W9X#X#X#W9W9W9W<W<W<W:W<W:W:W:W<W:W<W:WUWUW:W:W:WUW:W:W)W<W)W)W)W<W)W<W)W)W)W<W<W<W)W)W)W)W)W<W)W<W)W<W)W)W<W)WUX-X-X-WUWUX-X-WUX-X-X-WUWUW1WUWUW1W1W1WUWUWUW1WUW1W1W1T>UIUIUIUIULUIUIULULUIULULULUIUIULUIULUIUCUCU?U?UCUCU?U?SASZSASZX-X-X-VXX-VXX-VXX*X*VXVXVXX*VXX*VXX*VXX*X*X*X*VXX*X*X*VXX*X*VXVXX*VXVXVXVXX*VXVXVXX*VXVXX*X*VXX*VXX*VXX*WUWUWUWAWUWAWAWAWUWAWUWAWUWUWUWAWAWAWUWAWUWUWUW1WUW1W1W1TDTITITITITITDTITDTITDTDS4S=S4S4SXSXSXS@SXSXS@S@SXSXS@S@SXSXS@SXSXSXS@SXSXSXS@S@S@SXS@S@S@SXS@SXTDTITDTITDTITDTISMSMS.S.SMSMS.S.SMSMS.S.SMT$SMSMSMT$SMSMSMSMSMT$SMSMT$T$T$T$T$SKT$T$T$SKT$SKT$SKT$SKT$SKT$SKT$T$T$SKSKSKT$SKT$SKT$SKT$SKS3SJSJSJSJS3SJSJS3SOS3SOS3S3SOSOSOS3SOSOS3SOS3SOSOSGSGSGSOSOSOSGSOSGSOSOSOSGSOSOSGSGSOSOW>W>WVWVW>W>WVWVW>WVWVWVW>W>WVW>WVW>WVWVWVW>WVWVW>WVWVWVT-U#T-U#SJS7SJS7SJS7SJSJS7S7S7SJS7S7SJSJS7S7S7SJS7S7SJSJSOSGSOSGSOSGSGSGSOSGSOSGSOSOSOSISISISOSISGSGSGSISGSISGSIS>SWS>S>SWSWS>SWSWSWS>S>V$TPTPTPV(V(V(T=T=V(T=T=T=U@T=T=V(V(T=T=V(T=T=T=V(V(T=T=U@U@T=T=SOSOSPSOSPSOSPSPSOSOSOSPSOSPSPSPS>S>SPS>SPS>SPSPS6S6S6SRSRS6SRSRS6S6S6SRS6S6S6SRS6S6SRSRS6S6SRSRU<U<U<T1U<U<T1U<TPTPTPV.TPTPV.V.TPV.V.V.SPSPSDSPSDSPSDSPS6SRS6S6SDSRSDSRT/T/T0T0T/T0T/T/T/T/T0T0T0T0T/T0T/T0T/T0T0T0T;T;T0T;T0T0T;T;T0T;T0T;T0T0T0T;T0T;T0T;T0T0T;T;T0T;T;T;T0T;T;T;T0T;TGTGT;TGT;TGT;T;T;V.T;T;V.V.T;V.T;V.T;V.T;V.T;V.T;V.T;T0V.V.T0T0V.V.T0V.T0T0V.V.T0V.V.V.T0T0T0V.T0V.V.V.T;T;T0T0T;T;T0T0T;T;T0T;T;T;T0T;T0V.V.V.SESESESSSESSSSSSSESSSESSX;XDXDXDXDX;XDXDX;X;XDXDX;XDXDXDT3T3T5T3T5T3T5T5T3T3T5T3T3T3T5T3T3T3T5T5T3T3T5T5T3T3T5T5T.T0T.T.T0T0T.T0T.T0T.T.T.T0T.T.UMUMT0UMUMV.UMUMV.UMUMUMV.V.UMV.T0UMT0UMT0T0T0UMT0T0T0UMT0UMUMUMT0UMT0T0T0UMT0T0T0T0T.T.T.T0T.T.T0UMT0UMT0UMUMUMUMV.UMV.V.V.UMUMUMV.UMUMUMV.UMUMV.V.UMUMSESSSSSSXDXDXBXBXDXDXBXDXBXDXBXDXDXDXBXDXDXDXBXDXBXDXBXBXDXDXBXDXBXDXBXBXDXDXBXBXDXDXBXDXDXDXBXDXBXDXBXBXDXDXBXBT5T.T5T5T.T.T5T5",T=["Africa/Abidjan","Africa/Accra","Africa/Addis_Ababa","Africa/Algiers","Africa/Asmara","Africa/Bamako","Africa/Bangui","Africa/Banjul","Africa/Bissau","Africa/Blantyre","Africa/Brazzaville","Africa/Bujumbura","Africa/Cairo","Africa/Casablanca","Africa/Ceuta","Africa/Conakry","Africa/Dakar","Africa/Dar_es_Salaam","Africa/Djibouti","Africa/Douala","Africa/El_Aaiun","Africa/Freetown","Africa/Gaborone","Africa/Harare","Africa/Johannesburg","Africa/Juba","Africa/Kampala","Africa/Khartoum","Africa/Kigali","Africa/Kinshasa","Africa/Lagos","Africa/Libreville","Africa/Lome","Africa/Luanda","Africa/Lubumbashi","Africa/Lusaka","Africa/Malabo","Africa/Maputo","Africa/Maseru","Africa/Mbabane","Africa/Mogadishu","Africa/Monrovia","Africa/Nairobi","Africa/Ndjamena","Africa/Niamey","Africa/Nouakchott","Africa/Ouagadougou","Africa/Porto-Novo","Africa/Sao_Tome","Africa/Tripoli","Africa/Tunis","Africa/Windhoek","America/Adak","America/Anchorage","America/Anguilla","America/Antigua","America/Araguaina","America/Argentina/Buenos_Aires","America/Argentina/Catamarca","America/Argentina/Cordoba","America/Argentina/Jujuy","America/Argentina/La_Rioja","America/Argentina/Mendoza","America/Argentina/Rio_Gallegos","America/Argentina/Salta","America/Argentina/San_Juan","America/Argentina/San_Luis","America/Argentina/Tucuman","America/Argentina/Ushuaia","America/Aruba","America/Asuncion","America/Atikokan","America/Bahia","America/Bahia_Banderas","America/Barbados","America/Belem","America/Belize","America/Blanc-Sablon","America/Boa_Vista","America/Bogota","America/Boise","America/Cambridge_Bay","America/Campo_Grande","America/Cancun","America/Caracas","America/Cayenne","America/Cayman","America/Chicago","America/Chihuahua","America/Costa_Rica","America/Creston","America/Cuiaba","America/Curacao","America/Danmarkshavn","America/Dawson_Creek","America/Denver","America/Detroit","America/Dominica","America/Edmonton","America/Eirunepe","America/El_Salvador","America/Fort_Nelson","America/Fortaleza","America/Glace_Bay","America/Godthab","America/Goose_Bay","America/Grand_Turk","America/Grenada","America/Guadeloupe","America/Guatemala","America/Guayaquil","America/Guyana","America/Halifax","America/Havana","America/Hermosillo","America/Indiana/Indianapolis","America/Indiana/Knox","America/Indiana/Marengo","America/Indiana/Petersburg","America/Indiana/Tell_City","America/Indiana/Vincennes","America/Iqaluit","America/Jamaica","America/Juneau","America/Kentucky/Louisville","America/Kentucky/Monticello","America/Kralendijk","America/La_Paz","America/Lima","America/Los_Angeles","America/Lower_Princes","America/Maceio","America/Managua","America/Manaus","America/Marigot","America/Martinique","America/Matamoros","America/Mazatlan","America/Menominee","America/Merida","America/Mexico_City","America/Miquelon","America/Moncton","America/Monterrey","America/Montevideo","America/Montserrat","America/Nassau","America/New_York","America/Nome","America/Noronha","America/North_Dakota/Beulah","America/North_Dakota/New_Salem","America/Ojinaga","America/Panama","America/Pangnirtung","America/Paramaribo","America/Phoenix","America/Port-au-Prince","America/Port_of_Spain","America/Porto_Velho","America/Puerto_Rico","America/Punta_Arenas","America/Rankin_Inlet","America/Recife","America/Regina","America/Rio_Branco","America/Santarem","America/Santiago","America/Santo_Domingo","America/Sao_Paulo","America/Scoresbysund","America/Sitka","America/St_Barthelemy","America/St_Johns","America/St_Kitts","America/St_Lucia","America/St_Thomas","America/St_Vincent","America/Tegucigalpa","America/Thule","America/Thunder_Bay","America/Tijuana","America/Toronto","America/Tortola","America/Vancouver","America/Whitehorse","America/Winnipeg","America/Yakutat","America/Yellowknife","Antarctica/Casey","Antarctica/Davis","Antarctica/DumontDUrville","Antarctica/Macquarie","Antarctica/Mawson","Antarctica/McMurdo","Antarctica/Rothera","Antarctica/Syowa","Antarctica/Troll","Antarctica/Vostok","Arctic/Longyearbyen","Asia/Aden","Asia/Almaty","Asia/Amman","Asia/Anadyr","Asia/Aqtau","Asia/Aqtobe","Asia/Ashgabat","Asia/Atyrau","Asia/Baghdad","Asia/Bahrain","Asia/Baku","Asia/Bangkok","Asia/Barnaul","Asia/Beirut","Asia/Bishkek","Asia/Brunei","Asia/Chita","Asia/Choibalsan","Asia/Colombo","Asia/Damascus","Asia/Dhaka","Asia/Dili","Asia/Dubai","Asia/Dushanbe","Asia/Famagusta","Asia/Gaza","Asia/Hebron","Asia/Ho_Chi_Minh","Asia/Hong_Kong","Asia/Hovd","Asia/Irkutsk","Asia/Jakarta","Asia/Jayapura","Asia/Jerusalem","Asia/Kabul","Asia/Kamchatka","Asia/Karachi","Asia/Kathmandu","Asia/Khandyga","Asia/Kolkata","Asia/Krasnoyarsk","Asia/Kuala_Lumpur","Asia/Kuching","Asia/Kuwait","Asia/Macau","Asia/Magadan","Asia/Makassar","Asia/Manila","Asia/Muscat","Asia/Nicosia","Asia/Novokuznetsk","Asia/Novosibirsk","Asia/Omsk","Asia/Oral","Asia/Phnom_Penh","Asia/Pontianak","Asia/Pyongyang","Asia/Qatar","Asia/Qostanay","Asia/Qyzylorda","Asia/Riyadh","Asia/Sakhalin","Asia/Samarkand","Asia/Seoul","Asia/Shanghai","Asia/Singapore","Asia/Srednekolymsk","Asia/Taipei","Asia/Tashkent","Asia/Tbilisi","Asia/Tehran","Asia/Thimphu","Asia/Tokyo","Asia/Tomsk","Asia/Ulaanbaatar","Asia/Urumqi","Asia/Ust-Nera","Asia/Vientiane","Asia/Vladivostok","Asia/Yakutsk","Asia/Yangon","Asia/Yekaterinburg","Asia/Yerevan","Atlantic/Azores","Atlantic/Bermuda","Atlantic/Canary","Atlantic/Cape_Verde","Atlantic/Faroe","Atlantic/Madeira","Atlantic/Reykjavik","Atlantic/South_Georgia","Atlantic/St_Helena","Atlantic/Stanley","Australia/Adelaide","Australia/Brisbane","Australia/Broken_Hill","Australia/Currie","Australia/Darwin","Australia/Eucla","Australia/Hobart","Australia/Lord_Howe","Australia/Melbourne","Australia/Perth","Australia/Sydney","Etc/GMT","Etc/GMT+1","Etc/GMT+10","Etc/GMT+11","Etc/GMT+12","Etc/GMT+2","Etc/GMT+3","Etc/GMT+4","Etc/GMT+5","Etc/GMT+6","Etc/GMT+7","Etc/GMT+8","Etc/GMT+9","Etc/GMT-1","Etc/GMT-10","Etc/GMT-11","Etc/GMT-12","Etc/GMT-2","Etc/GMT-3","Etc/GMT-4","Etc/GMT-5","Etc/GMT-6","Etc/GMT-7","Etc/GMT-8","Etc/GMT-9","Etc/UTC","Europe/Amsterdam","Europe/Andorra","Europe/Astrakhan","Europe/Athens","Europe/Belgrade","Europe/Berlin","Europe/Bratislava","Europe/Brussels","Europe/Bucharest","Europe/Budapest","Europe/Busingen","Europe/Chisinau","Europe/Copenhagen","Europe/Dublin","Europe/Gibraltar","Europe/Guernsey","Europe/Helsinki","Europe/Isle_of_Man","Europe/Istanbul","Europe/Jersey","Europe/Kaliningrad","Europe/Kiev","Europe/Kirov","Europe/Lisbon","Europe/Ljubljana","Europe/London","Europe/Luxembourg","Europe/Madrid","Europe/Malta","Europe/Mariehamn","Europe/Minsk","Europe/Monaco","Europe/Moscow","Europe/Oslo","Europe/Paris","Europe/Podgorica","Europe/Prague","Europe/Riga","Europe/Rome","Europe/Samara","Europe/San_Marino","Europe/Sarajevo","Europe/Saratov","Europe/Simferopol","Europe/Skopje","Europe/Sofia","Europe/Stockholm","Europe/Tallinn","Europe/Tirane","Europe/Ulyanovsk","Europe/Uzhgorod","Europe/Vaduz","Europe/Vienna","Europe/Vilnius","Europe/Volgograd","Europe/Warsaw","Europe/Zagreb","Europe/Zaporozhye","Europe/Zurich","Indian/Antananarivo","Indian/Chagos","Indian/Christmas","Indian/Cocos","Indian/Comoro","Indian/Kerguelen","Indian/Mahe","Indian/Maldives","Indian/Mauritius","Indian/Mayotte","Indian/Reunion","Pacific/Apia","Pacific/Auckland","Pacific/Bougainville","Pacific/Chatham","Pacific/Chuuk","Pacific/Easter","Pacific/Efate","Pacific/Enderbury","Pacific/Fakaofo","Pacific/Fiji","Pacific/Funafuti","Pacific/Galapagos","Pacific/Gambier","Pacific/Guadalcanal","Pacific/Guam","Pacific/Honolulu","Pacific/Kiritimati","Pacific/Kosrae","Pacific/Kwajalein","Pacific/Majuro","Pacific/Marquesas","Pacific/Midway","Pacific/Nauru","Pacific/Niue","Pacific/Norfolk","Pacific/Noumea","Pacific/Pago_Pago","Pacific/Palau","Pacific/Pitcairn","Pacific/Pohnpei","Pacific/Port_Moresby","Pacific/Rarotonga","Pacific/Saipan","Pacific/Tahiti","Pacific/Tarawa","Pacific/Tongatapu","Pacific/Wake","Pacific/Wallis"];if(W=+W,!(-90<=(Y=+Y)&&Y<=90&&-180<=W&&W<=180))throw new RangeError("invalid coordinates");if(90<=Y)return"Etc/GMT";var S=-1,V=48*(180+W)/360.00000000000006,X=24*(90-Y)/180.00000000000003,Z=0|V,M=0|X,G=96*M+2*Z;for(G=56*U.charCodeAt(G)+U.charCodeAt(G+1)-1995;G+T.length<3136;)G=56*U.charCodeAt(G=8*(S=S+G+1)+4*(M=0|(X=2*(X-M)%2))+2*(Z=0|(V=2*(V-Z)%2))+2304)+U.charCodeAt(G+1)-1995;return T[G+T.length-3136]}"undefined"!=typeof module&&(module.exports=tzlookup);
function tzForCoord(lat,lon){
  /* 邊界窄帶修正：tz-lookup 網格在印尼巴布亞／PNG 邊界（141°E）附近會誤判成
     Pacific/Port_Moresby（UTC+10），Jayapura 本身就在這帶，實際為 Asia/Jayapura（UTC+9） */
  if(lat>-3.4 && lat<-1.6 && lon>139.5 && lon<141) return "Asia/Jayapura";
  return tzlookup(lat,lon);
}
function utcOffsetLabel(lat,lon,date){
  /* 先依座標判 IANA 時區，再以當下日期用 Intl 算實際 UTC offset，日光節約自動生效
     顯示用斜字體 𝑼𝑻𝑪（雪梨12月 𝑼𝑻𝑪+11、紐約12月 𝑼𝑻𝑪-5、柏林12月 𝑼𝑻𝑪+1、印度 𝑼𝑻𝑪+5:30）；
     offset 為 0 時只寫 𝑼𝑻𝑪，不加 +0（倫敦12月 𝑼𝑻𝑪） */
  try{
    var tz=tzForCoord(lat,lon);
    if(!tz) return "";
    var now=date||new Date();
    var parts=new Intl.DateTimeFormat("en-US",{timeZone:tz,year:"numeric",month:"2-digit",
      day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"})
      .formatToParts(now);
    var v={};
    parts.forEach(function(x){ v[x.type]=parseInt(x.value,10); });
    var asUTC=Date.UTC(v.year,v.month-1,v.day,v.hour%24,v.minute,v.second);
    var offMin=Math.round((asUTC-now.getTime())/60000);
    if(offMin===0) return "𝑼𝑻𝑪";
    var sign=offMin<0?"-":"+";
    var abs=Math.abs(offMin), h=Math.floor(abs/60), m=abs%60;
    return "𝑼𝑻𝑪"+sign+h+(m?":"+(m<10?"0":"")+m:"");
  }catch(e){ return ""; }
}
function localTimeLabel(lat,lon,date){
  /* 把解析當下的時間（台灣時間貼怪的這一刻）換算成座標當地時間，24 小時制 HH:MM，
     依座標 IANA 時區、含日光節約；不是怪的消失時間 */
  try{
    var tz=tzForCoord(lat,lon);
    if(!tz) return "";
    var parts=new Intl.DateTimeFormat("en-GB",{timeZone:tz,hour:"2-digit",
      minute:"2-digit",hourCycle:"h23"}).formatToParts(date||new Date());
    var v={};
    parts.forEach(function(x){ v[x.type]=x.value; });
    if(v.hour===undefined || v.minute===undefined) return "";
    return "𝑳𝒐𝒄𝒂𝒍 𝒕𝒊𝒎𝒆: "+String(+v.hour%24).padStart(2,"0")+":"+v.minute;
  }catch(e){ return ""; }
}
/* 「Despawns 23 分鐘後 (18:03)」：括號是消失當地鐘點。原文可能
   延遲才貼上，剩餘分鐘要依鐘點重算扣掉延遲，不能照抄 23。
   時區：有配到座標用座標 IANA；沒座標用原文州（美國）／國家
   中心點時區。取昨天／今天／明天三個發生時刻中剩餘最接近
   原文分鐘者；對不起來（時區猜錯、多時區國家中心點偏差等）
   就保留原文分鐘，不亂扣。 */
var US_STATE_TZ={AL:"America/Chicago",AK:"America/Anchorage",AZ:"America/Phoenix",
AR:"America/Chicago",CA:"America/Los_Angeles",CO:"America/Denver",CT:"America/New_York",
DE:"America/New_York",FL:"America/New_York",GA:"America/New_York",HI:"Pacific/Honolulu",
ID:"America/Boise",IL:"America/Chicago",IN:"America/Indiana/Indianapolis",IA:"America/Chicago",
KS:"America/Chicago",KY:"America/New_York",LA:"America/Chicago",ME:"America/New_York",
MD:"America/New_York",MA:"America/New_York",MI:"America/Detroit",MN:"America/Chicago",
MS:"America/Chicago",MO:"America/Chicago",MT:"America/Denver",NE:"America/Chicago",
NV:"America/Los_Angeles",NH:"America/New_York",NJ:"America/New_York",NM:"America/Denver",
NY:"America/New_York",NC:"America/New_York",ND:"America/Chicago",OH:"America/New_York",
OK:"America/Chicago",OR:"America/Los_Angeles",PA:"America/New_York",RI:"America/New_York",
SC:"America/New_York",SD:"America/Chicago",TN:"America/Chicago",TX:"America/Chicago",
UT:"America/Denver",VT:"America/New_York",VA:"America/New_York",WA:"America/Los_Angeles",
WV:"America/New_York",WI:"America/Chicago",WY:"America/Denver",DC:"America/New_York"};
function tzParts(tz,date){
  var parts=new Intl.DateTimeFormat("en-US",{timeZone:tz,year:"numeric",month:"2-digit",
    day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"})
    .formatToParts(date);
  var v={};
  parts.forEach(function(x){ v[x.type]=parseInt(x.value,10); });
  v.hour=v.hour%24;
  return v;
}
function tzOffsetMin(tz,date){
  var v=tzParts(tz,date);
  var asUTC=Date.UTC(v.year,v.month-1,v.day,v.hour,v.minute,v.second);
  return Math.round((asUTC-date.getTime())/60000);
}
function despawnTz(sp){
  try{
    if(sp.coord) return tzForCoord(sp.coord.lat,sp.coord.lon);
    var segs=String(sp.city||"").split(",").map(function(x){return x.trim();});
    for(var i=0;i<segs.length;i++){
      var st=usStateOf(segs[i]);
      if(st && US_STATE_TZ[st.abbr]) return US_STATE_TZ[st.abbr];
    }
    var code=sp.countryCode||codeFromFlag(sp.flag||"");
    if(code && COUNTRY_CENTROID[code]){
      var c=COUNTRY_CENTROID[code];
      return tzForCoord(c[0],c[1]);
    }
  }catch(e){}
  return null;
}
function effectiveMinutes(sp,nowMs){
  var stated=sp.minutes;
  if(stated===null || stated===undefined || !sp.despawnClock) return stated;
  try{
    var tz=despawnTz(sp);
    if(!tz) return stated;
    var now=(nowMs!==null && nowMs!==undefined)?nowMs
      :(sp.parseNow && Math.abs(Date.now()-sp.parseNow)>300000
        ?sp.parseNow:Date.now());
    var v=tzParts(tz,new Date(now));
    var best=null;
    [-1,0,1].forEach(function(dayOff){
      var wall=Date.UTC(v.year,v.month-1,v.day+dayOff,
        sp.despawnClock.h,sp.despawnClock.m,0);
      var epoch=wall-tzOffsetMin(tz,new Date(wall))*60000;
      epoch=wall-tzOffsetMin(tz,new Date(epoch))*60000;
      var rem=Math.floor((epoch-now)/60000);
      if(best===null || Math.abs(rem-stated)<Math.abs(best-stated)) best=rem;
    });
    /* 一致性：重算剩餘不可比原文多（+2 分鐘容忍取整），
       延遲最多扣 120 分鐘、過期最多 60 分鐘，超出視為
       鐘點／時區對不起來，保留原文分鐘 */
    if(best===null || best>stated+2 || stated-best>120 || best<-60)
      return stated;
    return Math.max(0,best);
  }catch(e){ return stated; }
}
/* 署名是同一個多行框：使用者自己決定幾行，每行行首空白原樣保留不 trim，
   只去掉最前／最後的空行，避免多出空白行 */
function sigLines(sig){
  var lines=String(sig==null?"":sig).split(/\r\n|\r|\n/);
  while(lines.length && lines[0].trim()==="") lines.shift();
  while(lines.length && lines[lines.length-1].trim()==="") lines.pop();
  return lines;
}
/* 網址署名：新格式 #sig=<整段多行署名編碼>；
   相容舊連結 #sig=<第一行>|<第二行>，自動合併成多行 */
function sigFromHash(hash){
  var m=String(hash||"").match(/^#sig=([\s\S]*)$/);
  if(!m) return null;
  var raw=m[1], bar=raw.indexOf("|");
  try{
    if(bar>=0){
      var a=decodeURIComponent(raw.slice(0,bar));
      var b=decodeURIComponent(raw.slice(bar+1));
      if(a&&b) return a+"\n"+b;
      return a||b;
    }
    return decodeURIComponent(raw);
  }catch(e){ return null; }
}
/* 多筆輸出排序（2026-12-29 使用者定案）：沒配到座標的排上面、
   有配到座標的排最下面；同組維持原文順序（stable），不影響配對本身 */
function orderSpawnsByCoord(spawns){
  var noCoord=[], withCoord=[];
  (spawns||[]).forEach(function(sp){
    if(sp && sp.coord) withCoord.push(sp); else noCoord.push(sp);
  });
  return noCoord.concat(withCoord);
}
function formatSpawn(sp,sig,script,nowMs){
  var lines=[];
  if(sp.sp){
    var dex="#"+String(sp.sp.dex).padStart(4,"0");
    var head=(SHINY[sp.sp.dex]?"✨ ":"")+dex+" "+sp.form.zhName+" "+scriptName(sp.sp.en,script);
    var tail=[];
    if(sp.gender) tail.push(sp.gender);
    if(sp.weather) tail.push(sp.weather);
    var typeIcons=sp.form.types.split("").map(function(t){return TYPE_ICONS[t]||"";}).join("");
    if(typeIcons) tail.push(typeIcons);
    if(tail.length) head+=" "+tail.join(" ");
    lines.push(head);
  }else{
    lines.push(sp.rawName||"（名稱未辨識）");
  }
  if(sp.ivPct!==null && sp.ivPct!==undefined){
    var ivLine="𝑰𝑽 "+(sp.ivPct>=100?"💯":sp.ivPct+"%");
    if(sp.iv) ivLine+=" (𝑨"+sp.iv[0]+"/𝑫"+sp.iv[1]+"/𝑺"+sp.iv[2]+")";
    lines.push(ivLine);
  }
  if(sp.cp || sp.level){
    var cpLine="";
    if(sp.cp) cpLine+="𝑪𝑷 "+sp.cp;
    if(sp.cp && sp.level) cpLine+="   ";
    if(sp.level) cpLine+="𝑳𝑽 "+sp.level+(String(sp.level)==="35"?"🈵":"");
    lines.push(cpLine);
  }
  if(sp.moves && sp.moves.length) lines.push(sp.moves.join(" / "));
  sp.extras.forEach(function(e){ lines.push(e); });
  var effMinutes=effectiveMinutes(sp,nowMs);
  if(effMinutes!==null && effMinutes!==undefined)
    lines.push(script==="el"
      ? "⌚ Εξαφανίζεται σε "+effMinutes+" "+(effMinutes===1?"λεπτό":"λεπτά")+" ⌚"
      : "⏰ "+effMinutes+" मिनट में गायब होगा ⏰");
  /* 輸出保證：國旗＋小地名＋城市，最多兩段，國家英文名永遠不出現 */
  var pcOut=sp.placeCleaned?{city:sp.city||"",code:sp.countryCode}
    :placeClean(sp.city||"",sp.countryCode||codeFromFlag(sp.flag||""));
  var flagOut=sp.flag||(pcOut.code?flagEmoji(pcOut.code):"");
  /* 輸出保證去重＋縮短：地名照原文（原文沒地名才用反查補），
     重複段只留一次（Zaragoza, Zaragoza → Zaragoza），
     顯示最多兩段小地名＋城市（Yuanlin, Changhua） */
  var placeLine=(flagOut+" "+shortenPlaceName(pcOut.city,
    sp.coord&&sp.coord.geo?sp.coord.geo:null)).trim();
  var localLine="";
  if(sp.coord){
    /* UTC offset 與 local time 用同一個解析當下時刻、同一座標 IANA 時區計算，
       保證兩者一致（含群島／各州分區與日光節約） */
    var nowDate=new Date();
    var utc=utcOffsetLabel(sp.coord.lat,sp.coord.lon,nowDate);
    if(utc) placeLine=placeLine?placeLine+"  "+utc:utc;
    localLine=localTimeLabel(sp.coord.lat,sp.coord.lon,nowDate);
  }
  if(placeLine) lines.push(placeLine);
  if(localLine) lines.push(localLine);
  sigLines(sig).forEach(function(l){ lines.push(l); });
  if(sp.coord) lines.push(formatCoord(sp.coord));
  else lines.push("座標未提供");
  return lines.join("\n");
}
function parseAll(raw,now,script){
  raw=normalizeGluedCoords(raw);
  var blocks=splitSpawns(raw);
  /* 座標專用區塊（座標集中在最前／標題前）不是怪：不進 spawns，
     其座標 block=-1 靠地理段配對；其餘區塊編號對照到怪的順序，
     座標在前／中／後／交錯都不推走編號、不靠位置硬配。 */
  var blockToSpawn=[], spawns=[];
  blocks.forEach(function(b){
    if(isCoordOnlyBlock(b)){ blockToSpawn.push(-1); return; }
    var parsed=parseBlock(b,spawns.length,now||Date.now(),script);
    /* 只有標頭／殘留、無物種無 IV/CP/等級的區塊不是怪，不進 spawns，
       免得假的一筆把座標配對推走；真怪解不出物種但有 IV 等欄位照留。 */
    if(!parsed.sp && !parsed.iv && !parsed.cp && !parsed.level){
      blockToSpawn.push(-1); return;
    }
    blockToSpawn.push(spawns.length);
    spawns.push(parsed);
  });
  var coords=extractCoords(raw,blocks,blockToSpawn);
  return {spawns:spawns,coords:coords};
}

module.exports = {
  parseAll: parseAll,
  formatSpawn: formatSpawn,
  orderSpawnsByCoord: orderSpawnsByCoord,
  assignCoords: assignCoords,
  assignCoordsVerified: assignCoordsVerified,
  pokedexBorderRescueKm: pokedexBorderRescueKm,
  prepareCoordVerification: prepareCoordVerification,
  reconcileSpawnGeo: reconcileSpawnGeo,
  geoUsable: geoUsable,
  reverseGeocode: reverseGeocode,
  reverseGeocodeFallback: reverseGeocodeFallback,
  geoFromBigDataCloud: geoFromBigDataCloud,
  forwardGeocode: forwardGeocode,
  countryCentroid: COUNTRY_CENTROID,
  distKm: distKm,
  placeSegNorm: placeSegNorm,
  placeSegMatch: placeSegMatch,
  placeSegAlias: PLACE_SEG_ALIAS,
  roundCoord5: roundCoord5,
  formatCoord: formatCoord,
  species: SPECIES,
  pogoFormById: POGO_FORM_BY_ID,
  pogoCostumeById: POGO_COSTUME_BY_ID,
  parsePogoCodes: parsePogoCodes,
  greek: greek,
  devanagari: devanagari
};
