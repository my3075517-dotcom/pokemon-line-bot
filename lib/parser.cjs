// Pokémon GO 報怪解析核心邏輯
// 由公開解析器 bao-guai-jie-xi-qi-2.html 抽出（資料表 + parseAll/formatSpawn/geo/時區），
// 介面（DOM）部分已移除。解析器改版後請重新抽出同步，勿手改此檔的資料表。
"use strict";
var SPECIES_DATA="Bulbasaur|妙蛙種子|ld;Ivysaur|妙蛙草|ld;Venusaur|妙蛙花|ld;Charmander|小火龍|j;Charmeleon|火恐龍|j;Charizard|噴火龍|jc;Squirtle|傑尼龜|k;Wartortle|卡咪龜|k;Blastoise|水箭龜|k;Caterpie|綠毛蟲|g;Metapod|鐵甲蛹|g;Butterfree|巴大蝶|gc;Weedle|獨角蟲|gd;Kakuna|鐵殼蛹|gd;Beedrill|大針蜂|gd;Pidgey|波波|ac;Pidgeotto|比比鳥|ac;Pidgeot|大比鳥|ac;Rattata|小拉達|a;Raticate|拉達|a;Spearow|烈雀|ac;Fearow|大嘴雀|ac;Ekans|阿柏蛇|d;Arbok|阿柏怪|d;Pikachu|皮卡丘|m;Raichu|雷丘|m;Sandshrew|穿山鼠|e;Sandslash|穿山王|e;Nidoran♀|尼多蘭|d;Nidorina|尼多娜|d;Nidoqueen|尼多后|de;Nidoran♂|尼多朗|d;Nidorino|尼多力諾|d;Nidoking|尼多王|de;Clefairy|皮皮|r;Clefable|皮可西|r;Vulpix|六尾|j;Ninetales|九尾|j;Jigglypuff|胖丁|ar;Wigglytuff|胖可丁|ar;Zubat|超音蝠|dc;Golbat|大嘴蝠|dc;Oddish|走路草|ld;Gloom|臭臭花|ld;Vileplume|霸王花|ld;Paras|派拉斯|gl;Parasect|派拉斯特|gl;Venonat|毛球|gd;Venomoth|摩魯蛾|gd;Diglett|地鼠|e;Dugtrio|三地鼠|e;Meowth|喵喵|a;Persian|貓老大|a;Psyduck|可達鴨|k;Golduck|哥達鴨|k;Mankey|猴怪|b;Primeape|火爆猴|b;Growlithe|卡蒂狗|j;Arcanine|風速狗|j;Poliwag|蚊香蝌蚪|k;Poliwhirl|蚊香君|k;Poliwrath|蚊香泳士|kb;Abra|凱西|n;Kadabra|勇基拉|n;Alakazam|胡地|n;Machop|腕力|b;Machoke|豪力|b;Machamp|怪力|b;Bellsprout|喇叭芽|ld;Weepinbell|口呆花|ld;Victreebel|大食花|ld;Tentacool|瑪瑙水母|kd;Tentacruel|毒刺水母|kd;Geodude|小拳石|fe;Graveler|隆隆石|fe;Golem|隆隆岩|fe;Ponyta|小火馬|j;Rapidash|烈焰馬|j;Slowpoke|呆呆獸|kn;Slowbro|呆殼獸|kn;Magnemite|小磁怪|mi;Magneton|三合一磁怪|mi;Farfetch’d|大蔥鴨|ac;Doduo|嘟嘟|ac;Dodrio|嘟嘟利|ac;Seel|小海獅|k;Dewgong|白海獅|ko;Grimer|臭泥|d;Muk|臭臭泥|d;Shellder|大舌貝|k;Cloyster|刺甲貝|ko;Gastly|鬼斯|hd;Haunter|鬼斯通|hd;Gengar|耿鬼|hd;Onix|大岩蛇|fe;Drowzee|催眠貘|n;Hypno|引夢貘人|n;Krabby|大鉗蟹|k;Kingler|巨鉗蟹|k;Voltorb|霹靂電球|m;Electrode|頑皮雷彈|m;Exeggcute|蛋蛋|ln;Exeggutor|椰蛋樹|ln;Cubone|卡拉卡拉|e;Marowak|嘎啦嘎啦|e;Hitmonlee|飛腿郎|b;Hitmonchan|快拳郎|b;Lickitung|大舌頭|a;Koffing|瓦斯彈|d;Weezing|雙彈瓦斯|d;Rhyhorn|獨角犀牛|ef;Rhydon|鑽角犀獸|ef;Chansey|吉利蛋|a;Tangela|蔓藤怪|l;Kangaskhan|袋獸|a;Horsea|墨海馬|k;Seadra|海刺龍|k;Goldeen|角金魚|k;Seaking|金魚王|k;Staryu|海星星|k;Starmie|寶石海星|kn;Mr. Mime|魔牆人偶|nr;Scyther|飛天螳螂|gc;Jynx|迷唇姐|on;Electabuzz|電擊獸|m;Magmar|鴨嘴火獸|j;Pinsir|凱羅斯|g;Tauros|肯泰羅|a;Magikarp|鯉魚王|k;Gyarados|暴鯉龍|kc;Lapras|拉普拉斯|ko;Ditto|百變怪|a;Eevee|伊布|a;Vaporeon|水伊布|k;Jolteon|雷伊布|m;Flareon|火伊布|j;Porygon|多邊獸|a;Omanyte|菊石獸|fk;Omastar|多刺菊石獸|fk;Kabuto|化石盔|fk;Kabutops|鐮刀盔|fk;Aerodactyl|化石翼龍|fc;Snorlax|卡比獸|a;Articuno|急凍鳥|oc;Zapdos|閃電鳥|mc;Moltres|火焰鳥|jc;Dratini|迷你龍|p;Dragonair|哈克龍|p;Dragonite|快龍|pc;Mewtwo|超夢|n;Mew|夢幻|n;Chikorita|菊草葉|l;Bayleef|月桂葉|l;Meganium|大竺葵|l;Cyndaquil|火球鼠|j;Quilava|火岩鼠|j;Typhlosion|火爆獸|j;Totodile|小鋸鱷|k;Croconaw|藍鱷|k;Feraligatr|大力鱷|k;Sentret|尾立|a;Furret|大尾立|a;Hoothoot|咕咕|ac;Noctowl|貓頭夜鷹|ac;Ledyba|芭瓢蟲|gc;Ledian|安瓢蟲|gc;Spinarak|圓絲蛛|gd;Ariados|阿利多斯|gd;Crobat|叉字蝠|dc;Chinchou|燈籠魚|km;Lanturn|電燈怪|km;Pichu|皮丘|m;Cleffa|皮寶寶|r;Igglybuff|寶寶丁|ar;Togepi|波克比|r;Togetic|波克基古|rc;Natu|天然雀|nc;Xatu|天然鳥|nc;Mareep|咩利羊|m;Flaaffy|茸茸羊|m;Ampharos|電龍|m;Bellossom|美麗花|l;Marill|瑪力露|kr;Azumarill|瑪力露麗|kr;Sudowoodo|樹才怪|f;Politoed|蚊香蛙皇|k;Hoppip|毽子草|lc;Skiploom|毽子花|lc;Jumpluff|毽子棉|lc;Aipom|長尾怪手|a;Sunkern|向日種子|l;Sunflora|向日花怪|l;Yanma|蜻蜻蜓|gc;Wooper|烏波|ke;Quagsire|沼王|ke;Espeon|太陽伊布|n;Umbreon|月亮伊布|q;Murkrow|黑暗鴉|qc;Slowking|呆呆王|kn;Misdreavus|夢妖|h;Unown|未知圖騰|n;Wobbuffet|果然翁|n;Girafarig|麒麟奇|an;Pineco|榛果球|g;Forretress|佛烈托斯|gi;Dunsparce|土龍弟弟|a;Gligar|天蠍|ec;Steelix|大鋼蛇|ie;Snubbull|布魯|r;Granbull|布魯皇|r;Qwilfish|千針魚|kd;Scizor|巨鉗螳螂|gi;Shuckle|壺壺|gf;Heracross|赫拉克羅斯|gb;Sneasel|狃拉|qo;Teddiursa|熊寶寶|a;Ursaring|圈圈熊|a;Slugma|熔岩蟲|j;Magcargo|熔岩蝸牛|jf;Swinub|小山豬|oe;Piloswine|長毛豬|oe;Corsola|太陽珊瑚|kf;Remoraid|鐵炮魚|k;Octillery|章魚桶|k;Delibird|信使鳥|oc;Mantine|巨翅飛魚|kc;Skarmory|盔甲鳥|ic;Houndour|戴魯比|qj;Houndoom|黑魯加|qj;Kingdra|刺龍王|kp;Phanpy|小小象|e;Donphan|頓甲|e;Porygon2|多邊獸Ⅱ|a;Stantler|驚角鹿|a;Smeargle|圖圖犬|a;Tyrogue|無畏小子|b;Hitmontop|戰舞郎|b;Smoochum|迷唇娃|on;Elekid|電擊怪|m;Magby|鴨嘴寶寶|j;Miltank|大奶罐|a;Blissey|幸福蛋|a;Raikou|雷公|m;Entei|炎帝|j;Suicune|水君|k;Larvitar|幼基拉斯|fe;Pupitar|沙基拉斯|fe;Tyranitar|班基拉斯|fq;Lugia|洛奇亞|nc;Ho-Oh|鳳王|jc;Celebi|時拉比|nl;Treecko|木守宮|l;Grovyle|森林蜥蜴|l;Sceptile|蜥蜴王|l;Torchic|火稚雞|j;Combusken|力壯雞|jb;Blaziken|火焰雞|jb;Mudkip|水躍魚|k;Marshtomp|沼躍魚|ke;Swampert|巨沼怪|ke;Poochyena|土狼犬|q;Mightyena|大狼犬|q;Zigzagoon|蛇紋熊|a;Linoone|直衝熊|a;Wurmple|刺尾蟲|g;Silcoon|甲殼繭|g;Beautifly|狩獵鳳蝶|gc;Cascoon|盾甲繭|g;Dustox|毒粉蛾|gd;Lotad|蓮葉童子|kl;Lombre|蓮帽小童|kl;Ludicolo|樂天河童|kl;Seedot|橡實果|l;Nuzleaf|長鼻葉|lq;Shiftry|狡猾天狗|lq;Taillow|傲骨燕|ac;Swellow|大王燕|ac;Wingull|長翅鷗|kc;Pelipper|大嘴鷗|kc;Ralts|拉魯拉絲|nr;Kirlia|奇魯莉安|nr;Gardevoir|沙奈朵|nr;Surskit|溜溜糖球|gk;Masquerain|雨翅蛾|gc;Shroomish|蘑蘑菇|l;Breloom|斗笠菇|lb;Slakoth|懶人獺|a;Vigoroth|過動猿|a;Slaking|請假王|a;Nincada|土居忍士|ge;Ninjask|鐵面忍者|gc;Shedinja|脫殼忍者|gh;Whismur|咕妞妞|a;Loudred|吼爆彈|a;Exploud|爆音怪|a;Makuhita|幕下力士|b;Hariyama|鐵掌力士|b;Azurill|露力麗|ar;Nosepass|朝北鼻|f;Skitty|向尾喵|a;Delcatty|優雅貓|a;Sableye|勾魂眼|qh;Mawile|大嘴娃|ir;Aron|可可多拉|if;Lairon|可多拉|if;Aggron|波士可多拉|if;Meditite|瑪沙那|bn;Medicham|恰雷姆|bn;Electrike|落雷獸|m;Manectric|雷電獸|m;Plusle|正電拍拍|m;Minun|負電拍拍|m;Volbeat|電螢蟲|g;Illumise|甜甜螢|g;Roselia|毒薔薇|ld;Gulpin|溶食獸|d;Swalot|吞食獸|d;Carvanha|利牙魚|kq;Sharpedo|巨牙鯊|kq;Wailmer|吼吼鯨|k;Wailord|吼鯨王|k;Numel|呆火駝|je;Camerupt|噴火駝|je;Torkoal|煤炭龜|j;Spoink|跳跳豬|n;Grumpig|噗噗豬|n;Spinda|晃晃斑|a;Trapinch|大顎蟻|e;Vibrava|超音波幼蟲|ep;Flygon|沙漠蜻蜓|ep;Cacnea|刺球仙人掌|l;Cacturne|夢歌仙人掌|lq;Swablu|青綿鳥|ac;Altaria|七夕青鳥|pc;Zangoose|貓鼬斬|a;Seviper|飯匙蛇|d;Lunatone|月石|fn;Solrock|太陽岩|fn;Barboach|泥泥鰍|ke;Whiscash|鯰魚王|ke;Corphish|龍蝦小兵|k;Crawdaunt|鐵螯龍蝦|kq;Baltoy|天秤偶|en;Claydol|念力土偶|en;Lileep|觸手百合|fl;Cradily|搖籃百合|fl;Anorith|太古羽蟲|fg;Armaldo|太古盔甲|fg;Feebas|醜醜魚|k;Milotic|美納斯|k;Castform|飄浮泡泡|a;Kecleon|變隱龍|a;Shuppet|怨影娃娃|h;Banette|詛咒娃娃|h;Duskull|夜巡靈|h;Dusclops|彷徨夜靈|h;Tropius|熱帶龍|lc;Chimecho|風鈴鈴|n;Absol|阿勃梭魯|q;Wynaut|小果然|n;Snorunt|雪童子|o;Glalie|冰鬼護|o;Spheal|海豹球|ok;Sealeo|海魔獅|ok;Walrein|帝牙海獅|ok;Clamperl|珍珠貝|k;Huntail|獵斑魚|k;Gorebyss|櫻花魚|k;Relicanth|古空棘魚|kf;Luvdisc|愛心魚|k;Bagon|寶貝龍|p;Shelgon|甲殼龍|p;Salamence|暴飛龍|pc;Beldum|鐵啞鈴|in;Metang|金屬怪|in;Metagross|巨金怪|in;Regirock|雷吉洛克|f;Regice|雷吉艾斯|o;Registeel|雷吉斯奇魯|i;Latias|拉帝亞斯|pn;Latios|拉帝歐斯|pn;Kyogre|蓋歐卡|k;Groudon|固拉多|e;Rayquaza|烈空坐|pc;Jirachi|基拉祈|in;Deoxys|代歐奇希斯|n;Turtwig|草苗龜|l;Grotle|樹林龜|l;Torterra|土台龜|le;Chimchar|小火焰猴|j;Monferno|猛火猴|jb;Infernape|烈焰猴|jb;Piplup|波加曼|k;Prinplup|波皇子|k;Empoleon|帝王拿波|ki;Starly|姆克兒|ac;Staravia|姆克鳥|ac;Staraptor|姆克鷹|ac;Bidoof|大牙狸|a;Bibarel|大尾狸|ak;Kricketot|圓法師|g;Kricketune|音箱蟀|g;Shinx|小貓怪|m;Luxio|勒克貓|m;Luxray|倫琴貓|m;Budew|含羞苞|ld;Roserade|羅絲雷朵|ld;Cranidos|頭蓋龍|f;Rampardos|戰槌龍|f;Shieldon|盾甲龍|fi;Bastiodon|護城龍|fi;Burmy|結草兒|g;Wormadam|結草貴婦|gl;Mothim|紳士蛾|gc;Combee|三蜜蜂|gc;Vespiquen|蜂女王|gc;Pachirisu|帕奇利茲|m;Buizel|泳圈鼬|k;Floatzel|浮潛鼬|k;Cherubi|櫻花寶|l;Cherrim|櫻花兒|l;Shellos|無殼海兔|k;Gastrodon|海兔獸|ke;Ambipom|雙尾怪手|a;Drifloon|飄飄球|hc;Drifblim|隨風球|hc;Buneary|捲捲耳|a;Lopunny|長耳兔|a;Mismagius|夢妖魔|h;Honchkrow|烏鴉頭頭|qc;Glameow|魅力喵|a;Purugly|東施喵|a;Chingling|鈴鐺響|n;Stunky|臭鼬噗|dq;Skuntank|坦克臭鼬|dq;Bronzor|銅鏡怪|in;Bronzong|青銅鐘|in;Bonsly|盆才怪|f;Mime Jr.|魔尼尼|nr;Happiny|小福蛋|a;Chatot|聒噪鳥|ac;Spiritomb|花岩怪|hq;Gible|圓陸鯊|pe;Gabite|尖牙陸鯊|pe;Garchomp|烈咬陸鯊|pe;Munchlax|小卡比獸|a;Riolu|利歐路|b;Lucario|路卡利歐|bi;Hippopotas|沙河馬|e;Hippowdon|河馬獸|e;Skorupi|鉗尾蠍|dg;Drapion|龍王蠍|dq;Croagunk|不良蛙|db;Toxicroak|毒骷蛙|db;Carnivine|尖牙籠|l;Finneon|螢光魚|k;Lumineon|霓虹魚|k;Mantyke|小球飛魚|kc;Snover|雪笠怪|lo;Abomasnow|暴雪王|lo;Weavile|瑪狃拉|qo;Magnezone|自爆磁怪|mi;Lickilicky|大舌舔|a;Rhyperior|超甲狂犀|ef;Tangrowth|巨蔓藤|l;Electivire|電擊魔獸|m;Magmortar|鴨嘴炎獸|j;Togekiss|波克基斯|rc;Yanmega|遠古巨蜓|gc;Leafeon|葉伊布|l;Glaceon|冰伊布|o;Gliscor|天蠍王|ec;Mamoswine|象牙豬|oe;Porygon-Z|多邊獸Ｚ|a;Gallade|艾路雷朵|nb;Probopass|大朝北鼻|fi;Dusknoir|黑夜魔靈|h;Froslass|雪妖女|oh;Rotom|洛托姆|mh;Uxie|由克希|n;Mesprit|艾姆利多|n;Azelf|亞克諾姆|n;Dialga|帝牙盧卡|ip;Palkia|帕路奇亞|kp;Heatran|席多藍恩|ji;Regigigas|雷吉奇卡斯|a;Giratina|騎拉帝納|hp;Cresselia|克雷色利亞|n;Phione|霏歐納|k;Manaphy|瑪納霏|k;Darkrai|達克萊伊|q;Shaymin|謝米|l;Arceus|阿爾宙斯|a;Victini|比克提尼|nj;Snivy|藤藤蛇|l;Servine|青藤蛇|l;Serperior|君主蛇|l;Tepig|暖暖豬|j;Pignite|炒炒豬|jb;Emboar|炎武王|jb;Oshawott|水水獺|k;Dewott|雙刃丸|k;Samurott|大劍鬼|k;Patrat|探探鼠|a;Watchog|步哨鼠|a;Lillipup|小約克|a;Herdier|哈約克|a;Stoutland|長毛狗|a;Purrloin|扒手貓|q;Liepard|酷豹|q;Pansage|花椰猴|l;Simisage|花椰猿|l;Pansear|爆香猴|j;Simisear|爆香猿|j;Panpour|冷水猴|k;Simipour|冷水猿|k;Munna|食夢夢|n;Musharna|夢夢蝕|n;Pidove|豆豆鴿|ac;Tranquill|咕咕鴿|ac;Unfezant|高傲雉雞|ac;Blitzle|斑斑馬|m;Zebstrika|雷電斑馬|m;Roggenrola|石丸子|f;Boldore|地幔岩|f;Gigalith|龐岩怪|f;Woobat|滾滾蝙蝠|nc;Swoobat|心蝙蝠|nc;Drilbur|螺釘地鼠|e;Excadrill|龍頭地鼠|ei;Audino|差不多娃娃|a;Timburr|搬運小匠|b;Gurdurr|鐵骨土人|b;Conkeldurr|修建老匠|b;Tympole|圓蝌蚪|k;Palpitoad|藍蟾蜍|ke;Seismitoad|蟾蜍王|ke;Throh|投摔鬼|b;Sawk|打擊鬼|b;Sewaddle|蟲寶包|gl;Swadloon|寶包繭|gl;Leavanny|保母蟲|gl;Venipede|百足蜈蚣|gd;Whirlipede|車輪毬|gd;Scolipede|蜈蚣王|gd;Cottonee|木棉球|lr;Whimsicott|風妖精|lr;Petilil|百合根娃娃|l;Lilligant|裙兒小姐|l;Basculin|野蠻鱸魚|k;Sandile|黑眼鱷|eq;Krokorok|混混鱷|eq;Krookodile|流氓鱷|eq;Darumaka|火紅不倒翁|j;Darmanitan|達摩狒狒|j;Maractus|沙鈴仙人掌|l;Dwebble|石居蟹|gf;Crustle|岩殿居蟹|gf;Scraggy|滑滑小子|qb;Scrafty|頭巾混混|qb;Sigilyph|象徵鳥|nc;Yamask|哭哭面具|h;Cofagrigus|死神棺|h;Tirtouga|原蓋海龜|kf;Carracosta|肋骨海龜|kf;Archen|始祖小鳥|fc;Archeops|始祖大鳥|fc;Trubbish|破破袋|d;Garbodor|灰塵山|d;Zorua|索羅亞|q;Zoroark|索羅亞克|q;Minccino|泡沫栗鼠|a;Cinccino|奇諾栗鼠|a;Gothita|哥德寶寶|n;Gothorita|哥德小童|n;Gothitelle|哥德小姐|n;Solosis|單卵細胞球|n;Duosion|雙卵細胞球|n;Reuniclus|人造細胞卵|n;Ducklett|鴨寶寶|kc;Swanna|舞天鵝|kc;Vanillite|迷你冰|o;Vanillish|多多冰|o;Vanilluxe|雙倍多多冰|o;Deerling|四季鹿|al;Sawsbuck|萌芽鹿|al;Emolga|電飛鼠|mc;Karrablast|蓋蓋蟲|g;Escavalier|騎士蝸牛|gi;Foongus|哎呀球菇|ld;Amoonguss|敗露球菇|ld;Frillish|輕飄飄|kh;Jellicent|胖嘟嘟|kh;Alomomola|保母曼波|k;Joltik|電電蟲|gm;Galvantula|電蜘蛛|gm;Ferroseed|種子鐵球|li;Ferrothorn|堅果啞鈴|li;Klink|齒輪兒|i;Klang|齒輪組|i;Klinklang|齒輪怪|i;Tynamo|麻麻小魚|m;Eelektrik|麻麻鰻|m;Eelektross|麻麻鰻魚王|m;Elgyem|小灰怪|n;Beheeyem|大宇怪|n;Litwick|燭光靈|hj;Lampent|燈火幽靈|hj;Chandelure|水晶燈火靈|hj;Axew|牙牙|p;Fraxure|斧牙龍|p;Haxorus|雙斧戰龍|p;Cubchoo|噴嚏熊|o;Beartic|凍原熊|o;Cryogonal|幾何雪花|o;Shelmet|小嘴蝸|g;Accelgor|敏捷蟲|g;Stunfisk|泥巴魚|em;Mienfoo|功夫鼬|b;Mienshao|師父鼬|b;Druddigon|赤面龍|p;Golett|泥偶小人|eh;Golurk|泥偶巨人|eh;Pawniard|駒刀小兵|qi;Bisharp|劈斬司令|qi;Bouffalant|爆炸頭水牛|a;Rufflet|毛頭小鷹|ac;Braviary|勇士雄鷹|ac;Vullaby|禿鷹丫頭|qc;Mandibuzz|禿鷹娜|qc;Heatmor|熔蟻獸|j;Durant|鐵蟻|gi;Deino|單首龍|qp;Zweilous|雙首暴龍|qp;Hydreigon|三首惡龍|qp;Larvesta|燃燒蟲|gj;Volcarona|火神蛾|gj;Cobalion|勾帕路翁|ib;Terrakion|代拉基翁|fb;Virizion|畢力吉翁|lb;Tornadus|龍捲雲|c;Thundurus|雷電雲|mc;Reshiram|萊希拉姆|pj;Zekrom|捷克羅姆|pm;Landorus|土地雲|ec;Kyurem|酋雷姆|po;Keldeo|凱路迪歐|kb;Meloetta|美洛耶塔|an;Genesect|蓋諾賽克特|gi;Chespin|哈力栗|l;Quilladin|胖胖哈力|l;Chesnaught|布里卡隆|lb;Fennekin|火狐狸|j;Braixen|長尾火狐|j;Delphox|妖火紅狐|jn;Froakie|呱呱泡蛙|k;Frogadier|呱頭蛙|k;Greninja|甲賀忍蛙|kq;Bunnelby|掘掘兔|a;Diggersby|掘地兔|ae;Fletchling|小箭雀|ac;Fletchinder|火箭雀|jc;Talonflame|烈箭鷹|jc;Scatterbug|粉蝶蟲|g;Spewpa|粉蝶蛹|g;Vivillon|彩粉蝶|gc;Litleo|小獅獅|ja;Pyroar|火炎獅|ja;Flabébé|花蓓蓓|r;Floette|花葉蒂|r;Florges|花潔夫人|r;Skiddo|坐騎小羊|l;Gogoat|坐騎山羊|l;Pancham|頑皮熊貓|b;Pangoro|流氓熊貓|bq;Furfrou|多麗米亞|a;Espurr|妙喵|n;Meowstic|超能妙喵|n;Honedge|獨劍鞘|ih;Doublade|雙劍鞘|ih;Aegislash|堅盾劍怪|ih;Spritzee|粉香香|r;Aromatisse|芳香精|r;Swirlix|綿綿泡芙|r;Slurpuff|胖甜妮|r;Inkay|好啦魷|qn;Malamar|烏賊王|qn;Binacle|龜腳腳|fk;Barbaracle|龜足巨鎧|fk;Skrelp|垃垃藻|dk;Dragalge|毒藻龍|dp;Clauncher|鐵臂槍蝦|k;Clawitzer|鋼炮臂蝦|k;Helioptile|傘電蜥|ma;Heliolisk|光電傘蜥|ma;Tyrunt|寶寶暴龍|fp;Tyrantrum|怪顎龍|fp;Amaura|冰雪龍|fo;Aurorus|冰雪巨龍|fo;Sylveon|仙子伊布|r;Hawlucha|摔角鷹人|bc;Dedenne|咚咚鼠|mr;Carbink|小碎鑽|fr;Goomy|黏黏寶|p;Sliggoo|黏美兒|p;Goodra|黏美龍|p;Klefki|鑰圈兒|ir;Phantump|小木靈|hl;Trevenant|朽木妖|hl;Pumpkaboo|南瓜精|hl;Gourgeist|南瓜怪人|hl;Bergmite|冰寶|o;Avalugg|冰岩怪|o;Noibat|嗡蝠|cp;Noivern|音波龍|cp;Xerneas|哲爾尼亞斯|r;Yveltal|伊裴爾塔爾|qc;Zygarde|基格爾德|pe;Diancie|蒂安希|fr;Hoopa|胡帕|nh;Volcanion|波爾凱尼恩|jk;Rowlet|木木梟|lc;Dartrix|投羽梟|lc;Decidueye|狙射樹梟|lh;Litten|火斑喵|j;Torracat|炎熱喵|j;Incineroar|熾焰咆哮虎|jq;Popplio|球球海獅|k;Brionne|花漾海獅|k;Primarina|西獅海壬|kr;Pikipek|小篤兒|ac;Trumbeak|喇叭啄鳥|ac;Toucannon|銃嘴大鳥|ac;Yungoos|貓鼬少|a;Gumshoos|貓鼬探長|a;Grubbin|強顎雞母蟲|g;Charjabug|蟲電寶|gm;Vikavolt|鍬農炮蟲|gm;Crabrawler|好勝蟹|b;Crabominable|好勝毛蟹|bo;Oricorio|花舞鳥|jc;Cutiefly|萌虻|gr;Ribombee|蝶結萌虻|gr;Rockruff|岩狗狗|f;Lycanroc|鬃岩狼人|f;Wishiwashi|弱丁魚|k;Mareanie|好壞星|dk;Toxapex|超壞星|dk;Mudbray|泥驢仔|e;Mudsdale|重泥挽馬|e;Dewpider|滴蛛|kg;Araquanid|滴蛛霸|kg;Fomantis|偽螳草|l;Lurantis|蘭螳花|l;Morelull|睡睡菇|lr;Shiinotic|燈罩夜菇|lr;Salandit|夜盜火蜥|dj;Salazzle|焰后蜥|dj;Stufful|童偶熊|ab;Bewear|穿著熊|ab;Bounsweet|甜竹竹|l;Steenee|甜舞妮|l;Tsareena|甜冷美后|l;Comfey|花療環環|r;Oranguru|智揮猩|an;Passimian|投擲猴|b;Wimpod|膽小蟲|gk;Golisopod|具甲武者|gk;Sandygast|沙丘娃|he;Palossand|噬沙堡爺|he;Pyukumuku|拳海參|k;Type: Null|屬性：空|a;Silvally|銀伴戰獸|a;Minior|小隕星|fc;Komala|樹枕尾熊|a;Turtonator|爆焰龜獸|jp;Togedemaru|托戈德瑪爾|mi;Mimikyu|謎擬Ｑ|hr;Bruxish|磨牙彩皮魚|kn;Drampa|老翁龍|ap;Dhelmise|破破舵輪|hl;Jangmo-o|心鱗寶|p;Hakamo-o|鱗甲龍|pb;Kommo-o|杖尾鱗甲龍|pb;Tapu Koko|卡璞・鳴鳴|mr;Tapu Lele|卡璞・蝶蝶|nr;Tapu Bulu|卡璞・哞哞|lr;Tapu Fini|卡璞・鰭鰭|kr;Cosmog|科斯莫古|n;Cosmoem|科斯莫姆|n;Solgaleo|索爾迦雷歐|ni;Lunala|露奈雅拉|nh;Nihilego|虛吾伊德|fd;Buzzwole|爆肌蚊|gb;Pheromosa|費洛美螂|gb;Xurkitree|電束木|m;Celesteela|鐵火輝夜|ic;Kartana|紙御劍|li;Guzzlord|惡食大王|qp;Necrozma|奈克洛茲瑪|n;Magearna|瑪機雅娜|ir;Marshadow|瑪夏多|bh;Poipole|毒貝比|d;Naganadel|四顎針龍|dp;Stakataka|壘磊石|fi;Blacephalon|砰頭小丑|jh;Zeraora|捷拉奧拉|m;Meltan|美錄坦|i;Melmetal|美錄梅塔|i;Grookey|敲音猴|l;Thwackey|啪咚猴|l;Rillaboom|轟擂金剛猩|l;Scorbunny|炎兔兒|j;Raboot|騰蹴小將|j;Cinderace|閃焰王牌|j;Sobble|淚眼蜥|k;Drizzile|變澀蜥|k;Inteleon|千面避役|k;Skwovet|貪心栗鼠|a;Greedent|藏飽栗鼠|a;Rookidee|稚山雀|c;Corvisquire|藍鴉|c;Corviknight|鋼鎧鴉|ci;Blipbug|索偵蟲|g;Dottler|天罩蟲|gn;Orbeetle|以歐路普|gn;Nickit|偷兒狐|q;Thievul|狐大盜|q;Gossifleur|幼棉棉|l;Eldegoss|白蓬蓬|l;Wooloo|毛辮羊|a;Dubwool|毛毛角羊|a;Chewtle|咬咬龜|k;Drednaw|暴噬龜|kf;Yamper|來電汪|m;Boltund|逐電犬|m;Rolycoly|小炭仔|f;Carkol|大炭車|fj;Coalossal|巨炭山|fj;Applin|啃果蟲|lp;Flapple|蘋裹龍|lp;Appletun|豐蜜龍|lp;Silicobra|沙包蛇|e;Sandaconda|沙螺蟒|e;Cramorant|古月鳥|ck;Arrokuda|刺梭魚|k;Barraskewda|戽斗尖梭|k;Toxel|毒電嬰|md;Toxtricity|顫弦蠑螈|md;Sizzlipede|燒火蚣|jg;Centiskorch|焚焰蚣|jg;Clobbopus|拳拳蛸|b;Grapploct|八爪武師|b;Sinistea|來悲茶|h;Polteageist|怖思壺|h;Hatenna|迷布莉姆|n;Hattrem|提布莉姆|n;Hatterene|布莉姆溫|nr;Impidimp|搗蛋小妖|qr;Morgrem|詐唬魔|qr;Grimmsnarl|長毛巨魔|qr;Obstagoon|堵攔熊|qa;Perrserker|喵頭目|i;Cursola|魔靈珊瑚|h;Sirfetch’d|蔥遊兵|b;Mr. Rime|踏冰人偶|on;Runerigus|死神板|eh;Milcery|小仙奶|r;Alcremie|霜奶仙|r;Falinks|列陣兵|b;Pincurchin|啪嚓海膽|m;Snom|雪吞蟲|og;Frosmoth|雪絨蛾|og;Stonjourner|巨石丁|f;Eiscue|冰砌鵝|o;Indeedee|愛管侍|na;Morpeko|莫魯貝可|mq;Cufant|銅象|i;Copperajah|大王銅象|i;Dracozolt|雷鳥龍|mp;Arctozolt|雷鳥海獸|mo;Dracovish|鰓魚龍|kp;Arctovish|鰓魚海獸|ko;Duraludon|鋁鋼龍|ip;Dreepy|多龍梅西亞|ph;Drakloak|多龍奇|ph;Dragapult|多龍巴魯托|ph;Zacian|蒼響|r;Zamazenta|藏瑪然特|b;Eternatus|無極汰那|dp;Kubfu|熊徒弟|b;Urshifu|武道熊師|bq;Zarude|薩戮德|ql;Regieleki|雷吉艾勒奇|m;Regidrago|雷吉鐸拉戈|p;Glastrier|雪暴馬|o;Spectrier|靈幽馬|h;Calyrex|蕾冠王|nl;Wyrdeer|詭角鹿|an;Kleavor|劈斧螳螂|gf;Ursaluna|月月熊|ea;Basculegion|幽尾玄魚|kh;Sneasler|大狃拉|bd;Overqwil|萬針魚|qd;Enamorus|眷戀雲|rc;Sprigatito|新葉喵|l;Floragato|蒂蕾喵|l;Meowscarada|魔幻假面喵|lq;Fuecoco|呆火鱷|j;Crocalor|炙燙鱷|j;Skeledirge|骨紋巨聲鱷|jh;Quaxly|潤水鴨|k;Quaxwell|湧躍鴨|k;Quaquaval|狂歡浪舞鴨|kb;Lechonk|愛吃豚|a;Oinkologne|飄香豚|a;Tarountula|團珠蛛|g;Spidops|操陷蛛|g;Nymble|豆蟋蟀|g;Lokix|烈腿蝗|gq;Pawmi|布撥|m;Pawmo|布土撥|mb;Pawmot|巴布土撥|mb;Tandemaus|一對鼠|a;Maushold|一家鼠|a;Fidough|狗仔包|r;Dachsbun|麻花犬|r;Smoliv|迷你芙|la;Dolliv|奧利紐|la;Arboliva|奧利瓦|la;Squawkabilly|怒鸚哥|ac;Nacli|鹽石寶|f;Naclstack|鹽石壘|f;Garganacl|鹽石巨靈|f;Charcadet|炭小侍|j;Armarouge|紅蓮鎧騎|jn;Ceruledge|蒼炎刃鬼|jh;Tadbulb|光蚪仔|m;Bellibolt|電肚蛙|m;Wattrel|電海燕|mc;Kilowattrel|大電海燕|mc;Maschiff|偶叫獒|q;Mabosstiff|獒教父|q;Shroodle|滋汁鼴|da;Grafaiai|塗標客|da;Bramblin|納噬草|lh;Brambleghast|怖納噬草|lh;Toedscool|原野水母|el;Toedscruel|陸地水母|el;Klawf|毛崖蟹|f;Capsakid|熱辣娃|l;Scovillain|狠辣椒|lj;Rellor|蟲滾泥|g;Rabsca|蟲甲聖|gn;Flittle|飄飄雛|n;Espathra|超能豔鴕|n;Tinkatink|小鍛匠|ri;Tinkatuff|巧鍛匠|ri;Tinkaton|巨鍛匠|ri;Wiglett|海地鼠|k;Wugtrio|三海地鼠|k;Bombirdier|下石鳥|cq;Finizen|波普海豚|k;Palafin|海豚俠|k;Varoom|噗隆隆|id;Revavroom|普隆隆姆|id;Cyclizar|摩托蜥|pa;Orthworm|拖拖蚓|i;Glimmet|晶光芽|fd;Glimmora|晶光花|fd;Greavard|墓仔狗|h;Houndstone|墓揚犬|h;Flamigo|纏紅鶴|cb;Cetoddle|走鯨|o;Cetitan|浩大鯨|o;Veluza|輕身鱈|kn;Dondozo|吃吼霸|k;Tatsugiri|米立龍|pk;Annihilape|棄世猴|bh;Clodsire|土王|de;Farigiraf|奇麒麟|an;Dudunsparce|土龍節節|a;Kingambit|仆斬將軍|qi;Great Tusk|雄偉牙|eb;Scream Tail|吼叫尾|rn;Brute Bonnet|猛惡菇|lq;Flutter Mane|振翼髮|hr;Slither Wing|爬地翅|gb;Sandy Shocks|沙鐵皮|me;Iron Treads|鐵轍跡|ei;Iron Bundle|鐵包袱|ok;Iron Hands|鐵臂膀|bm;Iron Jugulis|鐵脖頸|qc;Iron Moth|鐵毒蛾|jd;Iron Thorns|鐵荊棘|fm;Frigibax|涼脊龍|po;Arctibax|凍脊龍|po;Baxcalibur|戟脊龍|po;Gimmighoul|索財靈|h;Gholdengo|賽富豪|ih;Wo-Chien|古簡蝸|ql;Chien-Pao|古劍豹|qo;Ting-Lu|古鼎鹿|qe;Chi-Yu|古玉魚|qj;Roaring Moon|轟鳴月|pq;Iron Valiant|鐵武者|rb;Koraidon|故勒頓|bp;Miraidon|密勒頓|mp;Walking Wake|波盪水|kp;Iron Leaves|鐵斑葉|ln;Dipplin|裹蜜蟲|lp;Poltchageist|斯魔茶|lh;Sinistcha|來悲粗茶|lh;Okidogi|夠讚狗|db;Munkidori|願增猿|dn;Fezandipiti|吉雉雞|dr;Ogerpon|厄鬼椪|l;Archaludon|鋁鋼橋龍|ip;Hydrapple|蜜集大蛇|lp;Gouging Fire|破空焰|jp;Raging Bolt|猛雷鼓|mp;Iron Boulder|鐵磐岩|fn;Iron Crown|鐵頭殼|in;Terapagos|太樂巴戈斯|a;Pecharunt|桃歹郎|dh";
var FORM_DATA={"deoxys-attack":[386,"n"],"deoxys-defense":[386,"n"],"deoxys-speed":[386,"n"],"wormadam-sandy":[413,"ge"],"wormadam-trash":[413,"gi"],"shaymin-sky":[492,"lc"],"giratina-origin":[487,"hp"],"rotom-heat":[479,"mj"],"rotom-wash":[479,"mk"],"rotom-frost":[479,"mo"],"rotom-fan":[479,"mc"],"rotom-mow":[479,"ml"],"castform-sunny":[351,"j"],"castform-rainy":[351,"k"],"castform-snowy":[351,"o"],"basculin-blue-striped":[550,"k"],"darmanitan-zen":[555,"jn"],"meloetta-pirouette":[648,"ab"],"tornadus-therian":[641,"c"],"thundurus-therian":[642,"mc"],"landorus-therian":[645,"ec"],"kyurem-black":[646,"po"],"kyurem-white":[646,"po"],"keldeo-resolute":[647,"kb"],"meowstic-female":[678,"n"],"aegislash-blade":[681,"ih"],"pumpkaboo-small":[710,"hl"],"pumpkaboo-large":[710,"hl"],"pumpkaboo-super":[710,"hl"],"gourgeist-small":[711,"hl"],"gourgeist-large":[711,"hl"],"gourgeist-super":[711,"hl"],"venusaur-mega":[3,"ld"],"charizard-mega-x":[6,"jp"],"charizard-mega-y":[6,"jc"],"blastoise-mega":[9,"k"],"alakazam-mega":[65,"n"],"gengar-mega":[94,"hd"],"kangaskhan-mega":[115,"a"],"pinsir-mega":[127,"gc"],"gyarados-mega":[130,"kq"],"aerodactyl-mega":[142,"fc"],"mewtwo-mega-x":[150,"nb"],"mewtwo-mega-y":[150,"n"],"ampharos-mega":[181,"mp"],"scizor-mega":[212,"gi"],"heracross-mega":[214,"gb"],"houndoom-mega":[229,"qj"],"tyranitar-mega":[248,"fq"],"blaziken-mega":[257,"jb"],"gardevoir-mega":[282,"nr"],"mawile-mega":[303,"ir"],"aggron-mega":[306,"i"],"medicham-mega":[308,"bn"],"manectric-mega":[310,"m"],"banette-mega":[354,"h"],"absol-mega":[359,"q"],"garchomp-mega":[445,"pe"],"lucario-mega":[448,"bi"],"abomasnow-mega":[460,"lo"],"floette-eternal":[670,"r"],"latias-mega":[380,"pn"],"latios-mega":[381,"pn"],"swampert-mega":[260,"ke"],"sceptile-mega":[254,"lp"],"sableye-mega":[302,"qh"],"altaria-mega":[334,"pr"],"gallade-mega":[475,"nb"],"audino-mega":[531,"ar"],"sharpedo-mega":[319,"kq"],"slowbro-mega":[80,"kn"],"steelix-mega":[208,"ie"],"pidgeot-mega":[18,"ac"],"glalie-mega":[362,"o"],"diancie-mega":[719,"fr"],"metagross-mega":[376,"in"],"kyogre-primal":[382,"k"],"groudon-primal":[383,"ej"],"rayquaza-mega":[384,"pc"],"pikachu-rock-star":[25,"m"],"pikachu-belle":[25,"m"],"pikachu-pop-star":[25,"m"],"pikachu-phd":[25,"m"],"pikachu-libre":[25,"m"],"pikachu-cosplay":[25,"m"],"hoopa-unbound":[720,"nq"],"camerupt-mega":[323,"je"],"lopunny-mega":[428,"ab"],"salamence-mega":[373,"pc"],"beedrill-mega":[15,"gd"],"rattata-alola":[19,"qa"],"raticate-alola":[20,"qa"],"raticate-totem-alola":[20,"qa"],"pikachu-original-cap":[25,"m"],"pikachu-hoenn-cap":[25,"m"],"pikachu-sinnoh-cap":[25,"m"],"pikachu-unova-cap":[25,"m"],"pikachu-kalos-cap":[25,"m"],"pikachu-alola-cap":[25,"m"],"raichu-alola":[26,"mn"],"sandshrew-alola":[27,"oi"],"sandslash-alola":[28,"oi"],"vulpix-alola":[37,"o"],"ninetales-alola":[38,"or"],"diglett-alola":[50,"ei"],"dugtrio-alola":[51,"ei"],"meowth-alola":[52,"q"],"persian-alola":[53,"q"],"geodude-alola":[74,"fm"],"graveler-alola":[75,"fm"],"golem-alola":[76,"fm"],"grimer-alola":[88,"dq"],"muk-alola":[89,"dq"],"exeggutor-alola":[103,"lp"],"marowak-alola":[105,"jh"],"greninja-battle-bond":[658,"kq"],"greninja-ash":[658,"kq"],"zygarde-10-power-construct":[718,"pe"],"zygarde-50-power-construct":[718,"pe"],"zygarde-complete":[718,"pe"],"gumshoos-totem":[735,"a"],"vikavolt-totem":[738,"gm"],"oricorio-pom-pom":[741,"mc"],"oricorio-pau":[741,"nc"],"oricorio-sensu":[741,"hc"],"lycanroc-midnight":[745,"f"],"wishiwashi-school":[746,"k"],"lurantis-totem":[754,"l"],"salazzle-totem":[758,"dj"],"minior-orange-meteor":[774,"fc"],"minior-yellow-meteor":[774,"fc"],"minior-green-meteor":[774,"fc"],"minior-blue-meteor":[774,"fc"],"minior-indigo-meteor":[774,"fc"],"minior-violet-meteor":[774,"fc"],"minior-red":[774,"fc"],"minior-orange":[774,"fc"],"minior-yellow":[774,"fc"],"minior-green":[774,"fc"],"minior-blue":[774,"fc"],"minior-indigo":[774,"fc"],"minior-violet":[774,"fc"],"mimikyu-busted":[778,"hr"],"mimikyu-totem-disguised":[778,"hr"],"mimikyu-totem-busted":[778,"hr"],"kommo-o-totem":[784,"pb"],"magearna-original":[801,"ir"],"pikachu-partner-cap":[25,"m"],"marowak-totem":[105,"jh"],"ribombee-totem":[743,"gr"],"rockruff-own-tempo":[744,"f"],"lycanroc-dusk":[745,"f"],"araquanid-totem":[752,"kg"],"togedemaru-totem":[777,"mi"],"necrozma-dusk":[800,"ni"],"necrozma-dawn":[800,"nh"],"necrozma-ultra":[800,"np"],"pikachu-starter":[25,"m"],"eevee-starter":[133,"a"],"pikachu-world-cap":[25,"m"],"meowth-galar":[52,"i"],"ponyta-galar":[77,"n"],"rapidash-galar":[78,"nr"],"slowpoke-galar":[79,"n"],"slowbro-galar":[80,"dn"],"farfetchd-galar":[83,"b"],"weezing-galar":[110,"dr"],"mr-mime-galar":[122,"on"],"articuno-galar":[144,"nc"],"zapdos-galar":[145,"bc"],"moltres-galar":[146,"qc"],"slowking-galar":[199,"dn"],"corsola-galar":[222,"h"],"zigzagoon-galar":[263,"qa"],"linoone-galar":[264,"qa"],"darumaka-galar":[554,"o"],"darmanitan-galar-standard":[555,"o"],"darmanitan-galar-zen":[555,"oj"],"yamask-galar":[562,"eh"],"stunfisk-galar":[618,"ei"],"zygarde-10":[718,"pe"],"cramorant-gulping":[845,"ck"],"cramorant-gorging":[845,"ck"],"toxtricity-low-key":[849,"md"],"eiscue-noice":[875,"o"],"indeedee-female":[876,"na"],"morpeko-hangry":[877,"mq"],"zacian-crowned":[888,"ri"],"zamazenta-crowned":[889,"bi"],"eternatus-eternamax":[890,"dp"],"urshifu-rapid-strike":[892,"bk"],"zarude-dada":[893,"ql"],"calyrex-ice":[898,"no"],"calyrex-shadow":[898,"nh"],"venusaur-gmax":[3,"ld"],"charizard-gmax":[6,"jc"],"blastoise-gmax":[9,"k"],"butterfree-gmax":[12,"gc"],"pikachu-gmax":[25,"m"],"meowth-gmax":[52,"a"],"machamp-gmax":[68,"b"],"gengar-gmax":[94,"hd"],"kingler-gmax":[99,"k"],"lapras-gmax":[131,"ko"],"eevee-gmax":[133,"a"],"snorlax-gmax":[143,"a"],"garbodor-gmax":[569,"d"],"melmetal-gmax":[809,"i"],"rillaboom-gmax":[812,"l"],"cinderace-gmax":[815,"j"],"inteleon-gmax":[818,"k"],"corviknight-gmax":[823,"ci"],"orbeetle-gmax":[826,"gn"],"drednaw-gmax":[834,"kf"],"coalossal-gmax":[839,"fj"],"flapple-gmax":[841,"lp"],"appletun-gmax":[842,"lp"],"sandaconda-gmax":[844,"e"],"toxtricity-amped-gmax":[849,"md"],"centiskorch-gmax":[851,"jg"],"hatterene-gmax":[858,"nr"],"grimmsnarl-gmax":[861,"qr"],"alcremie-gmax":[869,"r"],"copperajah-gmax":[879,"i"],"duraludon-gmax":[884,"ip"],"urshifu-single-strike-gmax":[892,"bq"],"urshifu-rapid-strike-gmax":[892,"bk"],"toxtricity-low-key-gmax":[849,"md"],"growlithe-hisui":[58,"jf"],"arcanine-hisui":[59,"jf"],"voltorb-hisui":[100,"ml"],"electrode-hisui":[101,"ml"],"typhlosion-hisui":[157,"jh"],"qwilfish-hisui":[211,"qd"],"sneasel-hisui":[215,"bd"],"samurott-hisui":[503,"kq"],"lilligant-hisui":[549,"lb"],"zorua-hisui":[570,"ah"],"zoroark-hisui":[571,"ah"],"braviary-hisui":[628,"nc"],"sliggoo-hisui":[705,"ip"],"goodra-hisui":[706,"ip"],"avalugg-hisui":[713,"of"],"decidueye-hisui":[724,"lb"],"dialga-origin":[483,"ip"],"palkia-origin":[484,"kp"],"basculin-white-striped":[550,"k"],"basculegion-female":[902,"kh"],"enamorus-therian":[905,"rc"],"tauros-paldea-combat-breed":[128,"b"],"tauros-paldea-blaze-breed":[128,"bj"],"tauros-paldea-aqua-breed":[128,"bk"],"wooper-paldea":[194,"de"],"oinkologne-female":[916,"a"],"dudunsparce-three-segment":[982,"a"],"palafin-hero":[964,"k"],"maushold-family-of-three":[925,"a"],"tatsugiri-droopy":[978,"pk"],"tatsugiri-stretchy":[978,"pk"],"squawkabilly-blue-plumage":[931,"ac"],"squawkabilly-yellow-plumage":[931,"ac"],"squawkabilly-white-plumage":[931,"ac"],"gimmighoul-roaming":[999,"h"],"koraidon-limited-build":[1007,"bp"],"koraidon-sprinting-build":[1007,"bp"],"koraidon-swimming-build":[1007,"bp"],"koraidon-gliding-build":[1007,"bp"],"miraidon-low-power-mode":[1008,"mp"],"miraidon-drive-mode":[1008,"mp"],"miraidon-aquatic-mode":[1008,"mp"],"miraidon-glide-mode":[1008,"mp"],"ursaluna-bloodmoon":[901,"ea"],"ogerpon-wellspring-mask":[1017,"lk"],"ogerpon-hearthflame-mask":[1017,"lj"],"ogerpon-cornerstone-mask":[1017,"lf"],"terapagos-terastal":[1024,"a"],"terapagos-stellar":[1024,"a"],"clefable-mega":[36,"rc"],"victreebel-mega":[71,"ld"],"starmie-mega":[121,"kn"],"dragonite-mega":[149,"pc"],"meganium-mega":[154,"lr"],"feraligatr-mega":[160,"kp"],"skarmory-mega":[227,"ic"],"froslass-mega":[478,"oh"],"emboar-mega":[500,"jb"],"excadrill-mega":[530,"ei"],"scolipede-mega":[545,"gd"],"scrafty-mega":[560,"qb"],"eelektross-mega":[604,"m"],"chandelure-mega":[609,"hj"],"chesnaught-mega":[652,"lb"],"delphox-mega":[655,"jn"],"greninja-mega":[658,"kq"],"pyroar-mega":[668,"ja"],"floette-mega":[670,"r"],"malamar-mega":[687,"qn"],"barbaracle-mega":[689,"fb"],"dragalge-mega":[691,"dp"],"hawlucha-mega":[701,"bc"],"zygarde-mega":[718,"pe"],"drampa-mega":[780,"ap"],"falinks-mega":[870,"b"],"raichu-mega-x":[26,"m"],"raichu-mega-y":[26,"m"],"chimecho-mega":[358,"ni"],"absol-mega-z":[359,"qh"],"staraptor-mega":[398,"bc"],"garchomp-mega-z":[445,"p"],"lucario-mega-z":[448,"bi"],"heatran-mega":[485,"ji"],"darkrai-mega":[491,"q"],"golurk-mega":[623,"eh"],"meowstic-male-mega":[678,"n"],"crabominable-mega":[740,"bo"],"golisopod-mega":[768,"gi"],"magearna-mega":[801,"ir"],"magearna-original-mega":[801,"ir"],"zeraora-mega":[807,"m"],"scovillain-mega":[952,"lj"],"glimmora-mega":[970,"fd"],"tatsugiri-curly-mega":[978,"pk"],"tatsugiri-droopy-mega":[978,"pk"],"tatsugiri-stretchy-mega":[978,"pk"],"baxcalibur-mega":[998,"po"],"meowstic-female-mega":[678,"n"]};
var MOVE_DATA={"Pound":"拍擊","Karate Chop":"空手劈","Double Slap":"連環巴掌","Comet Punch":"連續拳","Mega Punch":"百萬噸重拳","Pay Day":"聚寶功","Fire Punch":"火焰拳","Ice Punch":"冰凍拳","Thunder Punch":"雷電拳","Scratch":"抓","Vise Grip":"夾住","Guillotine":"斷頭鉗","Razor Wind":"旋風刀","Swords Dance":"劍舞","Cut":"居合斬","Gust":"起風","Wing Attack":"翅膀攻擊","Whirlwind":"吹飛","Fly":"飛翔","Bind":"綁緊","Slam":"摔打","Vine Whip":"藤鞭","Stomp":"踩踏","Double Kick":"二連踢","Mega Kick":"百萬噸重踢","Jump Kick":"飛踢","Rolling Kick":"迴旋踢","Sand Attack":"潑沙","Headbutt":"頭錘","Horn Attack":"角撞","Fury Attack":"亂擊","Horn Drill":"角鑽","Tackle":"撞擊","Body Slam":"泰山壓頂","Wrap":"緊束","Take Down":"猛撞","Thrash":"大鬧一番","Double-Edge":"捨身衝撞","Tail Whip":"搖尾巴","Poison Sting":"毒針","Twineedle":"雙針","Pin Missile":"飛彈針","Leer":"瞪眼","Bite":"咬住","Growl":"叫聲","Roar":"吼叫","Sing":"唱歌","Supersonic":"超音波","Sonic Boom":"音爆","Disable":"定身法","Acid":"溶解液","Ember":"火花","Flamethrower":"噴射火焰","Mist":"白霧","Water Gun":"水槍","Hydro Pump":"水炮","Surf":"衝浪","Ice Beam":"冰凍光束","Blizzard":"暴風雪","Psybeam":"幻象光線","Bubble Beam":"泡沫光線","Aurora Beam":"極光束","Hyper Beam":"破壞光線","Peck":"啄","Drill Peck":"啄鑽","Submission":"地獄翻滾","Low Kick":"踢倒","Counter":"雙倍奉還","Seismic Toss":"地球上投","Strength":"怪力","Absorb":"吸取","Mega Drain":"超級吸取","Leech Seed":"寄生種子","Growth":"生長","Razor Leaf":"飛葉快刀","Solar Beam":"日光束","Poison Powder":"毒粉","Stun Spore":"麻痺粉","Sleep Powder":"催眠粉","Petal Dance":"花瓣舞","String Shot":"吐絲","Dragon Rage":"龍之怒","Fire Spin":"火焰旋渦","Thunder Shock":"電擊","Thunderbolt":"十萬伏特","Thunder Wave":"電磁波","Thunder":"打雷","Rock Throw":"落石","Earthquake":"地震","Fissure":"地裂","Dig":"挖洞","Toxic":"劇毒","Confusion":"念力","Psychic":"精神強念","Hypnosis":"催眠術","Meditate":"瑜伽姿勢","Agility":"高速移動","Quick Attack":"電光一閃","Rage":"憤怒","Teleport":"瞬間移動","Night Shade":"黑夜魔影","Mimic":"模仿","Screech":"刺耳聲","Double Team":"影子分身","Recover":"自我再生","Harden":"變硬","Minimize":"變小","Smokescreen":"煙幕","Confuse Ray":"奇異之光","Withdraw":"縮入殼中","Defense Curl":"變圓","Barrier":"屏障","Light Screen":"光牆","Haze":"黑霧","Reflect":"反射壁","Focus Energy":"聚氣","Bide":"忍耐","Metronome":"揮指","Mirror Move":"鸚鵡學舌","Self-Destruct":"自爆","Egg Bomb":"炸蛋","Lick":"舌舔","Smog":"濁霧","Sludge":"污泥攻擊","Bone Club":"骨棒","Fire Blast":"大字爆炎","Waterfall":"攀瀑","Clamp":"貝殼夾擊","Swift":"高速星星","Skull Bash":"火箭頭錘","Spike Cannon":"尖刺加農炮","Constrict":"纏繞","Amnesia":"瞬間失憶","Kinesis":"折彎湯匙","Soft-Boiled":"生蛋","High Jump Kick":"飛膝踢","Glare":"大蛇瞪眼","Dream Eater":"食夢","Poison Gas":"毒瓦斯","Barrage":"投球","Leech Life":"吸血","Lovely Kiss":"惡魔之吻","Sky Attack":"神鳥猛擊","Transform":"變身","Bubble":"泡沫","Dizzy Punch":"迷昏拳","Spore":"蘑菇孢子","Flash":"閃光","Psywave":"精神波","Splash":"躍起","Acid Armor":"溶化","Crabhammer":"蟹鉗錘","Explosion":"大爆炸","Fury Swipes":"亂抓","Bonemerang":"骨頭回力鏢","Rest":"睡覺","Rock Slide":"岩崩","Hyper Fang":"必殺門牙","Sharpen":"稜角化","Conversion":"紋理","Tri Attack":"三重攻擊","Super Fang":"憤怒門牙","Slash":"劈開","Substitute":"替身","Struggle":"掙扎","Sketch":"寫生","Triple Kick":"三連踢","Thief":"小偷","Spider Web":"蛛網","Mind Reader":"心之眼","Nightmare":"惡夢","Flame Wheel":"火焰輪","Snore":"打鼾","Curse":"詛咒","Flail":"抓狂","Conversion 2":"紋理２","Aeroblast":"氣旋攻擊","Cotton Spore":"棉孢子","Reversal":"起死回生","Spite":"怨恨","Powder Snow":"細雪","Protect":"守住","Mach Punch":"音速拳","Scary Face":"鬼面","Feint Attack":"出奇一擊","Sweet Kiss":"天使之吻","Belly Drum":"腹鼓","Sludge Bomb":"污泥炸彈","Mud-Slap":"擲泥","Octazooka":"章魚桶炮","Spikes":"撒菱","Zap Cannon":"電磁炮","Foresight":"識破","Destiny Bond":"同命","Perish Song":"滅亡之歌","Icy Wind":"冰凍之風","Detect":"看穿","Bone Rush":"骨棒亂打","Lock-On":"鎖定","Outrage":"逆鱗","Sandstorm":"沙暴","Giga Drain":"終極吸取","Endure":"挺住","Charm":"撒嬌","Rollout":"滾動","False Swipe":"點到為止","Swagger":"虛張聲勢","Milk Drink":"喝牛奶","Spark":"電光","Fury Cutter":"連斬","Steel Wing":"鋼翼","Mean Look":"黑色目光","Attract":"迷人","Sleep Talk":"夢話","Heal Bell":"治癒鈴聲","Return":"報恩","Present":"禮物","Frustration":"遷怒","Safeguard":"神秘守護","Pain Split":"分擔痛楚","Sacred Fire":"神聖之火","Magnitude":"震級","Dynamic Punch":"爆裂拳","Megahorn":"超級角擊","Dragon Breath":"龍息","Baton Pass":"接棒","Encore":"再來一次","Pursuit":"追打","Rapid Spin":"高速旋轉","Sweet Scent":"甜甜香氣","Iron Tail":"鐵尾","Metal Claw":"金屬爪","Vital Throw":"借力摔","Morning Sun":"晨光","Synthesis":"光合作用","Moonlight":"月光","Hidden Power":"覺醒力量","Cross Chop":"十字劈","Twister":"龍捲風","Rain Dance":"求雨","Sunny Day":"大晴天","Crunch":"咬碎","Mirror Coat":"鏡面反射","Psych Up":"自我暗示","Extreme Speed":"神速","Ancient Power":"原始之力","Shadow Ball":"暗影球","Future Sight":"預知未來","Rock Smash":"碎岩","Whirlpool":"潮旋","Beat Up":"圍攻","Fake Out":"擊掌奇襲","Uproar":"吵鬧","Stockpile":"蓄力","Spit Up":"噴出","Swallow":"吞下","Heat Wave":"熱風","Hail":"冰雹","Torment":"無理取鬧","Flatter":"吹捧","Will-O-Wisp":"鬼火","Memento":"臨別禮物","Facade":"硬撐","Focus Punch":"真氣拳","Smelling Salts":"清醒","Follow Me":"看我嘛","Nature Power":"自然之力","Charge":"充電","Taunt":"挑釁","Helping Hand":"幫助","Trick":"戲法","Role Play":"扮演","Wish":"祈願","Assist":"借助","Ingrain":"扎根","Superpower":"蠻力","Magic Coat":"魔法反射","Recycle":"回收利用","Revenge":"報復","Brick Break":"劈瓦","Yawn":"哈欠","Knock Off":"拍落","Endeavor":"蠻幹","Eruption":"噴火","Skill Swap":"特性互換","Imprison":"封印","Refresh":"煥然一新","Grudge":"怨念","Snatch":"搶奪","Secret Power":"秘密之力","Dive":"潛水","Arm Thrust":"猛推","Camouflage":"保護色","Tail Glow":"螢火","Luster Purge":"潔淨光芒","Mist Ball":"薄霧球","Feather Dance":"羽毛舞","Teeter Dance":"搖晃舞","Blaze Kick":"火焰踢","Mud Sport":"玩泥巴","Ice Ball":"冰球","Needle Arm":"尖刺臂","Slack Off":"偷懶","Hyper Voice":"巨聲","Poison Fang":"劇毒牙","Crush Claw":"撕裂爪","Blast Burn":"爆炸烈焰","Hydro Cannon":"加農水炮","Meteor Mash":"彗星拳","Astonish":"驚嚇","Weather Ball":"氣象球","Aromatherapy":"芳香治療","Fake Tears":"假哭","Air Cutter":"空氣利刃","Overheat":"過熱","Odor Sleuth":"氣味偵測","Rock Tomb":"岩石封鎖","Silver Wind":"銀色旋風","Metal Sound":"金屬音","Grass Whistle":"草笛","Tickle":"搔癢","Cosmic Power":"宇宙力量","Water Spout":"噴水","Signal Beam":"信號光束","Shadow Punch":"暗影拳","Extrasensory":"神通力","Sky Uppercut":"衝天拳","Sand Tomb":"流沙地獄","Sheer Cold":"絕對零度","Muddy Water":"濁流","Bullet Seed":"種子機關槍","Aerial Ace":"燕返","Icicle Spear":"冰錐","Iron Defense":"鐵壁","Block":"擋路","Howl":"長嚎","Dragon Claw":"龍爪","Frenzy Plant":"瘋狂植物","Bulk Up":"健美","Bounce":"彈跳","Mud Shot":"泥巴射擊","Poison Tail":"毒尾","Covet":"渴望","Volt Tackle":"伏特攻擊","Magical Leaf":"魔法葉","Water Sport":"玩水","Calm Mind":"冥想","Leaf Blade":"葉刃","Dragon Dance":"龍之舞","Rock Blast":"岩石爆擊","Shock Wave":"電擊波","Water Pulse":"水之波動","Doom Desire":"破滅之願","Psycho Boost":"精神突進","Roost":"羽棲","Gravity":"重力","Miracle Eye":"奇跡之眼","Wake-Up Slap":"喚醒巴掌","Hammer Arm":"臂錘","Gyro Ball":"陀螺球","Healing Wish":"治癒之願","Brine":"鹽水","Natural Gift":"自然之恩","Feint":"佯攻","Pluck":"啄食","Tailwind":"順風","Acupressure":"點穴","Metal Burst":"金屬爆炸","U-turn":"急速折返","Close Combat":"近身戰","Payback":"以牙還牙","Assurance":"惡意追擊","Embargo":"查封","Fling":"投擲","Psycho Shift":"精神轉移","Trump Card":"王牌","Heal Block":"回復封鎖","Wring Out":"絞緊","Power Trick":"力量戲法","Gastro Acid":"胃液","Lucky Chant":"幸運咒語","Me First":"搶先一步","Copycat":"仿效","Power Swap":"力量互換","Guard Swap":"防守互換","Punishment":"懲罰","Last Resort":"珍藏","Worry Seed":"煩惱種子","Sucker Punch":"突襲","Toxic Spikes":"毒菱","Heart Swap":"心靈互換","Aqua Ring":"水流環","Magnet Rise":"電磁飄浮","Flare Blitz":"閃焰衝鋒","Force Palm":"發勁","Aura Sphere":"波導彈","Rock Polish":"岩石打磨","Poison Jab":"毒擊","Dark Pulse":"惡之波動","Night Slash":"暗襲要害","Aqua Tail":"水流尾","Seed Bomb":"種子炸彈","Air Slash":"空氣斬","X-Scissor":"十字剪","Bug Buzz":"蟲鳴","Dragon Pulse":"龍之波動","Dragon Rush":"龍之俯衝","Power Gem":"力量寶石","Drain Punch":"吸取拳","Vacuum Wave":"真空波","Focus Blast":"真氣彈","Energy Ball":"能量球","Brave Bird":"勇鳥猛攻","Earth Power":"大地之力","Switcheroo":"掉包","Giga Impact":"終極衝擊","Nasty Plot":"詭計","Bullet Punch":"子彈拳","Avalanche":"雪崩","Ice Shard":"冰礫","Shadow Claw":"暗影爪","Thunder Fang":"雷電牙","Ice Fang":"冰凍牙","Fire Fang":"火焰牙","Shadow Sneak":"影子偷襲","Mud Bomb":"泥巴炸彈","Psycho Cut":"精神利刃","Zen Headbutt":"意念頭錘","Mirror Shot":"鏡光射擊","Flash Cannon":"加農光炮","Rock Climb":"攀岩","Defog":"清除濃霧","Trick Room":"戲法空間","Draco Meteor":"流星群","Discharge":"放電","Lava Plume":"噴煙","Leaf Storm":"飛葉風暴","Power Whip":"強力鞭打","Rock Wrecker":"岩石炮","Cross Poison":"十字毒刃","Gunk Shot":"垃圾射擊","Iron Head":"鐵頭","Magnet Bomb":"磁鐵炸彈","Stone Edge":"尖石攻擊","Captivate":"誘惑","Stealth Rock":"隱形岩","Grass Knot":"打草結","Chatter":"喋喋不休","Judgment":"制裁光礫","Bug Bite":"蟲咬","Charge Beam":"充電光束","Wood Hammer":"木槌","Aqua Jet":"水流噴射","Attack Order":"攻擊指令","Defend Order":"防禦指令","Heal Order":"回復指令","Head Smash":"雙刃頭錘","Double Hit":"二連擊","Roar of Time":"時光咆哮","Spacial Rend":"亞空裂斬","Lunar Dance":"新月舞","Crush Grip":"捏碎","Magma Storm":"熔岩風暴","Dark Void":"暗黑洞","Seed Flare":"種子閃光","Ominous Wind":"奇異之風","Shadow Force":"暗影潛襲","Hone Claws":"磨爪","Wide Guard":"廣域防守","Guard Split":"防守平分","Power Split":"力量平分","Wonder Room":"奇妙空間","Psyshock":"精神衝擊","Venoshock":"毒液衝擊","Autotomize":"身體輕量化","Rage Powder":"憤怒粉","Telekinesis":"意念移物","Magic Room":"魔法空間","Smack Down":"擊落","Storm Throw":"山嵐摔","Flame Burst":"烈焰濺射","Sludge Wave":"污泥波","Quiver Dance":"蝶舞","Heavy Slam":"重磅衝撞","Synchronoise":"同步干擾","Electro Ball":"電球","Soak":"浸水","Flame Charge":"蓄能焰襲","Coil":"盤蜷","Low Sweep":"下盤踢","Acid Spray":"酸液炸彈","Foul Play":"欺詐","Simple Beam":"單純光束","Entrainment":"找夥伴","After You":"您先請","Round":"輪唱","Echoed Voice":"回聲","Chip Away":"逐步擊破","Clear Smog":"清除之煙","Stored Power":"輔助力量","Quick Guard":"快速防守","Ally Switch":"交換場地","Scald":"熱水","Shell Smash":"破殼","Heal Pulse":"治癒波動","Hex":"禍不單行","Sky Drop":"自由落體","Shift Gear":"換檔","Circle Throw":"巴投","Incinerate":"燒盡","Quash":"延後","Acrobatics":"雜技","Reflect Type":"鏡面屬性","Retaliate":"報仇","Final Gambit":"搏命","Bestow":"傳遞禮物","Inferno":"煉獄","Water Pledge":"水之誓約","Fire Pledge":"火之誓約","Grass Pledge":"草之誓約","Volt Switch":"伏特替換","Struggle Bug":"蟲之抵抗","Bulldoze":"重踏","Frost Breath":"冰息","Dragon Tail":"龍尾","Work Up":"自我激勵","Electroweb":"電網","Wild Charge":"瘋狂伏特","Drill Run":"直衝鑽","Dual Chop":"二連劈","Heart Stamp":"愛心印章","Horn Leech":"木角","Sacred Sword":"聖劍","Razor Shell":"貝殼刃","Heat Crash":"高溫重壓","Leaf Tornado":"青草攪拌器","Steamroller":"瘋狂滾壓","Cotton Guard":"棉花防守","Night Daze":"暗黑爆破","Psystrike":"精神擊破","Tail Slap":"掃尾拍打","Hurricane":"暴風","Head Charge":"爆炸頭突擊","Gear Grind":"齒輪飛盤","Searing Shot":"火焰彈","Techno Blast":"高科技光炮","Relic Song":"古老之歌","Secret Sword":"神秘之劍","Glaciate":"冰封世界","Bolt Strike":"雷擊","Blue Flare":"青焰","Fiery Dance":"火之舞","Freeze Shock":"冰凍伏特","Ice Burn":"極寒冷焰","Snarl":"大聲咆哮","Icicle Crash":"冰柱墜擊","V-create":"Ｖ熱焰","Fusion Flare":"交錯火焰","Fusion Bolt":"交錯閃電","Flying Press":"飛身重壓","Mat Block":"掀榻榻米","Belch":"打嗝","Rototiller":"耕地","Sticky Web":"黏黏網","Fell Stinger":"致命針刺","Phantom Force":"潛靈奇襲","Trick-or-Treat":"萬聖夜","Noble Roar":"戰吼","Ion Deluge":"等離子浴","Parabolic Charge":"拋物面充電","Forest’s Curse":"森林詛咒","Petal Blizzard":"落英繽紛","Freeze-Dry":"冷凍乾燥","Disarming Voice":"魅惑之聲","Parting Shot":"拋下狠話","Topsy-Turvy":"顛倒","Draining Kiss":"吸取之吻","Crafty Shield":"戲法防守","Flower Shield":"鮮花防守","Grassy Terrain":"青草場地","Misty Terrain":"薄霧場地","Electrify":"輸電","Play Rough":"嬉鬧","Fairy Wind":"妖精之風","Moonblast":"月亮之力","Boomburst":"爆音波","Fairy Lock":"妖精之鎖","King’s Shield":"王者盾牌","Play Nice":"和睦相處","Confide":"密語","Diamond Storm":"鑽石風暴","Steam Eruption":"蒸汽爆炸","Hyperspace Hole":"異次元洞","Water Shuriken":"飛水手裡劍","Mystical Fire":"魔法火焰","Spiky Shield":"尖刺防守","Aromatic Mist":"芳香薄霧","Eerie Impulse":"怪異電波","Venom Drench":"毒液陷阱","Powder":"粉塵","Geomancy":"大地掌控","Magnetic Flux":"磁場操控","Happy Hour":"歡樂時光","Electric Terrain":"電氣場地","Dazzling Gleam":"魔法閃耀","Celebrate":"慶祝","Hold Hands":"牽手","Baby-Doll Eyes":"圓瞳","Nuzzle":"蹭蹭臉頰","Hold Back":"手下留情","Infestation":"死纏爛打","Power-Up Punch":"增強拳","Oblivion Wing":"死亡之翼","Thousand Arrows":"千箭齊發","Thousand Waves":"千波激盪","Land’s Wrath":"大地神力","Light of Ruin":"破滅之光","Origin Pulse":"根源波動","Precipice Blades":"斷崖之劍","Dragon Ascent":"畫龍點睛","Hyperspace Fury":"異次元猛攻","Breakneck Blitz":"究極無敵大衝撞","All-Out Pummeling":"全力無雙激烈拳","Supersonic Skystrike":"極速俯衝轟烈撞","Acid Downpour":"強酸劇毒滅絕雨","Tectonic Rage":"地隆嘯天大終結","Continental Crush":"毀天滅地巨岩墜","Savage Spin-Out":"絕對捕食迴旋斬","Never-Ending Nightmare":"無盡暗夜之誘惑","Corkscrew Crash":"超絕螺旋連擊","Inferno Overdrive":"超強極限爆焰彈","Hydro Vortex":"超級水流大漩渦","Bloom Doom":"絢爛繽紛花怒放","Gigavolt Havoc":"終極伏特狂雷閃","Shattered Psyche":"至高精神破壞波","Subzero Slammer":"激狂大地萬里冰","Devastating Drake":"究極巨龍震天地","Black Hole Eclipse":"黑洞吞噬萬物滅","Twinkle Tackle":"可愛星星飛天撞","Catastropika":"皮卡皮卡必殺擊","Shore Up":"集沙","First Impression":"迎頭一擊","Baneful Bunker":"碉堡","Spirit Shackle":"縫影","Darkest Lariat":"ＤＤ金勾臂","Sparkling Aria":"泡影的詠歎調","Ice Hammer":"冰錘","Floral Healing":"花療","High Horsepower":"十萬馬力","Strength Sap":"吸取力量","Solar Blade":"日光刃","Leafage":"樹葉","Spotlight":"聚光燈","Toxic Thread":"毒絲","Laser Focus":"磨礪","Gear Up":"輔助齒輪","Throat Chop":"地獄突刺","Pollen Puff":"花粉團","Anchor Shot":"擲錨","Psychic Terrain":"精神場地","Lunge":"猛撲","Fire Lash":"火焰鞭","Power Trip":"囂張","Burn Up":"燃盡","Speed Swap":"速度互換","Smart Strike":"修長之角","Purify":"淨化","Revelation Dance":"覺醒之舞","Core Enforcer":"核心懲罰者","Trop Kick":"熱帶踢","Instruct":"號令","Beak Blast":"鳥嘴加農炮","Clanging Scales":"鱗片噪音","Dragon Hammer":"龍錘","Brutal Swing":"狂舞揮打","Aurora Veil":"極光幕","Sinister Arrow Raid":"遮天蔽日暗影箭","Malicious Moonsault":"極惡飛躍粉碎擊","Oceanic Operetta":"海神莊嚴交響樂","Guardian of Alola":"巨人衛士・阿羅拉","Soul-Stealing 7-Star Strike":"七星奪魂腿","Stoked Sparksurfer":"駕雷馭電戲衝浪","Pulverizing Pancake":"認真起來大爆擊","Extreme Evoboost":"九彩昇華齊聚頂","Genesis Supernova":"起源超新星大爆炸","Shell Trap":"陷阱甲殼","Fleur Cannon":"花朵加農炮","Psychic Fangs":"精神之牙","Stomping Tantrum":"跺腳","Shadow Bone":"暗影之骨","Accelerock":"衝岩","Liquidation":"水流裂破","Prismatic Laser":"稜鏡鐳射","Spectral Thief":"暗影偷盜","Sunsteel Strike":"流星閃衝","Moongeist Beam":"暗影之光","Tearful Look":"淚眼汪汪","Zing Zap":"麻麻刺刺","Nature’s Madness":"自然之怒","Multi-Attack":"多屬性攻擊","10,000,000 Volt Thunderbolt":"千萬伏特","Mind Blown":"驚爆大頭","Plasma Fists":"等離子閃電拳","Photon Geyser":"光子噴湧","Light That Burns the Sky":"焚天滅世熾光爆","Searing Sunraze Smash":"日光迴旋下蒼穹","Menacing Moonraze Maelstrom":"月華飛濺落靈霄","Let’s Snuggle Forever":"親密無間大亂揍","Splintered Stormshards":"狼嘯石牙颶風暴","Clangorous Soulblaze":"熾魂熱舞烈音爆","Zippy Zap":"電電加速","Splishy Splash":"滔滔衝浪","Floaty Fall":"飄飄墜落","Pika Papow":"閃閃雷光","Bouncy Bubble":"活活氣泡","Buzzy Buzz":"麻麻電擊","Sizzly Slide":"熊熊火爆","Glitzy Glow":"嘩嘩氣場","Baddy Bad":"壞壞領域","Sappy Seed":"茁茁轟炸","Freezy Frost":"冰冰霜凍","Sparkly Swirl":"亮亮風暴","Veevee Volley":"砰砰擊破","Double Iron Bash":"鋼拳雙擊","Max Guard":"極巨防壁","Dynamax Cannon":"極巨炮","Snipe Shot":"狙擊","Jaw Lock":"緊咬不放","Stuff Cheeks":"大快朵頤","No Retreat":"背水一戰","Tar Shot":"瀝青射擊","Magic Powder":"魔法粉","Dragon Darts":"龍箭","Teatime":"茶會","Octolock":"蛸固","Bolt Beak":"電喙","Fishious Rend":"鰓咬","Court Change":"換場","Max Flare":"極巨火爆","Max Flutterby":"極巨蟲蠱","Max Lightning":"極巨閃電","Max Strike":"極巨攻擊","Max Knuckle":"極巨拳鬥","Max Phantasm":"極巨幽魂","Max Hailstorm":"極巨寒冰","Max Ooze":"極巨酸毒","Max Geyser":"極巨水流","Max Airstream":"極巨飛衝","Max Starfall":"極巨妖精","Max Wyrmwind":"極巨龍騎","Max Mindstorm":"極巨超能","Max Rockfall":"極巨岩石","Max Quake":"極巨大地","Max Darkness":"極巨惡霸","Max Overgrowth":"極巨草原","Max Steelspike":"極巨鋼鐵","Clangorous Soul":"魂舞烈音爆","Body Press":"撲擊","Decorate":"裝飾","Drum Beating":"鼓擊","Snap Trap":"捕獸夾","Pyro Ball":"火焰球","Behemoth Blade":"巨獸斬","Behemoth Bash":"巨獸彈","Aura Wheel":"氣場輪","Breaking Swipe":"廣域破壞","Branch Poke":"木枝突刺","Overdrive":"破音","Apple Acid":"蘋果酸","Grav Apple":"萬有引力","Spirit Break":"靈魂衝擊","Strange Steam":"神奇蒸汽","Life Dew":"生命水滴","Obstruct":"攔堵","False Surrender":"假跪真撞","Meteor Assault":"流星突擊","Eternabeam":"無極光束","Steel Beam":"鐵蹄光線","Expanding Force":"廣域戰力","Steel Roller":"鐵滾輪","Scale Shot":"鱗射","Meteor Beam":"流星光束","Shell Side Arm":"臂貝武器","Misty Explosion":"薄霧炸裂","Grassy Glide":"青草滑梯","Rising Voltage":"電力上升","Terrain Pulse":"大地波動","Skitter Smack":"爬擊","Burning Jealousy":"妒火","Lash Out":"洩憤","Poltergeist":"靈騷","Corrosive Gas":"腐蝕氣體","Coaching":"指導","Flip Turn":"快速折返","Triple Axel":"三旋擊","Dual Wingbeat":"雙翼","Scorching Sands":"熱沙大地","Jungle Healing":"叢林治療","Wicked Blow":"暗冥強擊","Surging Strikes":"水流連打","Thunder Cage":"雷電囚籠","Dragon Energy":"巨龍威能","Freezing Glare":"冰冷視線","Fiery Wrath":"怒火中燒","Thunderous Kick":"雷鳴蹴擊","Glacial Lance":"雪矛","Astral Barrage":"星碎","Eerie Spell":"詭異咒語","Dire Claw":"剋命爪","Psyshield Bash":"屏障猛攻","Power Shift":"力量轉換","Stone Axe":"岩斧","Springtide Storm":"陽春風暴","Mystical Power":"神秘之力","Raging Fury":"大憤慨","Wave Crash":"波動衝","Chloroblast":"葉綠爆震","Mountain Gale":"冰山風","Victory Dance":"勝利之舞","Headlong Rush":"突飛猛撲","Barb Barrage":"毒千針","Esper Wing":"氣場之翼","Bitter Malice":"冤冤相報","Shelter":"閉關","Triple Arrows":"三連箭","Infernal Parade":"群魔亂舞","Ceaseless Edge":"秘劍・千重濤","Bleakwind Storm":"枯葉風暴","Wildbolt Storm":"鳴雷風暴","Sandsear Storm":"熱沙風暴","Lunar Blessing":"新月祈禱","Take Heart":"勇氣填充","Tera Blast":"太晶爆發","Silk Trap":"線阱","Axe Kick":"下壓踢","Last Respects":"掃墓","Lumina Crash":"琉光衝激","Order Up":"上菜","Jet Punch":"噴射拳","Spicy Extract":"辣椒精華","Spin Out":"疾速轉輪","Population Bomb":"鼠數兒","Ice Spinner":"冰旋","Glaive Rush":"巨劍突擊","Revival Blessing":"復生祈禱","Salt Cure":"鹽醃","Triple Dive":"三連鑽","Mortal Spin":"晶光轉轉","Doodle":"描繪","Fillet Away":"甩肉","Kowtow Cleave":"仆斬","Flower Trick":"千變萬花","Torch Song":"閃焰高歌","Aqua Step":"流水旋舞","Raging Bull":"怒牛","Make It Rain":"淘金潮","Psyblade":"精神劍","Hydro Steam":"水蒸氣","Ruination":"大災難","Collision Course":"全開猛撞","Electro Drift":"閃電猛衝","Shed Tail":"斷尾","Chilly Reception":"冷笑話","Tidy Up":"大掃除","Snowscape":"雪景","Pounce":"蟲撲","Trailblaze":"起草","Chilling Water":"潑冷水","Hyper Drill":"強力鑽","Twin Beam":"雙光束","Rage Fist":"憤怒之拳","Armor Cannon":"鎧農炮","Bitter Blade":"悔念劍","Double Shock":"電光雙擊","Gigaton Hammer":"巨力錘","Comeuppance":"復仇","Aqua Cutter":"水波刀","Blazing Torque":"灼熱暴衝","Wicked Torque":"黑暗暴衝","Noxious Torque":"劇毒暴衝","Combat Torque":"格鬥暴衝","Magical Torque":"魔法暴衝","Blood Moon":"血月","Matcha Gotcha":"刷刷茶炮","Syrup Bomb":"糖漿炸彈","Ivy Cudgel":"棘藤棒","Electro Shot":"電光束","Tera Starstorm":"晶光星群","Fickle Beam":"隨機光","Burning Bulwark":"火焰守護","Thunderclap":"迅雷","Mighty Cleave":"強刃攻擊","Tachyon Cutter":"迅子利刃","Hard Press":"硬壓","Dragon Cheer":"龍聲鼓舞","Alluring Voice":"魅誘之聲","Temper Flare":"豁出去","Supercell Slam":"閃電強襲","Psychic Noise":"精神噪音","Upper Hand":"快手還擊","Malignant Chain":"邪毒鎖鏈","Nihil Light":"歸無之光","Shadow Rush":"黑暗猛撞","Shadow Blast":"黑暗氣旋","Shadow Blitz":"黑暗突擊","Shadow Bolt":"黑暗十萬伏特","Shadow Break":"黑暗碎擊","Shadow Chill":"黑暗急凍","Shadow End":"黑暗終結","Shadow Fire":"黑暗烈焰","Shadow Rave":"黑暗狂歡","Shadow Storm":"黑暗暴風","Shadow Wave":"黑暗波動","Shadow Down":"黑暗降防","Shadow Half":"黑暗半減","Shadow Hold":"黑暗束縛","Shadow Mist":"黑暗黑霧","Shadow Panic":"黑暗恐慌","Shadow Shed":"黑暗消除","Shadow Sky":"黑暗天空"};
var SHINY_RANGES="1-488,491-492,495-717,719,722-745,747-763,765-770,775-777,779-788,791-800,805-806,808-823,827-828,831-832,840-842,848-851,854-867,870,872-873,876-877,884,888-889,894-895,899-901,903-904,906-916,919-930,935-939,944-945,948-949,957-962,965-966,968,971-975,977,979-980,982-983,996-1000";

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
SPECIES_BY_NORM["nidoran female"]=SPECIES[28];
SPECIES_BY_NORM["nidoran male"]=SPECIES[31];
SPECIES_BY_NORM["nidoran"]=SPECIES[28];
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
  CX:[-10.4,105.7],CC:[-12.2,96.9]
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
  "tonga":"TO","kiribati":"KI","tuvalu":"TV","nauru":"NR","palau":"PW",
  "marshall islands":"MH","micronesia":"FM","federated states of micronesia":"FM",
  "new caledonia":"NC","nouvelle-calédonie":"NC","nouvelle caledonie":"NC",
  "french polynesia":"PF","polynésie française":"PF","polynesie francaise":"PF",
  "northern mariana islands":"MP","cook islands":"CK","niue":"NU","tokelau":"TK",
  "wallis and futuna":"WF","wallis et futuna":"WF","norfolk island":"NF",
  "christmas island":"CX","cocos keeling islands":"CC","cocos islands":"CC"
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
  "俄羅斯":"RU","土耳其":"TR","以色列":"IL","埃及":"EG","南非":"ZA","肯亞":"KE"
};
/* 本身就是城市名的國家名，保留當城市（如 🇸🇬 Singapore） */
var CITY_STATE_NAMES = {"singapore":1,"monaco":1,"luxembourg":1,"san marino":1,"vatican city":1,"新加坡":1};
/* 城市名裡含國家字但不可拆的 */
var PLACE_KEEP = {"mexico city":1,"panama city":1,"kuwait city":1,"guatemala city":1,
  "belize city":1,"djibouti city":1,"little india":1,"chinatown":1};
var REGION_FLAG_CODE = {"england":"GB","scotland":"GB","wales":"GB","northern ireland":"GB"};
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
  var origSegs=originalPlace?dedupePlaceName(originalPlace).split(",")
    .map(function(x){return x.trim();}).filter(Boolean):null;
  if(origSegs && origSegs.length===1){
    var only=null;
    segs.forEach(function(seg){
      if(!only && placeSegDedupeKey(seg)===placeSegDedupeKey(origSegs[0])) only=seg;
    });
    if(only && !isStreetSeg(only)) return only;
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
  if(/^\d+$/.test(norm)) return "";
  if(norm.split(" ").every(function(w){return DESCRIPTOR_NOISE[w];})) return "";
  if(COSTUME_BY_PHRASE[norm]) return COSTUME_BY_PHRASE[norm];
  for(var i=0;i<COSTUME_PHRASES.length;i++){
    var p=COSTUME_PHRASES[i];
    var idx=(" "+norm+" ").indexOf(" "+p+" ");
    if(idx>=0){
      function keep(s){
        return s.split(" ").filter(function(w){
          return w && !DESCRIPTOR_NOISE[w] && w!=="costume" && w!=="outfit";
        }).join(" ");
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
        return acc+(/^\d+$/.test(part)?"":" ")+part;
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
function isResidue(line){
  var l=line.trim();
  if(!l) return true;
  if(/pogocoordinates/i.test(l)) return true;
  if(/Non-?VIP Trainer/i.test(l)) return true;
  if(/use\s*<\/setup/i.test(l)) return true;
  if(/^-#\s*use/i.test(l)) return true;
  if(l==="圖片"||l==="應用"||l==="身分圖示") return true;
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
    var startsNew=false;
    if(/^#{2,3}\s+/.test(t)) startsNew=true;
    else if(/^Pokemon\s*:/i.test(t)) startsNew=true;
    else if(cur.length && blockHasIV(cur.join("\n"))){
      /* 短標籤頻道每筆先一行天氣：<a:sunny_boosted:id> (Boosted)，
         這行屬於下一隻，要在這裡切，不要黏到上一筆 */
      if(/<a?:[A-Za-z0-9_~\-]*(?:sunny|rainy|cloudy|windy|snowy|foggy|partly)[A-Za-z0-9_~\-]*:\d+>/i.test(t)
         && /^\(?boosted\)?$/i.test(stripMarkup(t))) startsNew=true;
      else if(/:flag_[a-z]{2}:/i.test(t) && blockHasIV(t)) startsNew=true;
      else if(lineStartsSpecies(t) && !/despawn|moveset|evol|^\s*⚔|\b(GL|UL|ML|LC)\s*(?:#|No\.?|Rank)/i.test(t)) startsNew=true;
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
      (/⚔/.test(l) || /\b(GL|UL|ML|LC)\s*(?:#|No\.?|Rank)/i.test(clean)
       || /\b(Great|Ultra|Master) League\s*(?:#|No\.?|Rank)/i.test(clean)
       || /\b(evolves?|evolution|evolved form)\b/i.test(clean)
       || /^\s*(➡️|→|->)/.test(clean) || /進化/.test(clean));
    var pri=isExtraLine?2:(idx<2?0:1);
    var n=" "+normName(clean)+" ";
    SPECIES.forEach(function(sp){
      var key=normName(sp.en);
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
function formDisplay(sp,prefixZh,suffixZh,xy){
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
  return zhName+" "+devanagari(sp.en);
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
function findSpeciesMentions(text,inherit){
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
    c.display=formDisplay(c.sp,prefixZh,suffixZh,xy);
  });
  chosen.sort(function(a,b){return a.start-b.start;});
  return chosen;
}
function hasSpeciesMention(text){ return findSpeciesMentions(text).length>0; }
function translateSpeciesMentions(text,inherit){
  var mentions=findSpeciesMentions(text,inherit), out=text;
  for(var i=mentions.length-1;i>=0;i--){
    out=out.slice(0,mentions[i].start)+mentions[i].display+out.slice(mentions[i].end);
  }
  return out;
}
var LEAGUE_RE = /\b(GL|UL|ML|LC|Great League|Ultra League|Master League|Little Cup)\b/gi;
function leagueAbbr(name){
  var map={"great league":"GL","ultra league":"UL","master league":"ML","little cup":"LC"};
  return map[name.toLowerCase()] || name.toUpperCase();
}
/* PvP 行統一格式：GL#1 as 沼王 क्वैगसायर · 1499 @ L29（無進化名：UL#45 · 2498 @ L47.5） */
function formatPvPExtra(clean,inherit){
  clean=clean.replace(/⚔️|⚔/g,"").replace(/^\s+/,"");
  var leagues=[], lm;
  LEAGUE_RE.lastIndex=0;
  while((lm=LEAGUE_RE.exec(clean))!==null) leagues.push({name:lm[1],index:lm.index,end:lm.index+lm[0].length});
  if(!leagues.length) return translateSpeciesMentions(clean,inherit);
  if(leagues.length>1){
    return leagues.map(function(lg,i){
      var seg=clean.slice(lg.index, i+1<leagues.length?leagues[i+1].index:clean.length)
        .replace(/[\s·|\/⚔️]+$/,"");
      return formatPvPExtra(seg,inherit);
    }).join(" / ");
  }
  var lg=leagues[0];
  var afterLeague=clean.slice(lg.end);
  var rm=afterLeague.match(/^\s*(?:rank(?:ed)?\s*)?(?:#|No\.?)?\s*(\d{1,4})\b/i);
  if(!rm) return translateSpeciesMentions(clean,inherit).replace(/\bNo\.?\s*(\d+)/gi,"#$1").replace(/(\d[\d,]*)\s*CP\b/gi,"$1");
  var rest=afterLeague.slice(rm[0].length);
  var mentions=findSpeciesMentions(rest,inherit);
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
  if(leftover) out+=" · "+translateSpeciesMentions(leftover,inherit);
  return out;
}
/* 進化／強化行：Evolution: Swampert → 進化：巨沼怪 स्वैम्पर्ट */
function formatEvolutionExtra(clean,inherit){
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
  out=translateSpeciesMentions(out,inherit);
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
function parseBlock(block,index,now){
  var warnings=[];
  var lines=block.split("\n").filter(function(l){return !isResidue(l);});
  var text=lines.join("\n");
  var firstLine=lines[0]||"";
  var found=findSpecies(block);
  var sp=found?found.sp:null;
  var form=sp?parseForm(sp,found.line,block):null;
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
         && !/despawn|http|⚔|\b(GL|UL|ML|LC|IV|CP|DSP)\b|flag_|座標|進化|evol/i.test(clean)){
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
  var minutes=null, expired=false;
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
  }
  if(isPokemonFormat){ minutes=null; expired=false; }
  if(expired) warnings.push("第 "+(index+1)+" 筆的消失時間已過，請確認是不是舊報怪。");

  /* 額外欄位：PvP / 體型 / 進化成本 */
  var extras=[];
  lines.forEach(function(l){
    var clean=stripMarkup(l).trim();
    if(!clean) return;
    if(/^\s*(form|forme|costume|variant|形態|裝扮)\s*[:：]/i.test(clean)) return;
    if(/⚔️|⚔/.test(l) || /\b(GL|UL|ML|LC)\s*(?:#|No\.?|Rank)/i.test(clean)
       || /\b(Great|Ultra|Master) League\s*(?:#|No\.?|Rank)/i.test(clean)){
      var pvpText=clean;
      /* 單行格式把 PvP 埋在整行裡時，只取 PvP 那段，不要整行複製 */
      if(clean.length>90 && /\b(IV|DSP)\b/i.test(clean)){
        var pvpStart=clean.search(/⚔️?|\b(GL|UL|ML|LC)\b/i);
        var pvpEnd=clean.search(/\b(DSP|Despawns?|Local time)\b|:flag_/i);
        if(pvpStart>=0) pvpText=clean.slice(pvpStart, pvpEnd>pvpStart?pvpEnd:clean.length).trim();
      }
      extras.push(formatPvPExtra(pvpText,inherit));
      return;
    }
    var size=l.match(/📏\s*(XXL|XXS|XL|XS)/i);
    if(size){ extras.push("📏 "+size[1].toUpperCase()); return; }
    var hw=clean.match(/\b(H(?:XXL|XXS|XL|XS)?\s*\/\s*W(?:XXL|XXS|XL|XS)?|H(?:XXL|XXS|XL|XS)\s*\/|\/\s*W(?:XXL|XXS|XL|XS))\b/i);
    if(hw && !/moveset/i.test(l)){ extras.push(hw[1].replace(/\s+/g,"").toUpperCase()); return; }
    if(/\bSize\s*[:：]\s*(XXL|XXS|XL|XS|normal)\b/i.test(clean)){
      var sz=clean.match(/\bSize\s*[:：]\s*(XXL|XXS|XL|XS|normal)\b/i)[1];
      if(sz.toLowerCase()!=="normal") extras.push(sz.toUpperCase());
      return;
    }
    if(/(evolve|evolution|power[ -]?up|stardust|candy|強化|進化)/i.test(clean)
       && (/\d/.test(clean) || hasSpeciesMention(clean)) && clean.length<120){
      extras.push(formatEvolutionExtra(clean,inherit));
      return;
    }
    if(/^\s*(➡️|→|->)/.test(clean) && hasSpeciesMention(clean) && clean.length<120)
      extras.push(formatEvolutionExtra(clean,inherit));
  });
  extras=extras.filter(function(v,i){return extras.indexOf(v)===i;});
  /* PvP 排名與進化分兩行寫的格式（如 **Great League Rank 1** /
     Evolution: **Swampert L19.0 CP1498**）要併成定版一行：
     GL#1 as 巨沼怪 स्वैम्पर्ट · 1498 @ L19，不要 GL#1 獨立一行 */
  (function(){
    var merged=[];
    for(var ei=0;ei<extras.length;ei++){
      var bare=extras[ei].match(/^(GL|UL|ML|LC)#(\d+)$/);
      var next=ei+1<extras.length?extras[ei+1]:"";
      if(bare && /^進化：/.test(next)){
        var evo=next.replace(/^進化：\s*/,"");
        var evoCp=evo.match(/\bCP\s*(\d[\d,]*)/i);
        var evoLv=evo.match(/\bL(?:v\.?)?\s*(\d+(?:\.\d+)?)/i);
        var evoName=evo.replace(/\bCP\s*\d[\d,]*/ig," ")
          .replace(/\bL(?:v\.?)?\s*\d+(?:\.\d+)?/ig," ")
          .replace(/\s+/g," ").trim();
        if(evoName){
          var line=bare[1]+"#"+bare[2]+" as "+evoName;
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
      if(/\b(?:IV|DSP|moveset|level|power|shiny|male|female|sunny|rainy|rain|cloudy|windy|wind|snowy|snow|foggy|fog|partly|partlycloudy|clear|weather|boosted|alolan|alola|galarian|galar|hisuian|hisui|paldean|paldea|mega|primal|armored|party|hat|cap|costume|holiday|ribbon|bowtie|sunglasses|detective|flying|surfing|libre|anniversary|sakura|cherry|flower crown|straw|witch|santa|halloween|christmas|celebration|explorer|scarf|floatie|swim ring|glasses|phd|belle|cosplay|rock star|pop star)\b|IV\d|CP\d|\/|:|\d/i.test(candTest)) continue;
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
    var dm=text.match(/DSP\s+in\s+\d+\s*m(?:\s*\d+\s*s)?\s*[·|:]?\s*((?:\d{1,6}\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+(?:[ ][A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+)*(?:\s*,\s*(?:\d{1,6}\s+)?[A-Za-zÀ-ÖØ-öø-ÿ'’\-]+(?:[ ][A-Za-zÀ-ÖØ-öø-ÿ'’\-]+)*){0,5})/);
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
      .replace(/<a?:[A-Za-z0-9_~]+:\d+>/g," ").replace(/\*/g,"").replace(/__/g,"").trim();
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
      var clean=stripMarkup(l).replace(/^📍\s*/,"")
        .replace(/^(?:location|place|city|地點|城市)\s*[:：]\s*/i,"").trim();
      if(!clean || clean.length>90) return;
      /* 暴力攻格式的欄位行不是地點：Timestamp／No cooldown／Location 座標等，
         無城市時留空、之後依座標反查國旗＋地名，不可把 No cooldown 當城市 */
      if(/^(?:pokemon|timestamp|cooldown|no\s+cooldown|iv|level|cp|size|moves?|moveset)\b/i.test(clean)) return;
      if(/\bcooldown\b/i.test(clean)) return;
      /* 門牌／ZIP／公路編號的數字不擋街道地點行 */
      var cleanTest=clean.replace(/\b\d{5}(?:-\d{4})?\b/g,"")
        .replace(/(^|,\s*)\d{1,6}\s+(?=[A-Za-z])/g,"$1")
        .replace(/\b(?:route|highway|hwy|interstate|state route|sr|i|us)\s*-?\s*\d+\b/ig,"");
      if(/\d|\/|#|⚔|@|\b(IV|CP|DSP|GL|UL|ML|LC)\b|despawn|local time|分鐘|消失|進化|evol/i.test(cleanTest)) return;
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
    weather:weatherIcon, iv:iv, ivPct:ivPct, cp:cp, level:level,
    moves:moves, minutes:minutes, extras:extras, flag:flag, city:city,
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
  "aachen":"aix la chapelle",
  "abertawe":"swansea",
  "abo":"turku",
  "acores":"azores",
  "al qahira":"cairo",
  "al quds":"jerusalem",
  "alba":"scotland",
  "alger":"algiers",
  "alto adige":"south tyrol",
  "andalucia":"andalusia",
  "antwerpen":"antwerp",
  "aotearoa":"new zealand",
  "arhus":"aarhus",
  "athina":"athens",
  "baile atha cliath":"dublin",
  "bangalore":"bengaluru",
  "bayern":"bavaria",
  "beal feirste":"belfast",
  "belgie":"belgium",
  "belgique":"belgium",
  "bergen":"mons",
  "bern":"berne",
  "bombay":"mumbai",
  "bosna i hercegovina":"bosnia and herzegovina",
  "bourgogne":"burgundy",
  "brabant wallon":"walloon brabant",
  "brasil":"brazil",
  "breslau":"wroclaw",
  "bretagne":"brittany",
  "brugge":"bruges",
  "brussel":"brussels",
  "bruxelles":"brussels",
  "bucuresti":"bucharest",
  "caerdydd":"cardiff",
  "calcutta":"kolkata",
  "canarias":"canary islands",
  "canton":"guangzhou",
  "castilla la mancha":"castile la mancha",
  "castilla y leon":"castile and leon",
  "cataluna":"catalonia",
  "catalunya":"catalonia",
  "cdmx":"mexico city",
  "cechy":"bohemia",
  "ceske budejovice":"budweis",
  "cesko":"czechia",
  "ciudad de mexico":"mexico city",
  "colombie britannique":"british columbia",
  "comunidad valenciana":"valencian community",
  "comunitat valenciana":"valencian community",
  "corse":"corsica",
  "cracow":"krakow",
  "crna gora":"montenegro",
  "cymru":"wales",
  "danmark":"denmark",
  "danzig":"gdansk",
  "den haag":"the hague",
  "deutschland":"germany",
  "dolnoslaskie":"lower silesian",
  "donostia":"saint sebastian",
  "doornik":"tournai",
  "dun eideann":"edinburgh",
  "dunkerque":"dunkirk",
  "eesti":"estonia",
  "eire":"ireland",
  "ellada":"greece",
  "espana":"spain",
  "euskadi":"basque country",
  "firenze":"florence",
  "freiburg im breisgau":"freiburg",
  "fryslan":"friesland",
  "gaoxiong":"kaohsiung",
  "geneve":"geneva",
  "genf":"geneva",
  "genova":"genoa",
  "gent":"ghent",
  "girona":"gerona",
  "glaschu":"glasgow",
  "goteborg":"gothenburg",
  "graubunden":"grisons",
  "grigioni":"grisons",
  "hannover":"hanover",
  "hellas":"greece",
  "helsingfors":"helsinki",
  "henegouwen":"hainaut",
  "hessen":"hesse",
  "hongkong":"hong kong",
  "hrvatska":"croatia",
  "ieper":"ypres",
  "ile du prince edouard":"prince edward island",
  "illes balears":"balearic islands",
  "iruna":"pamplona",
  "islas baleares":"balearic islands",
  "islas canarias":"canary islands",
  "italia":"italy",
  "k benhavn":"copenhagen",
  "kaapstad":"cape",
  "karlovy vary":"carlsbad",
  "karnten":"carinthia",
  "kirikiriroa":"hamilton",
  "kobenhavn":"copenhagen",
  "koln":"cologne",
  "kortrijk":"courtrai",
  "krung thep":"bangkok",
  "kujawsko pomorskie":"kuyavian pomeranian",
  "latvija":"latvia",
  "leuven":"louvain",
  "lietuva":"lithuania",
  "lisboa":"lisbon",
  "livorno":"leghorn",
  "lleida":"lerida",
  "lloegr":"england",
  "lombardia":"lombardy",
  "londain":"london",
  "lubelskie":"lublin",
  "lubuskie":"lubusz",
  "luik":"liege",
  "luzern":"lucerne",
  "ma opolskie":"lesser poland",
  "malopolskie":"lesser poland",
  "madras":"chennai",
  "magyarorszag":"hungary",
  "mantova":"mantua",
  "marrakesh":"marrakech",
  "marseille":"marseilles",
  "maynila":"manila",
  "mazowieckie":"masovian",
  "mechelen":"malines",
  "mecklenburg vorpommern":"mecklenburg western pomerania",
  "milano":"milan",
  "morava":"moravia",
  "munchen":"munich",
  "nafarroa":"navarre",
  "namen":"namur",
  "nanking":"nanjing",
  "napoli":"naples",
  "navarra":"navarre",
  "nederland":"netherlands",
  "niederosterreich":"lower austria",
  "niedersachsen":"lower saxony",
  "noord brabant":"north brabant",
  "noord holland":"north holland",
  "nordrhein westfalen":"north rhine westphalia",
  "norge":"norway",
  "normandie":"normandy",
  "nouveau brunswick":"new brunswick",
  "nouvelle ecosse":"nova scotia",
  "nurnberg":"nuremberg",
  "oberosterreich":"upper austria",
  "occitanie":"occitania",
  "odz":"lodz",
  "lodzkie":"lodz",
  "east vlaanderen":"east flanders",
  "oost vlaanderen":"east flanders",
  "opolskie":"opole",
  "osterreich":"austria",
  "otautahi":"christchurch",
  "otepoti":"dunedin",
  "padova":"padua",
  "pais vasco":"basque country",
  "pampeluna":"pamplona",
  "peking":"beijing",
  "piemonte":"piedmont",
  "plzen":"pilsen",
  "podkarpackie":"subcarpathian",
  "polska":"poland",
  "pomorskie":"pomeranian",
  "poneke":"wellington",
  "porto":"oporto",
  "posen":"poznan",
  "praha":"prague",
  "puglia":"apulia",
  "pusan":"busan",
  "rangoon":"yangon",
  "reims":"rheims",
  "rheinland pfalz":"rhineland palatinate",
  "roma":"rome",
  "sachsen":"saxony",
  "sachsen anhalt":"saxony anhalt",
  "saigon":"ho chi minh city",
  "salonica":"thessaloniki",
  "saint gallen":"saint gall",
  "sankt gallen":"saint gall",
  "sardegna":"sardinia",
  "schweiz":"switzerland",
  "severna makedonija":"north macedonia",
  "sevilla":"seville",
  "shqiperia":"albania",
  "sian":"xian",
  "sicilia":"sicily",
  "siracusa":"syracuse",
  "slaskie":"silesian",
  "slezsko":"silesia",
  "slovenija":"slovenia",
  "slovensko":"slovakia",
  "smyrna":"izmir",
  "south gravenhage":"the hague",
  "srbija":"serbia",
  "steiermark":"styria",
  "stettin":"szczecin",
  "street gallen":"saint gall",
  "sudtirol":"south tyrol",
  "suisse":"switzerland",
  "suomi":"finland",
  "sverige":"sweden",
  "svizzera":"switzerland",
  "swaziland":"eswatini",
  "swietokrzyskie":"holy cross",
  "taibei":"taipei",
  "taizhong":"taichung",
  "tamaki makaurau":"auckland",
  "tammerfors":"tampere",
  "terre neuve":"newfoundland",
  "territoires du nord ouest":"northwest territories",
  "territoires du north west":"northwest territories",
  "tessin":"ticino",
  "thuringen":"thuringia",
  "tirol":"tyrol",
  "torino":"turin",
  "toscana":"tuscany",
  "trentino alto adige":"south tyrol",
  "valle daosta":"aosta valley",
  "venezia":"venice",
  "vitoria gasteiz":"vitoria",
  "vlaams brabant":"flemish brabant",
  "vlaanderen":"flanders",
  "wallis":"valais",
  "wallonie":"wallonia",
  "warminsko mazurskie":"warmian masurian",
  "warszawa":"warsaw",
  "west vlaanderen":"west flanders",
  "wielkopolskie":"greater poland",
  "wien":"vienna",
  "wroc aw":"wroclaw",
  "xinzhu":"hsinchu",
  "yerushalayim":"jerusalem",
  "zachodniopomorskie":"west pomeranian",
  "zaragoza":"saragossa",
  "zeeland":"zealand",
  "zuid holland":"south holland",
  "stredocesky":"central bohemian",
  "jihocesky":"south bohemian",
  "plzensky":"pilsen",
  "karlovarsky":"carlsbad",
  "ustecky":"usti nad labem",
  "liberecky":"liberec",
  "kralovehradecky":"hradec kralove",
  "pardubicky":"pardubice",
  "jihomoravsky":"south moravian",
  "olomoucky":"olomouc",
  "zlinsky":"zlin",
  "moravskoslezsky":"moravian silesian",
  "bratislavsky":"bratislava",
  "trnavsky":"trnava",
  "trenciansky":"trencin",
  "nitriansky":"nitra",
  "zilinsky":"zilina",
  "banskobystricky":"banska bystrica",
  "presovsky":"presov",
  "kosicky":"kosice",
  "attiki":"attica",
  "kentriki makedonia":"central macedonia",
  "kriti":"crete",
  "thessalia":"thessaly",
  "ipeiros":"epirus",
  "peloponnisos":"peloponnese",
  "dytiki ellada":"western greece",
  "ionia nisia":"ionian islands",
  "voreio aigaio":"north aegean",
  "notio aigaio":"south aegean",
  "sterea ellada":"central greece",
  "anatoliki makedonia kai thraki":"eastern macedonia and thrace",
  "dytiki makedonia":"western macedonia",
  "trakia":"thrace",
  "kiev":"kyiv",
  "lvov":"lviv",
  "odessa":"odesa",
  "kharkov":"kharkiv",
  "dnepr":"dnipro",
  "dnepropetrovsk":"dnipropetrovsk",
  "zaporozhye":"zaporizhzhia",
  "nikolaev":"mykolaiv",
  "chernigov":"chernihiv",
  "cherkassy":"cherkasy",
  "zhitomir":"zhytomyr",
  "khmelnitsky":"khmelnytskyi",
  "vinnitsa":"vinnytsia",
  "rovno":"rivne",
  "ternopol":"ternopil",
  "ivano frankovsk":"ivano frankivsk",
  "uzhgorod":"uzhhorod",
  "chernovtsy":"chernivtsi",
  "kirovograd":"kropyvnytskyi",
  "moskva":"moscow",
  "saint peterburg":"saint petersburg",
  "moskovskaya":"moscow",
  "leningradskaya":"leningrad",
  "novosibirskaya":"novosibirsk",
  "sverdlovskaya":"sverdlovsk",
  "chelyabinskaya":"chelyabinsk",
  "nizhegorodskaya":"nizhny novgorod",
  "samarskaya":"samara",
  "omskaya":"omsk",
  "rostovskaya":"rostov",
  "krasnodarsky":"krasnodar",
  "stavropolsky":"stavropol",
  "permskaya":"perm",
  "volgogradskaya":"volgograd",
  "saratovskaya":"saratov",
  "voronezhskaya":"voronezh",
  "belgorodskaya":"belgorod",
  "tulskaya":"tula",
  "yaroslavskaya":"yaroslavl",
  "kaluzhskaya":"kaluga",
  "bryanskaya":"bryansk",
  "kurskaya":"kursk",
  "lipetskaya":"lipetsk",
  "tambovskaya":"tambov",
  "penzenskaya":"penza",
  "ulyanovskaya":"ulyanovsk",
  "kirovskaya":"kirov",
  "arkhangelskaya":"arkhangelsk",
  "murmanskaya":"murmansk",
  "vologodskaya":"vologda",
  "novgorodskaya":"novgorod",
  "pskovskaya":"pskov",
  "tverskaya":"tver",
  "smolenskaya":"smolensk",
  "ryazanskaya":"ryazan",
  "vladimirskaya":"vladimir",
  "ivanovskaya":"ivanovo",
  "kostromskaya":"kostroma",
  "orlovskaya":"oryol",
  "astrakhanskaya":"astrakhan",
  "zagrebacka":"zagreb",
  "krapinsko zagorska":"krapina zagorje",
  "sisacko moslavacka":"sisak moslavina",
  "karlovacka":"karlovac",
  "varazdinska":"varazdin",
  "koprivnicko krizevacka":"koprivnica krizevci",
  "bjelovarsko bilogorska":"bjelovar bilogora",
  "primorsko goranska":"primorje gorski kotar",
  "licko senjska":"lika senj",
  "viroviticko podravska":"virovitica podravina",
  "pozesko slavonska":"pozega slavonia",
  "brodsko posavska":"brod posavina",
  "zadarska":"zadar",
  "osjecko baranjska":"osijek baranja",
  "sibensko kninska":"sibenik knin",
  "vukovarsko srijemska":"vukovar srijem",
  "splitsko dalmatinska":"split dalmatia",
  "istarska":"istria",
  "dubrovacko neretvanska":"dubrovnik neretva",
  "medimurska":"medimurje",
  "grad zagreb":"zagreb",
  "pomurska":"mura",
  "podravska":"drava",
  "savinjska":"savinja",
  "zasavska":"central sava",
  "posavska":"lower sava",
  "jugovzhodna slovenija":"southeast slovenia",
  "osrednjeslovenska":"central slovenia",
  "gorenjska":"upper carniola",
  "primorsko notranjska":"littoral inner carniola",
  "goriska":"gorizia",
  "obalno kraska":"coastal karst",
  "transilvania":"transylvania",
  "dobrogea":"dobruja",
  "sofiya":"sofia",
  "jassy":"iasi",
  /* 美國城市別名（LA/KC 歧義不收；Washington 本身不別名，
     只有 Washington DC 指哥倫比亞特區） */
  "nyc":"new york",
  "sf":"saint francisco", /* value 須為正規化後形式：San->saint */
  "dc":"district of columbia",
  "washington dc":"district of columbia",
  "philly":"philadelphia",
  "vegas":"las vegas",
  "saint pete":"saint petersburg",
  "agana":"hagatna",
  /* 太平洋島國／領地（Pokedex100 頻道寫法）：同拼寫地名（Suva、Nadi、
     Honiara、Apia、Funafuti、Yaren、Koror、Majuro、Noumea、Papeete、
     Saipan、Avarua 等）兩邊本來就對得上、不必別名；重音與 ʻokina/
     apostrophe 已正規化（Nuku'alofa=Nukualofa、Savai'i=Savaii、
     Hagåtña=Hagatna、Mo'orea=Moorea、Faa'a=Faaa）。
     只收寫法不同的：舊名／當地名／縮寫。London（Kiritimati）、
     Washington Island、Christmas Island、San Jose（Tinian）、
     Colonia、Kingston 等同名異地不互相別名，靠國家碼把關。
     value 為正規化後形式（Port->pt、Santa->saint、island 後綴剝除後）。 */
  "viti":"fiji","papua niugini":"papua new guinea","png":"papua new guinea",
  "western samoa":"samoa","amerika samoa":"american samoa","naoero":"nauru",
  "belau":"palau","guahan":"guam","fsm":"micronesia",
  "federated states of micronesia":"micronesia","cnmi":"northern mariana",
  "nouvelle caledonie":"new caledonia","polynesie francaise":"french polynesia",
  "wallis et futuna":"wallis and futuna","cocos":"cocos keeling",
  "keeling":"cocos keeling",
  "vila":"pt vila","mallicollo":"malakula","aoba":"ambae",
  "ysabel":"saint isabel",
  "moresby":"pt moresby","hagen":"mount hagen","simbu":"chimbu",
  "sandaun":"west sepik","ncd":"national capital",
  "autonomous region of bougainville":"bougainville",
  "olohega":"swains",
  "kiritimati":"christmas island","tabuaeran":"fanning",
  "teraina":"washington island","banaba":"ocean island",
  "eniwetok":"enewetak","dud":"delap uliga djarrit",
  "truk":"chuuk","ponape":"pohnpei","kusaie":"kosrae",
  "sapwuahfik":"ngatik","mortlock":"nomoi","tobi":"hatohobei",
  "province south":"south","province north":"north",
  "iles loyaute":"loyalty","ile des pins":"isle of pines",
  "iles marquises":"marquesas","iles de la societe":"society",
  "iles australes":"austral","iles du vent":"windward",
  "sous le vent":"leeward",
  "hagat":"agat","humatak":"umatac","malesso":"merizo",
  "inalahan":"inarajan","ordot chalan pago":"chalan pago ordot",
  "tongareva":"penrhyn","uvea":"valais","farallon de pajaros":"uracas",
  "big island":"hawaii",
  /* 紐西蘭：毛利語地區／城市／島嶼名（Aotearoa、Tāmaki Makaurau、
     Kirikiriroa、Ōtautahi、Ōtepoti、Pōneke 已在上方） */
  "te tai tokerau":"northland","te moana a toi":"bay of plenty",
  "tairawhiti":"gisborne","te matau a maui":"hawkes bay",
  "wanganui":"whanganui","manawatu wanganui":"manawatu whanganui",
  "te whanganui a tara":"wellington","te tai o aorere":"tasman",
  "whakatu":"nelson","te tauihu o te waka":"marlborough",
  "te tai poutini":"west coast","waitaha":"canterbury",
  "otakou":"otago","murihiku":"southland","rekohu":"chatham",
  "ngamotu":"new plymouth","te papa i oea":"palmerston north",
  "waiharakeke":"blenheim","mawhera":"greymouth",
  "waihopai":"invercargill","tahuna":"queenstown",
  "whakaoriori":"masterton","taitoko":"levin",
  "te tihi o maru":"timaru","hakatere":"ashburton",
  "maruawai":"gore","iwikatea":"balclutha","kawatiri":"westport",
  "waitohi":"picton","turanga":"gisborne",
  "turanga nui a kiwa":"gisborne",
  "te awa kairangi ki uta":"upper hutt",
  "te awa kairangi ki tai":"lower hutt",
  "te ika a maui":"north island","te waipounamu":"south island",
  "rakiura":"stewart","aotea":"great barrier","rangiauria":"pitt",
  "motu ihupuku":"campbell","tini heke":"snares",
  "rangitahua":"kermadec","manawatawhi":"three kings",
  "tawhiti rahi":"poor knights","taranga":"hen and chickens",
  "whakau":"mercury","ruamaahua":"aldermen","tuhua":"mayor island",
  "whakaari":"white island","moutohora":"whale island",
  "matiu":"somes","makaro":"ward","rangitoto ki te tonga":"durville",
  "whenua hou":"codfish","hautere":"solander","motuhara":"dog island",
  "raroha":"centre island","wawahi waka":"pigeon island",
  "te kakahu":"chalky",
  /* 澳洲：州縮寫（WA 與美國華盛頓州撞名：assignCoords 已依國家分流，
     🇦🇺 Perth, WA 不拿美國州核對、🇺🇸 Seattle, WA 州段走 textState）、
     首府／主要城市原住民名、島嶼雙名 */
  "nsw":"new south wales","vic":"victoria","qld":"queensland",
  "sa":"south australia","wa":"western australia","tas":"tasmania",
  "nt":"northern territory","act":"australian capital territory",
  "warrane":"sydney","naarm":"melbourne","meanjin":"brisbane",
  "boorloo":"perth","tarndanya":"adelaide","nipaluna":"hobart",
  "garramilla":"darwin","ngunnawal":"canberra",
  "djilang":"geelong","gimuy":"cairns","kanamaluka":"launceston",
  "kinjarling":"albany","jambinu":"geraldton","rubibi":"broome",
  "mparntwe":"alice springs","kepa kurl":"esperance",
  "wooditch":"margaret river","walyalup":"fremantle",
  "wadawurrung":"ballarat","nauiyu":"daly river","aputula":"finke",
  "lutruwita":"tasmania","karta":"kangaroo","wadjemup":"rottnest",
  "millowl":"phillip","lunawanna alonnah":"bruny",
  "yunbenun":"magnetic","munamudanamy":"hinchinbrook",
  "coonanglebah":"dunk","dyiigurra":"lizard","waiben":"thursday",
  "narupai":"horn","muralug":"prince of wales","mer":"murray",
  "erub":"darnley","ugar":"stephen","masig":"yorke",
  "poruma":"coconut","sue":"warraber","iama":"yam",
  "kirriri":"hammond","galiwinku":"elcho","yermalner":"melville",
  /* 歐洲各國：首都／主要城市當地名與英文名、第一級行政區（2026-12-20 每個國家地名寫法核對補齊） */
  "durazzo":"durres",
  "valona":"vlore",
  "korcha":"korce",
  "argyrokastro":"gjirokaster",
  "alessio":"lezhe",
  "erevan":"yerevan",
  "leninakan":"gyumri",
  "kirovakan":"vanadzor",
  "echmiadzin":"vagharshapat",
  "ejmiatsin":"vagharshapat",
  "baki":"baku",
  "ganca":"ganja",
  "sumgayit":"sumqayit",
  "naxcivan":"nakhchivan",
  "stepanakert":"khankendi",
  "homyel":"gomel",
  "mahilyow":"mogilev",
  "vitsyebsk":"vitebsk",
  "hrodna":"grodno",
  "babruysk":"bobruisk",
  "baranavichy":"baranovichi",
  "barysaw":"borisov",
  "vorsha":"orsha",
  "mazyr":"mozyr",
  "salihorsk":"soligorsk",
  "navapolatsk":"novopolotsk",
  "maladzyechna":"molodechno",
  "polatsk":"polotsk",
  "svyetlahorsk":"svetlogorsk",
  "rechytsa":"rechitsa",
  "zhodzina":"zhodino",
  "vawkavysk":"volkovysk",
  "oostende":"ostend",
  "moeskroen":"mouscron",
  "hoei":"huy",
  "aarlen":"arlon",
  "bastenaken":"bastogne",
  "limbourg":"limburg",
  "republic of srpska":"republika srpska",
  "bourgas":"burgas",
  "rousse":"ruse",
  "tolbukhin":"dobrich",
  "tirnovo":"veliko tarnovo",
  "nessebar":"nesebar",
  "fiume":"rijeka",
  "zara":"zadar",
  "sebenico":"sibenik",
  "ragusa":"dubrovnik",
  "rovigno":"rovinj",
  "parenzo":"porec",
  "umago":"umag",
  "albona":"labin",
  "abbazia":"opatija",
  "cherso":"cres",
  "veglia":"krk",
  "arbe":"rab",
  "lefkosia":"nicosia",
  "lefkosa":"nicosia",
  "lemesos":"limassol",
  "leymosun":"limassol",
  "larnaka":"larnaca",
  "gazimagusa":"famagusta",
  "ammochostos":"famagusta",
  "baf":"paphos",
  "pafos":"paphos",
  "girne":"kyrenia",
  "keryneia":"kyrenia",
  "guzelyurt":"morphou",
  "lefke":"lefka",
  "brunn":"brno",
  "reichenberg":"liberec",
  "olmutz":"olomouc",
  "aussig":"usti nad labem",
  "koniggratz":"hradec kralove",
  "gottwaldov":"zlin",
  "troppau":"opava",
  "iglau":"jihlava",
  "teplitz":"teplice",
  "tetschen":"decin",
  "komotau":"chomutov",
  "jungbunzlau":"mlada boleslav",
  "bohmisch leipa":"ceska lipa",
  "znaim":"znojmo",
  "eger":"cheb",
  "trautenau":"trutnov",
  "kremsier":"kromeriz",
  "jagerndorf":"krnov",
  "falkenau":"sokolov",
  "leitmeritz":"litomerice",
  "krumau":"cesky krumlov",
  "marienbad":"marianske lazne",
  "kuttenberg":"kutna hora",
  "alborg":"aalborg",
  "elsinore":"helsingor",
  "hovedstaden":"capital",
  "sjaelland":"zealand",
  "syddanmark":"southern denmark",
  "midtjylland":"central denmark",
  "nordjylland":"north denmark",
  "reval":"tallinn",
  "dorpat":"tartu",
  "pernau":"parnu",
  "fellin":"viljandi",
  "wesenberg":"rakvere",
  "arensburg":"kuressaare",
  "walk":"valga",
  "werro":"voru",
  "hapsal":"haapsalu",
  "weissenstein":"paide",
  "osel":"saaremaa",
  "dago":"hiiumaa",
  "esbo":"espoo",
  "vanda":"vantaa",
  "uleaborg":"oulu",
  "lahtis":"lahti",
  "bjorneborg":"pori",
  "villman strand":"lappeenranta",
  "tavastehus":"hameenlinna",
  "vasa":"vaasa",
  "saint michel":"mikkeli",
  "borga":"porvoo",
  "karleby":"kokkola",
  "lojo":"lohja",
  "kajana":"kajaani",
  "kervo":"kerava",
  "nyslott":"savonlinna",
  "vichtis":"vihti",
  "reso":"raisio",
  "tornea":"tornio",
  "idensalmi":"iisalmi",
  "raasepori":"raseborg",
  "nyland":"uusimaa",
  "varsinais suomi":"southwest finland",
  "tavastland":"kanta hame",
  "birkaland":"pirkanmaa",
  "south karjala":"south karelia",
  "keski suomi":"central finland",
  "pohjanmaa":"ostrobothnia",
  "lappi":"lapland",
  "ahvenanmaa":"aland",
  "strassburg":"strasbourg",
  "rijsel":"lille",
  "perpinya":"perpignan",
  "mulhausen":"mulhouse",
  "kolmar":"colmar",
  "guyane":"french guiana",
  "saint pierre et miquelon":"saint pierre and miquelon",
  "brunswick":"braunschweig",
  "karl marx stadt":"chemnitz",
  "mayence":"mainz",
  "cassel":"kassel",
  "ratisbon":"regensburg",
  "treves":"trier",
  "coblence":"koblenz",
  "constance":"konstanz",
  "chosebuz":"cottbus",
  "nimwegen":"nijmegen",
  "leyden":"leiden",
  "den bosch":"south hertogenbosch",
  "ljouwert":"leeuwarden",
  "snits":"sneek",
  "harns":"harlingen",
  "frjentsjer":"franeker",
  "boalsert":"bolsward",
  "warkum":"workum",
  "drylts":"ijlst",
  "sleat":"sloten",
  "guelders":"gelderland",
  "patras":"patra",
  "iraklio":"heraklion",
  "candia":"heraklion",
  "larisa":"larissa",
  "yannina":"ioannina",
  "halkida":"chalkida",
  "hania":"chania",
  "canea":"chania",
  "rethymnon":"rethymno",
  "korinthos":"corinth",
  "mytilini":"mytilene",
  "hios":"chios",
  "thebes":"thiva",
  "sparti":"sparta",
  "nauplia":"nafplio",
  "zante":"zakynthos",
  "funfkirchen":"pecs",
  "raab":"gyor",
  "stuhlweissenburg":"szekesfehervar",
  "steinamanger":"szombathely",
  "odenburg":"sopron",
  "waitzen":"vac",
  "gran":"esztergom",
  "westman":"vestmannaeyjar",
  "hofudborgarsvaedid":"capital",
  "sudurnes":"southern peninsula",
  "vesturland":"western",
  "vestfirdir":"westfjords",
  "nordurland vestra":"northwestern",
  "nordurland eystra":"northeastern",
  "austurland":"eastern",
  "sudurland":"southern",
  "corcaigh":"cork",
  "luimneach":"limerick",
  "gaillimh":"galway",
  "pt lairge":"waterford",
  "droichead atha":"drogheda",
  "dun dealgan":"dundalk",
  "sord":"swords",
  "bre":"bray",
  "an uaimh":"navan",
  "cill chainnigh":"kilkenny",
  "inis":"ennis",
  "ceatharlach":"carlow",
  "tra li":"tralee",
  "droichead nua":"newbridge",
  "pt laoise":"portlaoise",
  "an nas":"naas",
  "baile atha luain":"athlone",
  "loch garman":"wexford",
  "leitir ceanainn":"letterkenny",
  "sligeach":"sligo",
  "cluain meala":"clonmel",
  "casnewydd":"newport",
  "wrecsam":"wrexham",
  "llanelwy":"saint asaph",
  "tyddewi":"saint davids",
  "inbhir nis":"inverness",
  "sruighlea":"stirling",
  "londonderry":"derry",
  "venetia":"veneto",
  "marches":"marche",
  "latium":"lazio",
  "abruzzi":"abruzzo",
  "lucania":"basilicata",
  "triest":"trieste",
  "trient":"trento",
  "bozen":"bolzano",
  "prishtina":"pristina",
  "prishtine":"pristina",
  "pec":"peja",
  "dakovica":"gjakova",
  "gnjilane":"gjilan",
  "urosevac":"ferizaj",
  "kosovska mitrovica":"mitrovica",
  "vucitrn":"vushtrri",
  "podujevo":"podujeva",
  "orahovac":"rahovec",
  "suva reka":"suhareka",
  "malisevo":"malisheva",
  "glogovac":"drenas",
  "lipljan":"lipjan",
  "vitina":"fiji",
  "decani":"decan",
  "east":"istog",
  "srbica":"skenderaj",
  "dunaburg":"daugavpils",
  "libau":"liepaja",
  "mitau":"jelgava",
  "windau":"ventspils",
  "rositten":"rezekne",
  "wolmar":"valmiera",
  "jakobstadt":"jekabpils",
  "wenden":"cesis",
  "goldingen":"kuldiga",
  "frauenburg":"saldus",
  "talsen":"talsi",
  "segewold":"sigulda",
  "courland":"kurzeme",
  "latgallia":"latgale",
  "livonia":"vidzeme",
  "semigallia":"zemgale",
  "selonia":"selija",
  "wilno":"vilnius",
  "vilna":"vilnius",
  "kovno":"kaunas",
  "memel":"klaipeda",
  "letzebuerg":"luxembourg",
  "klierf":"clervaux",
  "belt valletta":"valletta",
  "rahal gdid":"paola",
  "isla":"senglea",
  "vittoriosa":"birgu",
  "cospicua":"bormla",
  "ghawdex":"gozo",
  "kishinev":"chisinau",
  "beltsy":"balti",
  "tighina":"bender",
  "gagauz yeri":"gagauzia",
  "titograd":"podgorica",
  "cattaro":"kotor",
  "monastir":"bitola",
  "christiania":"oslo",
  "kristiania":"oslo",
  "trondhjem":"trondheim",
  "nidaros":"trondheim",
  "bromberg":"bydgoszcz",
  "kattowitz":"katowice",
  "thorn":"torun",
  "gleiwitz":"gliwice",
  "hindenburg":"zabrze",
  "allenstein":"olsztyn",
  "beuthen":"bytom",
  "grunberg":"zielona gora",
  "elbing":"elblag",
  "oppeln":"opole",
  "landsberg":"gorzow wielkopolski",
  "waldenburg":"walbrzych",
  "konigshutte":"chorzow",
  "koslin":"koszalin",
  "liegnitz":"legnica",
  "graudenz":"grudziadz",
  "stolp":"slupsk",
  "schneidemuhl":"pila",
  "gnesen":"gniezno",
  "dirschau":"tczew",
  "lyck":"elk",
  "schweidnitz":"swidnica",
  "ratibor":"raciborz",
  "glogau":"glogow",
  "neisse":"nysa",
  "swinemunde":"swinoujscie",
  "kolberg":"kolobrzeg",
  "auschwitz":"oswiecim",
  "marienburg":"malbork",
  "marienwerder":"kwidzyn",
  "braunsberg":"braniewo",
  "heilsberg":"lidzbark warminski",
  "bartenstein":"bartoszyce",
  "rastenburg":"ketrzyn",
  "lotzen":"gizycko",
  "sensburg":"mragowo",
  "ortelsburg":"szczytno",
  "johannisburg":"pisz",
  "kolozsvar":"cluj napoca",
  "klausenburg":"cluj napoca",
  "temesvar":"timisoara",
  "kronstadt":"brasov",
  "nagyvarad":"oradea",
  "hermannstadt":"sibiu",
  "marosvasarhely":"targu mures",
  "nagybanya":"baia mare",
  "szatmarnemeti":"satu mare",
  "gyulafehervar":"alba iulia",
  "karlsburg":"alba iulia",
  "sepsiszentgyorgy":"sfantu gheorghe",
  "csikszereda":"miercurea ciuc",
  "szekelyudvarhely":"odorheiu secuiesc",
  "schassburg":"sighisoara",
  "gyergyoszentmiklos":"gheorgheni",
  "bashkiria":"bashkortostan",
  "yakutia":"sakha",
  "alania":"north ossetia",
  "primorye":"primorsky",
  "transbaikal":"zabaykalsky",
  "ekaterinburg":"yekaterinburg",
  "gorky":"nizhny novgorod",
  "kuibyshev":"samara",
  "rostov na donu":"rostov on don",
  "stalingrad":"volgograd",
  "simbirsk":"ulyanovsk",
  "stalinsk":"novokuznetsk",
  "vyatka":"kirov",
  "konigsberg":"kaliningrad",
  "kalinin":"tver",
  "orel":"oryol",
  "ordzhonikidze":"vladikavkaz",
  "zagorsk":"sergiyev posad",
  "beograd":"belgrade",
  "szabadka":"subotica",
  "nagybecskerek":"zrenjanin",
  "zenta":"senta",
  "pressburg":"bratislava",
  "pozsony":"bratislava",
  "kassa":"kosice",
  "eperjes":"presov",
  "sillein":"zilina",
  "neusohl":"banska bystrica",
  "nagyszombat":"trnava",
  "turocszentmarton":"martin",
  "altsohl":"zvolen",
  "ersekujvar":"nove zamky",
  "zipser neudorf":"spisska nova ves",
  "komarom":"komarno",
  "leva":"levice",
  "losonc":"lucenec",
  "postyen":"piestany",
  "rozsahegy":"ruzomberok",
  "dunaszerdahely":"dunajska streda",
  "rozsnyo":"roznava",
  "kesmark":"kezmarok",
  "somorja":"samorin",
  "parkany":"sturovo",
  "locse":"levoca",
  "ipolysag":"sahy",
  "laibach":"ljubljana",
  "marburg":"maribor",
  "cilli":"celje",
  "krainburg":"kranj",
  "capodistria":"koper",
  "rudolfswert":"novo mesto",
  "pettau":"ptuj",
  "assling":"jesenice",
  "bischoflack":"skofja loka",
  "isola":"izola",
  "gottschee":"kocevje",
  "lendva":"lendava",
  "pirano":"piran",
  "adelsberg":"postojna",
  "galiza":"galicia",
  "bilbo":"bilbao",
  "alacant":"alicante",
  "xixon":"gijon",
  "la coruna":"a coruna",
  "elx":"elche",
  "uvieu":"oviedo",
  "orense":"ourense",
  "castello de la plana":"castellon de la plana",
  "halsingborg":"helsingborg",
  "dalecarlia":"dalarna",
  "scania":"skane",
  "argovia":"aargau",
  "neuenburg":"neuchatel",
  "soleure":"solothurn",
  "thurgovia":"thurgau",
  "waadt":"vaud",
  "bale":"basel",
  "basle":"basel",
  "bienne":"biel",
  "coire":"chur",
  "sitten":"sion",
  "krivoy rog":"kryvyi rih",
  "lugansk":"luhansk",
  "makeevka":"makiivka",
  "slavyansk":"sloviansk",
  "evpatoria":"yevpatoria",
  "severodonetsk":"sievierodonetsk",
  "gorlovka":"horlivka",
  "stakhanov":"kadiivka",
  "transcarpathia":"zakarpattia",
  "krym":"crimea",
  "kingston upon hull":"hull",
  "citta south vaticano":"vatican",
  "holy see":"vatican",
  /* 亞洲各國（2026-12-20 每個國家地名寫法核對補齊） */
  "qandahar":"kandahar",
  "dacca":"dhaka",
  "chittagong":"chattogram",
  "barisal":"barishal",
  "comilla":"cumilla",
  "bogra":"bogura",
  "jessore":"jashore",
  "bumthang":"jakar",
  "kampong som":"sihanoukville",
  "preah sihanouk":"sihanoukville",
  "chungking":"chongqing",
  "tientsin":"tianjin",
  "hangchow":"hangzhou",
  "soochow":"suzhou",
  "chengchow":"zhengzhou",
  "tsingtao":"qingdao",
  "mukden":"shenyang",
  "ningpo":"ningbo",
  "dairen":"dalian",
  "amoy":"xiamen",
  "foochow":"fuzhou",
  "tsinan":"jinan",
  "hofei":"hefei",
  "lanchow":"lanzhou",
  "huhehot":"hohhot",
  "tihwa":"urumqi",
  "hopei":"hebei",
  "shansi":"shanxi",
  "kirin":"jilin",
  "kiangsu":"jiangsu",
  "chekiang":"zhejiang",
  "anhwei":"anhui",
  "fukien":"fujian",
  "kiangsi":"jiangxi",
  "shantung":"shandong",
  "honan":"henan",
  "hupei":"hubei",
  "kwangtung":"guangdong",
  "szechwan":"sichuan",
  "szechuan":"sichuan",
  "kweichow":"guizhou",
  "shensi":"shaanxi",
  "kansu":"gansu",
  "chinghai":"qinghai",
  "formosa":"taiwan",
  "nei mongol":"inner mongolia",
  "kwangsi":"guangxi",
  "xizang":"tibet",
  "ningsia":"ningxia",
  "sinkiang":"xinjiang",
  "macao":"macau",
  "orissa":"odisha",
  "pondicherry":"puducherry",
  "poona":"pune",
  "cawnpore":"kanpur",
  "vizag":"visakhapatnam",
  "baroda":"vadodara",
  "benares":"varanasi",
  "banaras":"varanasi",
  "chhatrapati sambhajinagar":"aurangabad",
  "allahabad":"prayagraj",
  "sholapur":"solapur",
  "hubli":"hubballi",
  "trichy":"tiruchirappalli",
  "mysore":"mysuru",
  "gurgaon":"gurugram",
  "jullundur":"jalandhar",
  "cochin":"kochi",
  "gulbarga":"kalaburagi",
  "bellary":"ballari",
  "quilon":"kollam",
  "cuddapah":"kadapa",
  "bijapur":"vijayapura",
  "shimoga":"shivamogga",
  "trichur":"thrissur",
  "burdwan":"bardhaman",
  "tanjore":"thanjavur",
  "pt blair":"sri vijaya puram",
  "sumatera north":"north sumatra",
  "sumatera west":"west sumatra",
  "kepulauan riau":"riau",
  "sumatera south":"south sumatra",
  "djakarta":"jakarta",
  "batavia":"jakarta",
  "jawa west":"west java",
  "jawa central":"central java",
  "jawa east":"east java",
  "jogjakarta":"yogyakarta",
  "jogja":"yogyakarta",
  "nusa tenggara west":"west nusa tenggara",
  "nusa tenggara east":"east nusa tenggara",
  "kalimantan west":"west kalimantan",
  "kalimantan central":"central kalimantan",
  "kalimantan south":"south kalimantan",
  "kalimantan east":"east kalimantan",
  "kalimantan north":"north kalimantan",
  "sulawesi north":"north sulawesi",
  "sulawesi central":"central sulawesi",
  "sulawesi south":"south sulawesi",
  "sulawesi tenggara":"southeast sulawesi",
  "sulawesi west":"west sulawesi",
  "moluccas":"maluku",
  "maluku north":"north maluku",
  "papua west":"west papua",
  "papua central":"central papua",
  "papua pegunungan":"highland papua",
  "papua south":"south papua",
  "papua west daya":"southwest papua",
  "ujung pandang":"makassar",
  "solo":"surakarta",
  "nur sultan":"astana",
  "alma ata":"almaty",
  "chimkent":"shymkent",
  "aktyubinsk":"aktobe",
  "dzhambul":"taraz",
  "ust kamenogorsk":"oskemen",
  "semipalatinsk":"semey",
  "guryev":"atyrau",
  "kustanay":"kostanay",
  "kzyl orda":"kyzylorda",
  "oral":"uralsk",
  "petropavlovsk":"petropavl",
  "shevchenko":"aktau",
  "kokchetav":"kokshetau",
  "dzhezkazgan":"zhezqazghan",
  "leninogorsk":"ridder",
  "frunze":"bishkek",
  "przhevalsk":"karakol",
  "rybachye":"balykchy",
  "ysyk kol":"issyk kul",
  "melaka":"malacca",
  "pulau pinang":"penang",
  "trengganu":"terengganu",
  "jesselton":"kota kinabalu",
  "ulan bator":"ulaanbaatar",
  "moulmein":"mawlamyine",
  "pegu":"bago",
  "bassein":"pathein",
  "akyab":"sittwe",
  "prome":"pyay",
  "henzada":"hinthada",
  "maymyo":"pyin oo lwin",
  "toungoo":"taungoo",
  "tavoy":"dawei",
  "mergui":"myeik",
  "sandoway":"thandwe",
  "nay pyi taw":"naypyidaw",
  "patan":"lalitpur",
  "inchon":"incheon",
  "taegu":"daegu",
  "taejon":"daejeon",
  "kwangju":"gwangju",
  "chonju":"jeonju",
  "chongju":"cheongju",
  "cheju":"jeju",
  "kyongju":"gyeongju",
  "kyonggi":"gyeonggi",
  "kangwon":"gangwon",
  "north chungcheong":"chungcheongbuk",
  "south chungcheong":"chungcheongnam",
  "north jeolla":"jeollabuk",
  "south jeolla":"jeollanam",
  "north gyeongsang":"gyeongsangbuk",
  "south gyeongsang":"gyeongsangnam",
  "xinbei":"new taipei",
  "jilong":"keelung",
  "chilung":"keelung",
  "jiayi":"chiayi",
  "ilan":"yilan",
  "taidong":"taitung",
  "pescadores":"penghu",
  "quemoy":"kinmen",
  "stalinabad":"dushanbe",
  "leninabad":"khujand",
  "kurgan tyube":"bokhtar",
  "qurghonteppa":"bokhtar",
  "korat":"nakhon ratchasima",
  "ambeno":"oecusse",
  "ashkhabad":"ashgabat",
  "charjou":"turkmenabat",
  "tashauz":"dashoguz",
  "nebit dag":"balkanabat",
  "krasnovodsk":"turkmenbashi",
  "karshi":"qarshi",
  "hai phong":"haiphong",
  "jalapa":"xalapa",
  "rajin":"rasin",
  "nwfp":"khyber pakhtunkhwa",
  "north west frontier":"khyber pakhtunkhwa",
  "baluchistan":"balochistan",
  "lyallpur":"faisalabad",
  "shaheed benazirabad":"nawabshah",
  "campbellpur":"attock",
  "uttaranchal":"uttarakhand",
  /* 中東（2026-12-20 每個國家地名寫法核對補齊） */
  "esfahan":"isfahan",
  "orumiyeh":"urmia",
  "neyshabur":"nishapur",
  "azarbaijan east sharqi":"east azerbaijan",
  "basrah":"basra",
  "arbil":"erbil",
  "hawler":"erbil",
  "sulaimaniyah":"sulaymaniyah",
  "babylon":"babil",
  "beer sheva":"beersheba",
  "natzrat":"nazareth",
  "lydda":"lod",
  "akko":"acre",
  "tverya":"tiberias",
  "tzfat":"safed",
  "al khalil":"hebron",
  "beit lahm":"bethlehem",
  "ariha":"jericho",
  "as salt":"salt",
  "beyrouth":"beirut",
  "trablous":"tripoli",
  "saida":"sidon",
  "sour":"tyre",
  "jbeil":"byblos",
  "jiddah":"jeddah",
  "makkah":"mecca",
  "madinah":"medina",
  "jizan":"jazan",
  "ash sharqiyah":"eastern",
  "dimashq":"damascus",
  "halab":"aleppo",
  "hims":"homs",
  "al ladhiqiyah":"latakia",
  "tadmor":"palmyra",
  "ayn avenue arab":"kobani",
  "angora":"ankara",
  "aintab":"gaziantep",
  "trebizond":"trabzon",
  "maras":"kahramanmaras",
  "afyon":"afyonkarahisar",
  "urfa":"sanliurfa",
  "adapazari":"sakarya",
  "izmit":"kocaeli",
  "antioch":"antakya",
  "dardanelles":"canakkale",
  "adrianople":"edirne",
  "sana":"sanaa",
  "al hudaydah":"hodeidah",
  /* 非洲各國（2026-12-20 每個國家地名寫法核對補齊） */
  "wahran":"oran",
  "qacentina":"constantine",
  "bone":"annaba",
  "bougie":"bejaia",
  "orleansville":"chlef",
  "nova lisboa":"huambo",
  "sa da bandeira":"lubango",
  "mocamedes":"namibe",
  "silva porto":"kuito",
  "vila luso":"luena",
  "serpa pinto":"menongue",
  "bathurst":"banjul",
  "adamaoua":"adamawa",
  "extreme north":"far north",
  "leopoldville":"kinshasa",
  "elisabethville":"lubumbashi",
  "bakwanga":"mbuji mayi",
  "luluabourg":"kananga",
  "stanleyville":"kisangani",
  "costermansville":"bukavu",
  "jadotville":"likasi",
  "coquilhatville":"mbandaka",
  "albertville":"kalemie",
  "iskandariya":"alexandria",
  "mitsiwa":"massawa",
  "maekel":"central",
  "debub":"southern",
  "debre zeit":"bishoftu",
  "nazret":"adama",
  "cote divoire":"ivory coast",
  "tarablus":"tripoli",
  "tananarive":"antananarivo",
  "tamatave":"toamasina",
  "majunga":"mahajanga",
  "tulear":"toliara",
  "diego suarez":"antsiranana",
  "tombouctou":"timbuktu",
  "pt etienne":"nouadhibou",
  "riviere noire":"black river",
  "dar el beida":"casablanca",
  "fez":"fes",
  "tanger":"tangier",
  "tanja":"tangier",
  "lourenco marques":"maputo",
  "vila pery":"chimoio",
  "joao belo":"xai xai",
  "vila cabral":"lichinga",
  "porto amelia":"pemba",
  "caprivi":"zambezi",
  "frobisher bay":"iqaluit",
  "butare":"huye",
  "gitarama":"muhanga",
  "ruhengeri":"musanze",
  "gisenyi":"rubavu",
  "xamar":"mogadishu",
  "jubada dhexe":"middle juba",
  "jubada hoose":"lower juba",
  "shabeellaha dhexe":"middle shabelle",
  "shabeellaha hoose":"lower shabelle",
  "cape town":"cape",
  "tshwane":"pretoria",
  "pt elizabeth":"gqeberha",
  "witbank":"emalahleni",
  "pietersburg":"polokwane",
  "nelspruit":"mbombela",
  "king williams":"qonce",
  "uitenhage":"kariega",
  "grahamstown":"makhanda",
  "umm durman":"omdurman",
  "broken hill":"kabwe",
  "fort jameson":"chipata",
  "salisbury":"harare",
  "umtali":"mutare",
  "gwelo":"gweru",
  "que que":"kwekwe",
  "gatooma":"kadoma",
  "fort victoria":"masvingo",
  "sinoia":"chinhoyi",
  "marandellas":"marondera",
  "hartley":"chegutu",
  "shabani":"zvishavane",
  "wankie":"hwange",
  "ngazidja":"grande comore",
  "ndzuwani":"anjouan",
  "mwali":"moheli",
  "fort archambault":"sarh",
  /* 美洲各國（2026-12-20 每個國家地名寫法核對補齊） */
  "terre neuve et labrador":"newfoundland and labrador",
  "la habana":"havana",
  "nueva saint salvador":"saint tecla",
  "xela":"quetzaltenango",
  "estado de mexico":"state of mexico",
  "puerto cabezas":"bilwi",
  "saint blas":"guna yala",
  "cuzco":"cusco",
  "vargas":"la guaira",
  /* 深查補齊（2026-12-20 再核對）：第一級行政區當地名、
     德／法／西／葡／義／荷城市外語名與歷史名、島嶼／群島
     當地名與英文名、主要語言國名、城市／行政縮寫暱稱。
     同名異地與泛用字不收（Valencia/Santiago/Cordoba/La Paz/
     Victoria/Georgia/Punjab/Amazonas/Limburg/Holland/LA/KL 等）。 */
  "auvergne rhone alpes":"auvergne rhone alps","bourgogne franche comte":"burgundy franche comte","nouvelle aquitaine":"new aquitaine",
  "haute savoie":"upper savoy","savoie":"savoy","picardie":"picardy",
  "rhone alpes":"rhone alps","bizkaia":"biscay","araba":"alava",
  "gipuzkoa":"guipuzcoa","gasteiz":"vitoria","argovie":"aargau",
  "thurgovie":"thurgau","schaffhouse":"schaffhausen","south pohjanmaa":"south ostrobothnia",
  "central pohjanmaa":"central ostrobothnia","north pohjanmaa":"north ostrobothnia","paijat hame":"paijanne tavastia",
  "north karjala":"north karelia","dolenjska":"lower carniola","ionioi nisoi":"ionian islands",
  "kyivska":"kyiv","lvivska":"lviv","odeska":"odesa",
  "kharkivska":"kharkiv","dnipropetrovska":"dnipropetrovsk","zakarpatska":"zakarpattia",
  "volynska":"volyn","cherkaska":"cherkasy","zaporizka":"zaporizhzhia",
  "chernihivska":"chernihiv","chernivetska":"chernivtsi","ivano frankivska":"ivano frankivsk",
  "khmelnytska":"khmelnytskyi","kirovohradska":"kirovohrad","luhanska":"luhansk",
  "mykolaivska":"mykolaiv","poltavska":"poltava","rivnenska":"rivne",
  "sumska":"sumy","ternopilska":"ternopil","vinnytska":"vinnytsia",
  "zhytomyrska":"zhytomyr","donetska":"donetsk","khersonska":"kherson",
  "minskaya":"minsk","gomelskaya":"gomel","vitebskaya":"vitebsk",
  "mogilevskaya":"mogilev","grodnenskaya":"grodno","brestskaya":"brest",
  "minskaja":"minsk","homelskaja":"gomel","vicebskaja":"vitebsk",
  "mahilouskaja":"mogilev","hrodzienskaja":"grodno","bresckaja":"brest",
  "federacija bosne i hercegovine":"federation of bosnia and herzegovina","chechenskaya":"chechnya","severnaya osetiya":"north ossetia",
  "kabardino balkariya":"kabardino balkaria","karachayevo cherkesiya":"karachay cherkessia","ingushetiya":"ingushetia",
  "adygeya":"adygea","kalmykiya":"kalmykia","mordoviya":"mordovia",
  "udmurtiya":"udmurtia","chuvashiya":"chuvashia","kareliya":"karelia",
  "khakasiya":"khakassia","tyva":"tuva","buryatiya":"buryatia",
  "krasnodarskiy":"krasnodar","stavropolskiy":"stavropol","khabarovskiy":"khabarovsk",
  "kamchatskiy":"kamchatka","primorskiy":"primorsky","zabaykalskiy":"zabaykalsky",
  "amurskaya":"amur","sakhalinskaya":"sakhalin","magadanskaya":"magadan",
  "kemerovskaya":"kemerovo","tomskaya":"tomsk","tyumenskaya":"tyumen",
  "kurganskaya":"kurgan","orenburgskaya":"orenburg","kaliningradskaya":"kaliningrad",
  "abkhazeti":"abkhazia","achara":"adjara","batys qazaqstan":"west kazakhstan",
  "shygys qazaqstan":"east kazakhstan","soltustik qazaqstan":"north kazakhstan","aqmola":"akmola",
  "aqtobe":"aktobe","qaraghandy":"karaganda","qostanay":"kostanay",
  "qyzylorda":"kyzylorda","zhambyl":"jambyl","zhetisu":"jetisu",
  "toshkent":"tashkent","samarqand":"samarkand","buxoro":"bukhara",
  "xorazm":"khorezm","qashqadaryo":"kashkadarya","surxondaryo":"surkhandarya",
  "fargona":"fergana","andijon":"andijan","navoiy":"navoi",
  "jizzax":"jizzakh","sirdaryo":"syrdarya","qoraqalpogiston":"karakalpakstan",
  "azarbaijan sharqi":"east azerbaijan","azarbaijan gharbi":"west azerbaijan","sistan va baluchestan":"sistan and baluchestan",
  "khorasan north":"north khorasan","khorasan south":"south khorasan","ninawa":"nineveh",
  "al basrah":"basra","ar riyad":"riyadh","al qassim":"qassim",
  "al jouf":"jawf","al hudud ash shamaliyah":"northern borders","ar raqqah":"raqqa",
  "dayr az zawr":"deir ez zor","al hasakah":"hasakah","al qunaytirah":"quneitra",
  "as suwayda":"suwayda","rif dimashq":"rif damascus","mont liban":"mount lebanon",
  "liban north":"north lebanon","liban south":"south lebanon","al qahirah":"cairo",
  "al iskandariyah":"alexandria","al jizah":"giza","ad daqahliyah":"dakahlia",
  "al buhayrah":"beheira","al gharbiyah":"gharbia","al minufiyah":"menofia",
  "al qalyubiyah":"qalyubia","al fayyum":"fayoum","bani suwayf":"beni suef",
  "sawhaj":"sohag","qina":"qena","al uqsur":"luxor",
  "al bahr al ahmar":"red sea","al wadi al jadid":"new valley","north sina":"north sinai",
  "south sina":"south sinai","as suways":"suez","al ismailiyah":"ismailia",
  "bur said":"pt said","bur sudan":"pt sudan","binzart":"bizerte",
  "safaqis":"sfax","al qayrawan":"kairouan","qabis":"gabes",
  "qafsah":"gafsa","tawzar":"tozeur","tarabulus":"tripoli",
  "vrystaat":"free state","wes kaap":"western cape","oos kaap":"eastern cape",
  "north kaap":"northern cape","noordwes":"north west","north kurdufan":"north kordofan",
  "south kurdufan":"south kordofan","west kurdufan":"west kordofan","al jazirah":"gezira",
  "an nil al abyad":"white nile","an nil al azraq":"blue nile","nahr an nil":"river nile",
  "sinnar":"sennar","fct":"federal capital","west banga":"west bengal",
  "asom":"assam","keralam":"kerala","chattisgarh":"chhattisgarh",
  "hopeh":"hebei","hupeh":"hubei","tsinghai":"qinghai",
  "heilungkiang":"heilongjiang","ninghsia":"ningxia","xianggang":"hong kong",
  "aomen":"macau","jinmen":"kinmen","chusan":"zhoushan",
  "peiping":"beijing","tiba":"chiba","totigi":"tochigi",
  "hukusima":"fukushima","isikawa":"ishikawa","hukui":"fukui",
  "yamanasi":"yamanashi","gihu":"gifu","sizuoka":"shizuoka",
  "aiti":"aichi","siga":"shiga","simane":"shimane",
  "hirosima":"hiroshima","yamaguti":"yamaguchi","tokusima":"tokushima",
  "koti":"kochi","hukuoka":"fukuoka","kagosima":"kagoshima",
  "tokio":"tokyo","kioto":"kyoto","kyongsangbuk":"gyeongsangbuk",
  "kyongsangnam":"gyeongsangnam","chollabuk":"jeollabuk","chollanam":"jeollanam",
  "chungchongbuk":"chungcheongbuk","chungchongnam":"chungcheongnam","jawa":"java",
  "sumatera":"sumatra","celebes":"sulawesi","ceram":"seram",
  "gilolo":"halmahera","billiton":"belitung","banka":"bangka",
  "irrawaddy":"ayeyarwady","tenasserim":"tanintharyi","arakan":"rakhine",
  "karenni":"kayah","magwe":"magway","pinang":"penang",
  "singapura":"singapore","viangchan":"vientiane","louangphrabang":"luang prabang",
  "champassak":"champasak","xiangkhouang":"xieng khouang","huaphanh":"houaphanh",
  "oudomsay":"oudomxay","sainyabuli":"xayaboury","xekong":"sekong",
  "attapu":"attapeu","saravane":"salavan","khammuan":"khammouane",
  "borikhamxay":"bolikhamsai","saysomboun":"xaisomboun","krung thep maha nakhon":"bangkok",
  "chiengmai":"chiang mai","phra nakhon si ayutthaya":"ayutthaya","barmm":"bangsamoro",
  "bisayas":"visayas","lucon":"luzon","filipinas":"philippines",
  "koh samui":"samui","ko phangan":"phangan","koh lanta":"lanta",
  "koh lipe":"lipe","koh samet":"samet","koh rong":"rong",
  "buitenzorg":"bogor","saint andres y providencia":"saint andres and providencia","isla de la juventud":"isle of youth",
  "alta verapaz":"upper verapaz","baja verapaz":"lower verapaz","el peten":"peten",
  "la guajira":"guajira","north de santander":"north santander","metropolitana de santiago":"santiago",
  "la araucania":"araucania","arica y parinacota":"arica and parinacota","alto parana":"upper parana",
  "alto paraguay":"upper paraguay","archipielago de colon":"galapagos","bc":"british columbia",
  "qc":"quebec","ns":"nova scotia","pei":"prince edward island",
  "nwt":"northwest territories","ayiti":"haiti","la espanola":"hispaniola",
  "borinquen":"puerto rico","saint barts":"saint barthelemy","saint christopher":"saint kitts",
  "saint lucie":"saint lucia","la grenade":"grenada","gwadloup":"guadeloupe",
  "madinina":"martinique","korsou":"curacao","boneiru":"bonaire",
  "statia":"saint eustatius","anguille":"anguilla","caiman":"cayman",
  "islas virgenes":"virgin","mallorca":"majorca","menorca":"minorca",
  "eivissa":"ibiza","baleares":"balearic islands","rodos":"rhodes",
  "kerkyra":"corfu","cephalonia":"kefalonia","lesvos":"lesbos",
  "midilli":"lesbos","sakiz":"chios","sisam":"samos",
  "thira":"santorini","evvoia":"euboea","kypros":"cyprus",
  "kibris":"cyprus","jerba":"djerba","brazza":"brac",
  "curzola":"korcula","fayal":"faial","cabo verde":"cape verde",
  "malvinas":"falkland","saint helene":"saint helena","ascensao":"ascension",
  "pagalu":"annobon","fernando poo":"bioko","bermudas":"bermuda",
  "groenlandia":"greenland","gronland":"greenland","kalaallit nunaat":"greenland",
  "foroyar":"faroe","faeroe":"faroe","hjaltland":"shetland",
  "orcadas":"orkney","dhivehi raajje":"maldives","maldivas":"maldives",
  "sesel":"seychelles","maurice":"mauritius","mauricio":"mauritius",
  "ile bourbon":"reunion","komori":"comoros","comoras":"comoros",
  "maore":"mayotte","unguja":"zanzibar","suqutra":"socotra",
  "laccadive":"lakshadweep","laquedivas":"lakshadweep","ceilao":"sri lanka",
  "nueva guinea":"new guinea","ishigakijima":"ishigaki","ezo":"hokkaido",
  "quelpart":"jeju","sahalin":"sakhalin","chishima":"kuril",
  "gran bretana":"great britain","grande bretagne":"great britain","irlanda":"ireland",
  "islandia":"iceland","innse gall":"outer hebrides","ynys mon":"anglesey",
  "fyn":"funen","jylland":"jutland","heligoland":"helgoland",
  "waddeneilanden":"wadden","cap breton":"cape breton","iles de la madeleine":"magdalen",
  "iles de la reine charlotte":"haida gwaii","aleutianas":"aleutian","isla de pascua":"easter",
  "rapa nui":"easter","terre de feu":"tierra south fuego","noronha":"fernando de noronha",
  "terre de baffin":"baffin","mailand":"milan","genua":"genoa",
  "florenz":"florence","venedig":"venice","neapel":"naples",
  "lissabon":"lisbon","warschau":"warsaw","krakau":"krakow",
  "prag":"prague","athen":"athens","saloniki":"thessaloniki",
  "belgrad":"belgrade","agram":"zagreb","bukarest":"bucharest",
  "konstantinopel":"istanbul","kairo":"cairo","alexandrien":"alexandria",
  "algier":"algiers","marrakesch":"marrakech","akkra":"accra",
  "daressalam":"dar es salaam","kapstadt":"cape","windhuk":"windhoek",
  "moskau":"moscow","kiew":"kyiv",
  "edinburg":"edinburgh","nizza":"nice","luxemburg":"luxembourg",
  "schanghai":"shanghai","kanton":"guangzhou","taipeh":"taipei",
  "singapur":"singapore","kalkutta":"kolkata","teheran":"tehran",
  "bagdad":"baghdad","riyad":"riyadh","dschidda":"jeddah",
  "maskat":"muscat","nikosia":"nicosia","mexiko stadt":"mexico city",
  "havanna":"havana","panama stadt":"panama","neu york":"new york",
  "londres":"london","edimbourg":"edinburgh","anvers":"antwerp",
  "gand":"ghent","hambourg":"hamburg","francfort":"frankfurt",
  "dresde":"dresden","hanovre":"hanover","varsovie":"warsaw",
  "cracovie":"krakow","bucarest":"bucharest","athenes":"athens",
  "salonique":"thessaloniki","caire":"cairo","alexandrie":"alexandria",
  "moscou":"moscow","saint petersbourg":"saint petersburg","copenhague":"copenhagen",
  "pekin":"beijing","singapour":"singapore","manille":"manila",
  "katmandou":"kathmandu","kaboul":"kabul","djeddah":"jeddah",
  "mascate":"muscat","damas":"damascus","nicosie":"nicosia",
  "havane":"havana","saint domingue":"saint domingo","edimburgo":"edinburgh",
  "bruselas":"brussels","amberes":"antwerp","gante":"ghent",
  "brujas":"bruges","lieja":"liege","luxemburgo":"luxembourg",
  "berna":"berne","ginebra":"geneva","basilea":"basel",
  "viena":"vienna","salzburgo":"salzburg","hamburgo":"hamburg",
  "estucarda":"stuttgart","varsovia":"warsaw","cracovia":"krakow",
  "praga":"prague","belgrado":"belgrade","atenas":"athens",
  "estambul":"istanbul","alejandria":"alexandria","argel":"algiers",
  "tunez":"tunis","abiyan":"abidjan","acra":"accra",
  "dar es salam":"dar es salaam","addis abeba":"addis ababa","jartum":"khartoum",
  "mogadiscio":"mogadishu","johannesburgo":"johannesburg","moscu":"moscow",
  "estocolmo":"stockholm","gotemburgo":"gothenburg","reikiavik":"reykjavik",
  "seul":"seoul","nueva delhi":"new delhi","calcuta":"kolkata",
  "katmandu":"kathmandu","riad":"riyadh","yeda":"jeddah",
  "jerusalen":"jerusalem","damasco":"damascus","aman":"amman",
  "bruxelas":"brussels","zurique":"zurich","genebra":"geneva",
  "basileia":"basel","munique":"munich","berlim":"berlin",
  "francoforte":"frankfurt","estugarda":"stuttgart","dresda":"dresden",
  "hanower":"hanover","nuremberga":"nuremberg","budapeste":"budapest",
  "bucareste":"bucharest","zagrebe":"zagreb","liubliana":"ljubljana",
  "escopia":"skopje","ancara":"ankara","dacar":"dakar",
  "abidja":"abidjan","quinshasa":"kinshasa","adis abeba":"addis ababa",
  "cartum":"khartoum","joanesburgo":"johannesburg","cidade do cabo":"cape",
  "vinduque":"windhoek","moscovo":"moscow","saint petersburgo":"saint petersburg",
  "quieve":"kyiv","helsinquia":"helsinki","copenhaga":"copenhagen",
  "requiavique":"reykjavik","pequim":"beijing","xangai":"shanghai",
  "cantao":"guangzhou","taipe":"taipei","toquio":"tokyo",
  "quioto":"kyoto","banguecoque":"bangkok","jacarta":"jakarta",
  "nova deli":"new delhi","bombaim":"mumbai","carachi":"karachi",
  "daca":"dhaka","catmandu":"kathmandu","cabul":"kabul",
  "teera":"tehran","bagdade":"baghdad","riade":"riyadh",
  "jeda":"jeddah","doa":"doha","beirute":"beirut",
  "sevilha":"seville","bilbau":"bilbao","saragoca":"saragossa",
  "gijao":"gijon","corunha":"a coruna","saint sebastiao":"saint sebastian",
  "logronho":"logrono","melilha":"melilla","londra":"london",
  "dublino":"dublin","anversa":"antwerp","liegi":"liege",
  "lussemburgo":"luxembourg","zurigo":"zurich","ginevra":"geneva",
  "salisburgo":"salzburg","berlino":"berlin","amburgo":"hamburg",
  "stoccarda":"stuttgart","lipsia":"leipzig","norimberga":"nuremberg",
  "varsavia":"warsaw","danzica":"gdansk","breslavia":"wroclaw",
  "zagabria":"zagreb","lubiana":"ljubljana","atene":"athens",
  "salonicco":"thessaloniki","alessandria":"alexandria","algeri":"algiers",
  "tunisi":"tunis","khartum":"khartoum","mosca":"moscow",
  "stoccolma":"stockholm","copenaghen":"copenhagen","pechino":"beijing",
  "giacarta":"jakarta","nuova delhi":"new delhi","gedda":"jeddah",
  "gerusalemme":"jerusalem","lisbona":"lisbon","barcellona":"barcelona",
  "siviglia":"seville","saragozza":"saragossa","cadice":"cadiz",
  "londen":"london","bazel":"basel","wenen":"vienna",
  "berlijn":"berlin","keulen":"cologne","neurenberg":"nuremberg",
  "praag":"prague","boedapest":"budapest","boekarest":"bucharest",
  "athene":"athens","istanboel":"istanbul","khartoem":"khartoum",
  "moskou":"moscow","kopenhagen":"copenhagen","sjanghai":"shanghai",
  "seoel":"seoul","manilla":"manila","jeruzalem":"jerusalem",
  "beiroet":"beirut","frankreich":"france","spanien":"spain",
  "italien":"italy","niederlande":"netherlands","belgien":"belgium",
  "polen":"poland","tschechien":"czechia","slowakei":"slovakia",
  "ungarn":"hungary","slowenien":"slovenia","kroatien":"croatia",
  "bosnien":"bosnia","serbien":"serbia","albanien":"albania",
  "nordmazedonien":"north macedonia","bulgarien":"bulgaria","rumanien":"romania",
  "moldawien":"moldova","weissrussland":"belarus","russland":"russia",
  "estland":"estonia","lettland":"latvia","litauen":"lithuania",
  "danemark":"denmark","schweden":"sweden","norwegen":"norway",
  "finnland":"finland","irland":"ireland","grossbritannien":"great britain",
  "schottland":"scotland","griechenland":"greece","turkei":"turkey",
  "zypern":"cyprus","allemagne":"germany","espagne":"spain",
  "italie":"italy","pays bas":"netherlands","autriche":"austria",
  "pologne":"poland","tchequie":"czechia","slovaquie":"slovakia",
  "hongrie":"hungary","slovenie":"slovenia","croatie":"croatia",
  "bosnie":"bosnia","serbie":"serbia","albanie":"albania",
  "bulgarie":"bulgaria","roumanie":"romania","moldavie":"moldova",
  "bielorussie":"belarus","russie":"russia","estonie":"estonia",
  "lettonie":"latvia","lituanie":"lithuania","suede":"sweden",
  "norvege":"norway","finlande":"finland","islande":"iceland",
  "irlande":"ireland","royaume uni":"united kingdom","angleterre":"england",
  "ecosse":"scotland","pays de galles":"wales","grece":"greece",
  "turquie":"turkey","chypre":"cyprus","malte":"malta",
  "alemania":"germany","francia":"france","paises bajos":"netherlands",
  "suiza":"switzerland","belgica":"belgium","polonia":"poland",
  "chequia":"czechia","eslovaquia":"slovakia","hungria":"hungary",
  "eslovenia":"slovenia","croacia":"croatia","rumania":"romania",
  "moldavia":"moldova","ucrania":"ukraine","bielorrusia":"belarus",
  "rusia":"russia","letonia":"latvia","lituania":"lithuania",
  "dinamarca":"denmark","suecia":"sweden","noruega":"norway",
  "finlandia":"finland","reino unido":"united kingdom","inglaterra":"england",
  "escocia":"scotland","gales":"wales","grecia":"greece",
  "turquia":"turkey","chipre":"cyprus","alemanha":"germany",
  "franca":"france","paises baixos":"netherlands","suica":"switzerland",
  "servia":"serbia","romenia":"romania","bielorrussia":"belarus",
  "pais de gales":"wales","germania":"germany","portogallo":"portugal",
  "paesi bassi":"netherlands","belgio":"belgium","cechia":"czechia",
  "slovacchia":"slovakia","ungheria":"hungary","croazia":"croatia",
  "ucraina":"ukraine","bielorussia":"belarus","lettonia":"latvia",
  "danimarca":"denmark","svezia":"sweden","norvegia":"norway",
  "islanda":"iceland","regno unito":"united kingdom","inghilterra":"england",
  "scozia":"scotland","galles":"wales","turchia":"turkey",
  "cipro":"cyprus","duitsland":"germany","frankrijk":"france",
  "oostenrijk":"austria","zwitserland":"switzerland","tsjechie":"czechia",
  "slowakije":"slovakia","hongarije":"hungary","kroatie":"croatia",
  "servie":"serbia","bulgarije":"bulgaria","roemenie":"romania",
  "oekraine":"ukraine","wit rusland":"belarus","rusland":"russia",
  "letland":"latvia","litouwen":"lithuania","denemarken":"denmark",
  "zweden":"sweden","noorwegen":"norway","ijsland":"iceland",
  "ierland":"ireland","verenigd koninkrijk":"united kingdom","engeland":"england",
  "schotland":"scotland","griekenland":"greece","turkije":"turkey",
  "indien":"india","bangladesch":"bangladesh","kambodscha":"cambodia",
  "indonesien":"indonesia","philippinen":"philippines","mongolei":"mongolia",
  "japon":"japan","chine":"china","coree":"korea",
  "inde":"india","bhoutan":"bhutan","thailande":"thailand",
  "cambodge":"cambodia","malaisie":"malaysia","indonesie":"indonesia",
  "mongolie":"mongolia","corea":"korea","banglades":"bangladesh",
  "butan":"bhutan","tailandia":"thailand","camboya":"cambodia",
  "malasia":"malaysia","mexiko":"mexico","brasilien":"brazil",
  "argentinien":"argentina","kolumbien":"colombia","bolivien":"bolivia",
  "kuba":"cuba","jamaika":"jamaica","dominikanische republik":"dominican republic",
  "mexique":"mexico","bresil":"brazil","argentine":"argentina",
  "perou":"peru","colombie":"colombia","equateur":"ecuador",
  "bolivie":"bolivia","jamaique":"jamaica","republique dominicaine":"dominican republic",
  "porto rico":"puerto rico","mejico":"mexico","republica dominicana":"dominican republic",
  "belice":"belize","agypten":"egypt","libyen":"libya",
  "tunesien":"tunisia","algerien":"algeria","marokko":"morocco",
  "mauretanien":"mauritania","tschad":"chad","sudsudan":"south sudan",
  "athiopien":"ethiopia","dschibuti":"djibouti","kenia":"kenya",
  "tansania":"tanzania","ruanda":"rwanda","mosambik":"mozambique",
  "sambia":"zambia","simbabwe":"zimbabwe","botsuana":"botswana",
  "sudafrika":"south africa","madagaskar":"madagascar","seychellen":"seychelles",
  "komoren":"comoros","kongo":"congo","gabun":"gabon",
  "kamerun":"cameroon","elfenbeinkuste":"ivory coast","kap verde":"cape verde",
  "egypte":"egypt","libye":"libya","tunisie":"tunisia",
  "algerie":"algeria","maroc":"morocco","mauritanie":"mauritania",
  "tchad":"chad","soudan":"sudan","ethiopie":"ethiopia",
  "erythree":"eritrea","somalie":"somalia","ouganda":"uganda",
  "tanzanie":"tanzania","zambie":"zambia","namibie":"namibia",
  "comores":"comoros","cameroun":"cameroon","guinee":"guinea",
  "gambie":"gambia","cap vert":"cape verde","egipto":"egypt",
  "libia":"libya","argelia":"algeria","marruecos":"morocco",
  "etiopia":"ethiopia","yibuti":"djibouti","zimbabue":"zimbabwe",
  "sudafrica":"south africa","lesoto":"lesotho","esuatini":"eswatini",
  "camerun":"cameroon","costa de marfil":"ivory coast","sierra leona":"sierra leone",
  "australien":"australia","neuseeland":"new zealand","papua neuguinea":"papua new guinea",
  "fidschi":"fiji","salomonen":"solomon","marshallinseln":"marshall",
  "mikronesien":"micronesia","australie":"australia","nouvelle zelande":"new zealand",
  "papouasie nouvelle guinee":"papua new guinea","fidji":"fiji","salomon":"solomon",
  "palaos":"palau","micronesie":"micronesia","nueva zelanda":"new zealand",
  "papua nueva guinea":"papua new guinea","fiyi":"fiji","irak":"iraq",
  "palastina":"palestine","jordanien":"jordan","libanon":"lebanon",
  "syrien":"syria","saudi arabien":"saudi arabia","jemen":"yemen",
  "vereinigte arabische emirate":"united arab emirates","katar":"qatar","jordanie":"jordan",
  "liban":"lebanon","syrie":"syria","arabie saoudite":"saudi arabia",
  "emirats arabes unis":"united arab emirates","bahrein":"bahrain","koweit":"kuwait",
  "palestina":"palestine","jordania":"jordan","libano":"lebanon",
  "siria":"syria","arabia saudita":"saudi arabia","emiratos arabes unidos":"united arab emirates",
  "catar":"qatar","barein":"bahrain","vereinigte staaten":"united states",
  "etats unis":"united states","estados unidos":"united states","stati uniti":"united states",
  "verenigde staten":"united states","usa":"united states","uk":"united kingdom",
  "uae":"united arab emirates","nz":"new zealand","nola":"new orleans",
  "stl":"saint louis","pdx":"portland","slc":"salt lake",
  "hk":"hong kong","bkk":"bangkok","jkt":"jakarta",
  "syd":"sydney","akl":"auckland","joburg":"johannesburg",
  "jozi":"johannesburg","sampa":"saint paulo","baires":"buenos aires",
  "pom":"pt moresby","atx":"austin","phx":"phoenix",
  "lax":"los angeles","sfo":"saint francisco","ord":"chicago",
  "jfk":"new york","dtw":"detroit","msp":"minneapolis",
  "bna":"nashville","evreyskaya":"jewish",
  "saint pietroburgo":"saint petersburg","georgia south south":"south georgia","sandwich south south":"south sandwich",
  "timor east":"east timor","ciudad south cabo":"cape","citta south capo":"cape",
  "macedoine du north":"north macedonia","macedonia south north":"north macedonia","macedonia do north":"north macedonia",
  "north macedonie":"north macedonia","soudan du south":"south sudan","afrique du south":"south africa",
  "sudan south south":"south sudan",
  /* 第3輪深查（2026-12-20）：依時區 UTC+14→UTC-12 逐區核對，含分數時區（Chatham +12:45/+13:45、Lord Howe +10:30、Adelaide +9:30、Eucla +8:45、Myanmar/Cocos +6:30、Nepal +5:45、India +5:30、Afghanistan +4:30、Iran +3:30、Newfoundland -3:30/-2:30、Marquesas -9:30）與小區塊/飛地（Kaliningrad、Ceuta、Canary、Faroe、Åland、Vatican、Cyprus north、Transnistria、Kosovo、Greenland 各區、Arizona/Indiana 等美國分區郡）；二級行政區、城市區/自治市、轉寫變體（中/日/韓/越/泰/印/阿/俄）、歷史名、小島群島、美國州暱稱、英國郡、德 Kreise、法省、西班牙/義大利省、波蘭省會變體。同名異地/泛用字不收；別名只對同一地點，不跨時區對應。 */
  "abbotabad":"abbottabad","abbotsford bc":"abbotsford",
  "aberdaugleddau":"milford haven","aberdovey":"aberdyfi",
  "aberhonddu":"brecon","aberteifi":"cardigan",
  "abseron":"absheron","abu sunbul":"abu simbel",
  "abudhabi":"abu dhabi","acapulco guerrero":"acapulco",
  "ad dair":"dair","ad damazin":"ed damazin",
  "ad damir":"ad damer","ad dar al bayda":"casablanca",
  "ad dilta":"nile delta","adalia":"antalya",
  "adamstown pitcairn":"adamstown","admiralty":"manus",
  "agades":"agadez","agrinion":"agrinio",
  "agstafa":"aghstafa","aguascalientes mexico":"aguascalientes",
  "ahaggar":"hoggar","ahuriri":"napier",
  "ahwaz":"ahvaz","aiaccio":"ajaccio",
  "airdrie alberta":"airdrie","ais de provenca":"aix en provence",
  "ajax ontario":"ajax","ajlun":"ajloun",
  "akirana":"auckland","akmolinsk":"astana",
  "al aali":"aali","al aghwat":"laghouat",
  "al anbar":"anbar","al arish":"arish",
  "al asabah":"assaba","al baqaa":"baqaa",
  "al baraknah":"brakna","al birah":"al bireh",
  "al duwaym":"ed dueim","al fao":"fao",
  "al fashir":"el fasher","al ghurdaqah":"hurghada",
  "al hawd al gharbi":"hodh el gharbi","al hawd ash sharqi":"hodh ech chargui",
  "al hidd":"hidd","al hofuf":"hofuf",
  "al husaymah":"al hoceima","al jabal al gharbi":"western mountain",
  "al jadidah":"el jadida","al jahra":"jahra",
  "al jalfah":"djelfa","al jinaynah":"geneina",
  "al karak":"karak","al khartum":"khartoum",
  "al khartum bahri":"khartoum north","al khawr":"al khor",
  "al khums":"khoms","al kut":"kut",
  "al mahallah al kubra":"el mahalla el kubra","al mahdiyah":"mahdia",
  "al mujlad":"muglad","al muritaniyah":"mauritania",
  "al qadarif":"gedaref","al qaim":"qaim",
  "al qantarah":"qantara","al qasr al kabir":"ksar el kebir",
  "al qasrayn":"kasserine","al qatif":"qatif",
  "al qusayr":"quseir","al ubayyid":"el obeid",
  "al uyun":"laayoune","al wahat ad dakhilah":"dakhla",
  "al wahat al bahriyah":"bahariya","al wahat al kharijah":"kharga",
  "alain":"al ain","alajuela costa rica":"alajuela",
  "alamein":"el alamein","alashan":"alxa",
  "alexandropol":"gyumri","alexandroupolis":"alexandroupoli",
  "all saint antigua":"all saint","alleppey":"alappuzha",
  "almalyk":"olmaliq","alofi niue":"alofi",
  "aloha":"hawaii","along":"aalo",
  "alula":"al ula","alytaus":"alytus",
  "amatitlan guatemala":"amatitlan","ambato ecuador":"ambato",
  "amdavad":"ahmedabad","amid":"diyarbakir",
  "amida":"diyarbakir","amisos":"samsun",
  "amwythig":"shrewsbury","an cabhan":"cavan",
  "an eaglais bhreac":"falkirk","an gearasdan":"fort william",
  "an iarmhi":"westmeath","an iur":"newry",
  "an longfort":"longford","an lorgan":"lurgan",
  "an mhi":"meath","an nabk":"nabk",
  "an najaf":"najaf","an omaigh":"omagh",
  "an oriant":"lorient","an srabhan":"strabane",
  "an t oban":"oban","anatom":"aneityum",
  "anchorage alaska":"anchorage","angels":"los angeles",
  "angelu":"anglet","angerburg":"wegorzewo",
  "angiang":"an giang","angmagssalik":"tasiilaq",
  "anking":"anqing","antibol":"antibes",
  "antofagasta chile":"antofagasta","aodou an arvor":"cotes d armor",
  "aonghas":"angus","aontroim":"antrim",
  "aoraki":"mount cook","aparima":"riverton",
  "apenrade":"aabenraa","apia samoa":"apia",
  "apopa el salvador":"apopa","aquisgrana":"aix la chapelle",
  "ar caibh":"orkney","ar rashidiyah":"errachidia",
  "ar ribat":"rabat","ar riffa":"riffa",
  "ar rustaq":"rustaq","aracaju southeast":"aracaju",
  "ard mhacha":"armagh","arecibo puerto rico":"arecibo",
  "arequipa peru":"arequipa","argyll":"argyll and bute",
  "arica chile":"arica","arima trinidad":"arima",
  "armenia colombia":"armenia","arrah":"ara",
  "artemivsk":"bakhmut","aryanah":"ariana",
  "as sahra al gharbiyah":"western sahara","as said":"upper egypt",
  "as seeb":"seeb","asante":"ashanti",
  "aseb":"assab","aseer":"asir",
  "askeran":"khojaly","asmera":"asmara",
  "astrachan":"astrakhan","astrida":"huye",
  "asturies":"asturias","asuncion paraguay":"asuncion",
  "asyut":"assiut","at taif":"taif",
  "at trarzah":"trarza","ath cliath":"dublin",
  "atlantic pyrenees":"pyrenees atlantiques","atsimo andrefana":"southwestern",
  "atsimo atsinanana":"southeastern","attalia":"antalya",
  "australia meridionale":"south australia","australia south south":"south australia",
  "australie meridionale":"south australia","avarua cook":"avarua",
  "avinhon":"avignon","awasa":"hawassa",
  "axum":"aksum","ayacucho peru":"ayacucho",
  "ayn salah":"in salah","ayn tamushant":"ain temouchent",
  "az zarqa":"zarqa","az zawiyah":"zawiya",
  "azerbaijan east":"east azerbaijan","azerbaijan west":"west azerbaijan",
  "babahoyo ecuador":"babahoyo","bacgiang":"north giang",
  "baclieu":"north lieu","bacninh":"north ninh",
  "badagara":"vadakara","badger":"wisconsin",
  "bae colwyn":"colwyn bay","baharampur":"berhampore",
  "baile an chaisil":"ballycastle","baile meana":"ballymena",
  "baile na mainistreach":"newtownabbey","baile uilleim":"hamilton",
  "baiona":"bayonne","bakerganj":"barishal",
  "bakharden":"baharly","balasore":"baleshwar",
  "balazsfalva":"blaj","bamian":"bamyan",
  "banaadir":"banadir","banda oriental":"uruguay",
  "bandixon":"bandikhan","bandoeng":"bandung",
  "banffyhunyad":"huedin","banghazi":"benghazi",
  "banha":"benha","bani mallal":"beni mellal",
  "baquba":"baqubah","baragarh":"bargarh",
  "barcelona venezuela":"barcelona","bariloche":"saint carlos de bariloche",
  "barossa":"barossa valley","barquisimeto venezuela":"barquisimeto",
  "barranquilla colombia":"barranquilla","barri":"barry",
  "barrie ontario":"barrie","barrow alaska":"utqiagvik",
  "bas uele":"lower uele","bassam":"grand bassam",
  "basse kotto":"lower kotto","basseterre saint kitts":"basseterre",
  "basutoland":"lesotho","batum":"batumi",
  "bay":"massachusetts","bayamo cuba":"bayamo",
  "bayamon puerto rico":"bayamon","baydhabo":"baidoa",
  "baykonur":"baikonur","beal an atha":"ballina",
  "beal atha na sluaighe":"ballinasloe","beannchar":"bangor",
  "beantown":"boston","beaver":"oregon",
  "becharre":"bsharri","bechuanaland":"botswana",
  "beds":"bedfordshire","beehive":"utah",
  "begawan":"bandar seri begawan","bekabad":"bekobod",
  "belem pa":"belem","belet uen":"beledweyne",
  "belgard":"bialogard","belgaum":"belagavi",
  "belgian congo":"democratic republic of the congo","bellovar":"bjelovar",
  "belmopan belize":"belmopan","belo horizonte mg":"belo horizonte",
  "bender cassim":"bosaso","beni shangul gumuz":"benishangul gumuz",
  "bentre":"ben tre","beregszasz":"berehove",
  "berhampur":"brahmapur","besiers":"beziers",
  "beszterce":"bistrita","besztercebanya":"banska bystrica",
  "bethel alaska":"bethel","bezawada":"vijayawada",
  "bezmein":"abadan","bhadgaon":"bhaktapur",
  "bhairahawa":"siddharthanagar","bienhoa":"bien hoa",
  "big apple":"new york","big d":"dallas",
  "bijayah":"bejaia","binhdinh":"binh dinh",
  "bioko north":"north bioko","bioko south":"south bioko",
  "birmania":"myanmar","birmanie":"myanmar",
  "birmanya":"myanmar","blainville quebec":"blainville",
  "bluegrass":"kentucky","boa vista rr":"boa vista",
  "bogota colombia":"bogota","bohmisch krumau":"cesky krumlov",
  "bojador":"boujdour","boosaaso":"bosaso",
  "border village wa":"border","bordeu":"bordeaux",
  "bornu":"borno","brades montserrat":"brades",
  "brampton ontario":"brampton","brandon manitoba":"brandon",
  "brasilia df":"brasilia","brasso":"brasov",
  "brecknockshire":"powys","bremersdorp":"manzini",
  "brest litovsk":"brest","brest litowsk":"brest",
  "brew":"milwaukee","brezhnev":"naberezhnye chelny",
  "bridgetown barbados":"bridgetown","brieg":"brzeg",
  "briva":"brive la gaillarde","broach":"bharuch",
  "bronx ny":"bronx","brooklyn ny":"brooklyn",
  "brossard quebec":"brossard","brusa":"bursa",
  "bryste":"bristol","bucaramanga colombia":"bucaramanga",
  "buckeye":"ohio","bucks":"buckinghamshire",
  "buenos aires argentina":"buenos aires","buldhana":"buldana",
  "bulsar":"valsad","bunzlau":"boleslawiec",
  "buraidah":"buraydah","burao":"burco",
  "burkina":"burkina faso","burlington ontario":"burlington",
  "burma":"myanmar","burnaby bc":"burnaby",
  "bushire":"bushehr","byumba":"gicumbi",
  "caba":"buenos aires","caeredin":"edinburgh",
  "caerfaddon":"bath","caerffili":"caerphilly",
  "caerfyrddin":"carmarthen","caergaint":"canterbury",
  "caergrawnt":"cambridge","caergybi":"holyhead",
  "caerloyw":"gloucester","caernarfonshire":"gwynedd",
  "caerwrangon":"worcester","caerwynt":"winchester",
  "caerwysg":"exeter","caguas puerto rico":"caguas",
  "caiguna wa":"caiguna","caiseal":"cashel",
  "caislean an bharraigh":"castlebar","cajamarca peru":"cajamarca",
  "calama chile":"calama","calavi":"abomey calavi",
  "calgary alberta":"calgary","cali colombia":"cali",
  "cali sabiix":"ali sabieh","calicut":"kozhikode",
  "camaguey cuba":"camaguey","camau":"ca mau",
  "cambridge ontario":"cambridge","campeche mexico":"campeche",
  "campha":"cam pha","campinas sp":"campinas",
  "campo grande ms":"campo grande","canas":"cannes",
  "cancun quintana roo":"cancun","cannanore":"kannur",
  "cantho":"can tho","caobang":"cao bang",
  "cape verd":"cape verde","capital federal argentina":"buenos aires",
  "caracas venezuela":"caracas","carcassona":"carcassonne",
  "cardiganshire":"ceredigion","cargados carajos":"saint brandon",
  "carnarvon":"caernarfon","carolina puerto rico":"carolina",
  "carraig fhearghais":"carrickfergus","cartagena colombia":"cartagena",
  "cartago costa rica":"cartago","castell nedd":"neath",
  "castello":"castellon de la plana","castillejos":"fnideq",
  "castries saint lucia":"castries","cataibh":"sutherland",
  "cathair na mart":"westport","cayenne french guiana":"cayenne",
  "ceannanus":"kells","ceerigaabo":"erigavo",
  "celilabad":"jalilabad","centennial":"colorado",
  "centrafrique":"central african","ceylon":"sri lanka",
  "chaghcharan":"firozkoh","chaguanas trinidad":"chaguanas",
  "chaharmahal va bakhtiari":"chaharmahal and bakhtiari","chalkis":"chalkida",
  "changdu":"qamdo","changsu":"jangsu",
  "chapai nawabganj":"chapainawabganj","charlestown nevis":"charlestown",
  "charlottetown pei":"charlottetown","chatham inseln":"chatham",
  "chatos":"serdarli","chechon":"jecheon",
  "chefoo":"yantai","chengtu":"chengdu",
  "cheren":"keren","chetumal quintana roo":"chetumal",
  "chi":"chicago","chian":"jian",
  "chiclayo peru":"chiclayo","chihuahua mexico":"chihuahua",
  "chilliwack bc":"chilliwack","chilpancingo guerrero":"chilpancingo",
  "chimalhuacan mexico":"chimalhuacan","chimbote peru":"chimbote",
  "chinan":"jinan","chinandega nicaragua":"chinandega",
  "chinautla guatemala":"chinautla","chindo":"jindo",
  "chinhua":"jinhua","chinju":"jinju",
  "chinmen":"kinmen","chirchik":"chirchiq",
  "chisimayu":"kismayo","chitre panama":"chitre",
  "chkalov":"orenburg","cholo":"thyolo",
  "choloma honduras":"choloma","choluteca honduras":"choluteca",
  "chonan":"cheonan","chonburi":"chon buri",
  "chongdo":"cheongdo","chongup":"jeongeup",
  "chorwon":"cheorwon","choukou":"zhoukou",
  "choumen":"shumen","christianssand":"kristiansand",
  "ciarrai":"kerry","cienfuegos cuba":"cienfuegos",
  "cill airne":"killarney","cill dara":"kildare",
  "cill mhantain":"wicklow","cill mhearnaig":"kilmarnock",
  "cill rimhinn":"saint andrews","cille bhrighde an ear":"east kilbride",
  "circle":"indianapolis","cirenaica":"cyrenaica",
  "cirque de cilaos":"cilaos","cirque de mafate":"mafate",
  "ciudad de guatemala":"guatemala","ciudad de panama":"panama",
  "ciudad nezahualcoyotl":"nezahualcoyotl","clare":"clare valley",
  "clarmont":"clermont ferrand","cocanada":"kakinada",
  "cochabamba bolivia":"cochabamba","cocklebiddy wa":"cocklebiddy",
  "coffs":"coffs harbour","colima mexico":"colima",
  "colon panama":"colon","comayagua honduras":"comayagua",
  "concepcion chile":"concepcion","congo brazzaville":"congo",
  "congo kinshasa":"democratic republic of the congo","constanza":"constanta",
  "contagem mg":"contagem","coorg":"kodagu",
  "copiapo chile":"copiapo","coquitlam bc":"coquitlam",
  "cordoba argentina":"cordoba","cornhusker":"nebraska",
  "corozal belize":"corozal","corrientes argentina":"corrientes",
  "corti":"corte","costa do marfim":"ivory coast",
  "cote d ivoire":"ivory coast","coxsbazar":"coxs bazar",
  "cranz":"zelenogradsk","cream":"milwaukee",
  "cuanza north":"north cuanza","cuanza south":"south cuanza",
  "cucuta colombia":"cucuta","cuenca ecuador":"cuenca",
  "cuernavaca morelos":"cuernavaca","cuiaba mount":"cuiaba",
  "cuil raithin":"coleraine","culiacan sinaloa":"culiacan",
  "cumana venezuela":"cumana","curitiba pr":"curitiba",
  "cusco peru":"cusco","custrin":"kostrzyn nad odra",
  "cuvette west":"west cuvette","cuzco peru":"cusco",
  "cyangugu":"rusizi","daklak":"dak lak",
  "daknong":"dak nong","dalarnas":"dalarna",
  "dalat":"da lat","daltonganj":"medininagar",
  "damagaram":"zinder","danang":"da nang",
  "dangriga belize":"dangriga","dara":"daraa",
  "darnah":"derna","dartmouth nova scotia":"dartmouth",
  "david panama":"david","debreczin":"debrecen",
  "debubawi keih bahri":"southern red sea","decamere":"dekemhare",
  "dehli":"delhi","delgado el salvador":"delgado",
  "delta bc":"delta","denau":"denov",
  "derby":"louisville","derik":"al malikiyah",
  "desuq":"desouk","deutsch brod":"havlickuv brod",
  "deutsch eylau":"ilawa","deutsch krone":"walcz",
  "dhale":"ad dali","dhangadi":"dhangadhi",
  "dharamsala":"dharamshala","diani":"diani beach",
  "diedenhofen":"thionville","dienbien":"dien bien",
  "dilli":"delhi","dinapore":"danapur",
  "dinbych":"denbigh","dinbych y pysgod":"tenby",
  "diyarbekir":"diyarbakir","djambi":"jambi",
  "dniprodzerzhynsk":"kamianske","dohuk":"duhok",
  "doire":"derry","dongha":"dong ha",
  "donghoi":"dong hoi","dongnai":"dong nai",
  "donibane garazi":"saint jean pied de pt","donibane lohizune":"saint jean de luz",
  "doutchi":"dogondoutchi","drc":"democratic republic of the congo",
  "dristra":"silistra","druk yul":"bhutan",
  "drukyul":"bhutan","drummondville quebec":"drummondville",
  "duala":"douala","dubossary":"dubasari",
  "duinkerken":"dunkirk","dulyn":"dublin",
  "duma":"douma","dumfriesshire":"dumfries and galloway",
  "dumyat":"damietta","dun breatainn":"dumbarton",
  "dun deagh":"dundee","dun garbhan":"dungarvan",
  "dun geanainn":"dungannon","dun na ngall":"donegal",
  "dun padraig":"downpatrick","dun pharlain":"dunfermline",
  "dun phris":"dumfries","dunqulah":"dongola",
  "duran ecuador":"duran","durango mexico":"durango",
  "durlas":"thurles","dusamareb":"dhuusamareeb",
  "dutch harbor":"dutch harbour","dzaudzhikau":"vladikavkaz",
  "dzhalal abad":"jalal abad","earra ghaidheal":"argyll and bute",
  "east equatoria":"eastern equatoria","east kavango":"kavango east",
  "east rand":"ekurhuleni","east riding":"east riding of yorkshire",
  "eastern pyrenees":"pyrenees orientales","eastern transvaal":"mpumalanga",
  "ebenrode":"nesterov","ecatepec mexico":"ecatepec",
  "edessa":"sanliurfa","edina":"elmina",
  "edmonton alberta":"edmonton","edo":"tokyo",
  "efrog":"york","egentliga finland":"southwest finland",
  "egentliga tavastland":"kanta hame","egmont":"mount taranaki",
  "ekaterinodar":"krasnodar","ekenas":"tammisaari",
  "eko":"lagos","el arish":"arish",
  "el kef":"kef","el progreso honduras":"el progreso",
  "elez han":"hani i elezit","elisabethpol":"ganja",
  "ellice":"tuvalu","emerald":"seattle",
  "empire":"new york","ennedi east":"east ennedi",
  "ennedi west":"west ennedi","enshih":"enshi",
  "eochail":"youghal","equality":"wyoming",
  "erivan":"yerevan","erzerum":"erzurum",
  "escuitla guatemala":"escuintla","eski dzhumaya":"targovishte",
  "eslamshahr":"islamshahr","esmeraldas ecuador":"esmeraldas",
  "esseck":"osijek","esteli nicaragua":"esteli",
  "ethekwini":"durban","eucla wa":"eucla",
  "evergreen":"washington","eyre":"eyre peninsula",
  "faaa tahiti":"faaa","faifo":"hoi an",
  "fairbanks alaska":"fairbanks","faizabad":"ayodhya",
  "fas":"fes","fashoda":"kodok",
  "fatshan":"foshan","faya":"faya largeau",
  "faylakah":"failaka","fazzan":"fezzan",
  "ferke":"ferkessedougou","fernando po":"bioko",
  "finfinne":"addis ababa","firoozabad":"firuzabad",
  "firozpur":"ferozepur","first":"delaware",
  "flacq":"central de flacq","flatow":"zlotow",
  "flensborg":"flensburg","fleurieu":"fleurieu peninsula",
  "florianopolis sc":"florianopolis","fort dauphin":"taolagnaro",
  "fort johnston":"mangochi","fort lamy":"ndjamena",
  "fort rosebery":"mansa","fort rousset":"owando",
  "fortaleza ce":"fortaleza","franzensbad":"frantiskovy lazne",
  "fredericton new brunswick":"fredericton","frederikshab":"paamiut",
  "freeport bahamas":"freeport","freo":"fremantle",
  "freudenthal":"bruntal","fribourg en brisgau":"freiburg",
  "friedek":"frydek mistek","friendly":"tonga",
  "fuglefjord":"fuglafjordur","fuhsin":"fuxin",
  "fusan":"busan","futa jallon":"fouta djallon",
  "gaalkacyo":"galkacyo","gaberones":"gaborone",
  "gablonz":"jablonec nad nisou","galapagos ecuador":"galapagos",
  "galatz":"galati","gallaibh":"caithness",
  "gambella":"gambela","gander newfoundland":"gander",
  "ganganagar":"sri ganganagar","garagum":"karakum",
  "garden":"new jersey","gateway":"saint louis",
  "gatineau quebec":"gatineau","gauhati":"guwahati",
  "gavleborgs":"gavleborg","gem":"idaho",
  "george town bahamas":"george","georgetown guyana":"georgetown",
  "georgia do south":"south georgia","gerolakkos":"alaykoy",
  "geyzing":"gyalshing","ghadames":"ghadamis",
  "gialai":"gia lai","giran":"yilan",
  "gissar":"hisar","glatz":"klodzko",
  "glubokoye":"hlybokaye","godthaab":"nuuk",
  "goiania go":"goiania","golden":"california",
  "golog":"guoluo","gonder":"gondar",
  "gopher":"minnesota","gorna dzhumaya":"blagoevgrad",
  "gotlands":"gotland","gouyave grenada":"gouyave",
  "goycay":"goychay","granada nicaragua":"granada",
  "granby quebec":"granby","grand canyon":"arizona",
  "granite":"new hampshire","granoble":"grenoble",
  "green mountain":"vermont","grianag":"greenock",
  "gross nowgorod":"veliky novgorod","guadalajara jalisco":"guadalajara",
  "guadalupe nuevo leon":"guadalupe","guantanamo cuba":"guantanamo",
  "guarulhos sp":"guarulhos","guayaquil ecuador":"guayaquil",
  "guaynabo puerto rico":"guaynabo","guba":"quba",
  "guelph ontario":"guelph","guilan":"gilan",
  "guine bissau":"guinea bissau","guinea ecuatorial":"equatorial guinea",
  "guinee equatoriale":"equatorial guinea","guliston":"gulistan",
  "gumbinnen":"gusev","guovdageaidnu":"kautokeino",
  "gushgy":"serhetabat","gustavia saint barthelemy":"gustavia",
  "guzor":"guzar","gwened":"vannes",
  "h":"houston","ha noi":"hanoi",
  "hadersleben":"haderslev","hagenau":"haguenau",
  "hagiang":"ha giang","halifax nova scotia":"halifax",
  "hallands":"halland","hamilton ontario":"hamilton",
  "hanam":"ha south","hankow":"wuhan",
  "hantan":"handan","hants":"hampshire",
  "haora":"howrah","hapchon":"hapcheon",
  "hargeysa":"hargeisa","hatien":"ha tien",
  "hatinh":"ha tinh","hatyai":"hat yai",
  "haut katanga":"upper katanga","haut lomami":"upper lomami",
  "haut mbomou":"upper mbomou","haut ogooue":"upper ogooue",
  "haut uele":"upper uele","haute kotto":"upper kotto",
  "haute matsiatra":"upper matsiatra","hauts bassins":"upper basins",
  "hauturu":"little barrier","hawkeye":"iowa",
  "heiho":"heihe","heijo":"pyongyang",
  "heiligenbeil":"mamonovo","heito":"pingtung",
  "hendaia":"hendaye","henffordd":"hereford",
  "henrique de carvalho":"saurimo","heredia costa rica":"heredia",
  "heretaunga":"hastings","hermosillo sonora":"hermosillo",
  "herts":"hertfordshire","hilo hawaii":"hilo",
  "himezi":"himeji","hinche haiti":"hinche",
  "hirschberg":"jelenia gora","hissar":"hisar",
  "hoabinh":"hoa binh","hogbonou":"pt novo",
  "hohensalza":"inowroclaw","hohenstein":"olsztynek",
  "hoihow":"haikou","hokang":"hegang",
  "hoko":"penghu","holguin cuba":"holguin",
  "hollandia":"jayapura","holsteinsborg":"sisimiut",
  "homer alaska":"homer","honolulu hawaii":"honolulu",
  "hoosier":"indiana","hormuzgan":"hormozgan",
  "horta faial":"horta","hospet":"hosapete",
  "hotlanta":"atlanta","hotse":"heze",
  "hsining":"xining","hsinkow":"xinzhou",
  "hsinyu":"xinyu","hsuchow":"xuzhou",
  "huancayo peru":"huancayo","huanuco peru":"huanuco",
  "huchow":"huzhou","hugli":"hooghly",
  "hulutao":"huludao","hungho":"honghe",
  "hungyen":"hung yen","huntingdonshire":"cambridgeshire",
  "huszt":"khust","hwaian":"huaian",
  "hwainan":"huainan","hwalien":"hualien",
  "hwasong":"hwaseong","hwlffordd":"haverfordwest",
  "ibague colombia":"ibague","ibarra ecuador":"ibarra",
  "ibhayi":"gqeberha","ibin":"yibin",
  "ica peru":"ica","ichang":"yichang",
  "iconium":"konya","idfu":"edfu",
  "ijdabiya":"ajdabiya","il ha gwilen":"ille et vilaine",
  "ile aldabra":"aldabra","ile alphonse":"alphonse",
  "ile aride":"aride","ile curieuse":"curieuse",
  "ile de la reunion":"reunion","ile desroches":"desroches",
  "ile felicite":"felicite","ile la digue":"la digue",
  "ile mahe":"mahe","ile marianne":"marianne",
  "ile maurice":"mauritius","ile praslin":"praslin",
  "ile silhouette":"silhouette","iles chatham":"chatham",
  "ilha boa vista":"boa vista","ilha da brava":"brava",
  "ilha de bolama":"bolama","ilha de bubaque":"bubaque",
  "ilha de mocambique":"island of mozambique","ilha de orango":"orango",
  "ilha de saint tome":"saint tome","ilha de santiago":"santiago",
  "ilha do fogo":"fogo","ilha do maio":"maio",
  "ilha do principe":"principe","ilha do sal":"sal",
  "ilha saint antao":"saint antao","ilha saint luzia":"saint luzia",
  "ilha saint nicolau":"saint nicolau","ilha saint vicente":"saint vicente",
  "ilhas bijagos":"bijagos","ilhas dos acores":"azores",
  "ilhas malvinas":"falkland","inbhir air":"ayr",
  "inbhir theorsa":"thurso","inbhir uige":"wick",
  "indy":"indianapolis","inis ceithleann":"enniskillen",
  "iniscorthaidh":"enniscorthy","innere stadt":"inner",
  "inshiri":"inchiri","insterburg":"chernyakhovsk",
  "inverness shire":"highland","iolotan":"yoloten",
  "iqaluit nunavut":"iqaluit","iquique chile":"iquique",
  "iquitos peru":"iquitos","isabel":"saint isabel",
  "islas galapagos":"galapagos","islas malvinas":"falkland",
  "ismailiyah":"ismailia","isna":"esna",
  "itikawa":"ichikawa","ivoorkust":"ivory coast",
  "jacmel haiti":"jacmel","jakobshavn":"ilulissat",
  "jakobstad":"pietarsaari","jalapa veracruz":"xalapa",
  "jambol":"yambol","jamtlands":"jamtland",
  "jaunde":"yaounde","jb":"johor bahru",
  "jenne":"djenne","jeremie haiti":"jeremie",
  "jibuti":"djibouti","jihchao":"rizhao",
  "jinsen":"incheon","joao pessoa pb":"joao pessoa",
  "joinville sc":"joinville","jonkopings":"jonkoping",
  "juarez chihuahua":"juarez","jubbada dhexe":"middle juba",
  "jubbada hoose":"lower juba","juliaca peru":"juliaca",
  "julianehab":"qaqortoq","juneau alaska":"juneau",
  "junub as sudan":"south sudan","kaahka":"kaka",
  "kabylie":"kabylia","kachchh":"kutch",
  "kafr ash shaykh":"kafr el sheikh","kagi":"chiayi",
  "kahului hawaii":"kahului","kailua hawaii":"kailua",
  "kajanaland":"kainuu","kalisch":"kalisz",
  "kamloops bc":"kamloops","kanaky":"new caledonia",
  "kanchow":"ganzhou","kaneohe hawaii":"kaneohe",
  "kangjin":"gangjin","kantipur":"kathmandu",
  "kantze":"garze","kapanga":"coromandel",
  "kapchagay":"qonaev","kapinga":"kapingamarangi",
  "kapolei hawaii":"kapolei","kapyong":"gapyeong",
  "karagandy":"karaganda","karasjohka":"karasjok",
  "karen":"kayin","karenko":"hualien",
  "karlsbad":"carlsbad","karlstadt":"karlovac",
  "kasai central":"central kasai","kasai oriental":"east kasai",
  "kasan":"kazan","kaschau":"kosice",
  "kashi":"kashgar","kashing":"jiaxing",
  "kaskazini pemba":"north pemba","kaskazini unguja":"north unguja",
  "kataka":"cuttack","katerine":"katerini",
  "kaulung":"kowloon","kauno":"kaunas",
  "kavalla":"kavala","kazbegi":"stepantsminda",
  "kck":"kansas","kcmo":"kansas",
  "kefallonia":"kefalonia","keflavik":"reykjanesbaer",
  "keijo":"seoul","kelowna bc":"kelowna",
  "kemper":"quimper","kenai alaska":"kenai",
  "kendujhar":"keonjhar","kernow":"cornwall",
  "ketchikan alaska":"ketchikan","keystone":"pennsylvania",
  "kezdivasarhely":"targu secuiesc","khorog":"khorugh",
  "khotan":"hotan","khunayfirah":"khenifra",
  "khuzistan":"khuzestan","khwopa":"bhaktapur",
  "kiamusi":"jiamusi","kiayi":"chiayi",
  "kibungo":"ngoma","kibuye":"karongi",
  "kidimagha":"guidimaka","kihei hawaii":"kihei",
  "kimchon":"gimcheon","kimhae":"gimhae",
  "kimje":"gimje","kimpo":"gimpo",
  "kingmen":"jingmen","kingston jamaica":"kingston",
  "kingston ontario":"kingston","kingstown saint vincent":"kingstown",
  "kirghizia":"kyrgyzstan","kirgizia":"kyrgyzstan",
  "kirun":"keelung","kisi":"jixi",
  "kismaayo":"kismayo","kitchener ontario":"kitchener",
  "kitega":"gitega","kitob":"kitab",
  "kityang":"jieyang","kiustendil":"kyustendil",
  "kk":"kota kinabalu","klaipedos":"klaipeda",
  "klajpeda":"klaipeda","klaksvig":"klaksvik",
  "klina":"kline","ko tao":"tao",
  "kobrin":"kobryn",
  "koch bihar":"cooch behar","kochang":"gochang",
  "kodiak alaska":"kodiak","koepang":"kupang",
  "koesan":"goesan","koh jum":"jum",
  "koh kut":"kut","koh mak":"mak",
  "koh muk":"muk","koh rok":"rok",
  "koh tao":"tao","koh yao":"yao",
  "kohgiluyeh va boyer ahmad":"kohgiluyeh and boyer ahmad","kohung":"goheung",
  "koje":"geoje","kokson":"gokseong",
  "koma tou yialou":"kumyali","kombo saint mary":"west coast",
  "komotene":"komotini","komsomolsk na amure":"komsomolsk on amur",
  "kona hawaii":"kailua kona","konakri":"conakry",
  "konayev":"qonaev","kongju":"gongju",
  "konigsberg in der neumark":"chojna","konni":"birni north konni",
  "kontum":"kon tum","kopetdag":"kopet dag",
  "kororareka":"russell","korsholm":"mustasaari",
  "koryong":"goryeong","kosong":"goseong",
  "kosovska kamenica":"kamenica","kotte":"sri jayawardenepura kotte",
  "kourou french guiana":"kourou","kovai":"coimbatore",
  "koyang":"goyang","kralen dike bonaire":"kralen dike",
  "krasnoarmeysk":"pokrovsk","kristinestad":"kristiinankaupunki",
  "kronobergs":"kronoberg","krotoschin":"krotoszyn",
  "kuangan":"guangan","kuangsi":"guangxi",
  "kulyab":"kulob","kumase":"kumasi",
  "kumi":"gumi","kumsan":"geumsan",
  "kunpo":"gunpo","kunsan":"gunsan",
  "kunwi":"gunwi","kurdufan":"kordofan",
  "kurdzhali":"kardzhali","kure":"gurye",
  "kurkul":"gorgol","kurland":"kurzeme",
  "kushka":"serhetabat","kusini pemba":"south pemba",
  "kusini unguja":"south unguja","kutaissi":"kutaisi",
  "kuyuan":"guyuan","kwachon":"gwacheon",
  "kwazulu":"kwazulu natal","kymmenedalen":"kymenlaakso",
  "kyrkslatt":"kirkkonummi","kythrea":"degirmenlik",
  "la haya":"the hague","la la land":"los angeles",
  "la libertad ecuador":"la libertad","la paz baja california south":"la paz",
  "la paz bolivia":"la paz","la plata buenos aires":"la plata",
  "la reunion":"reunion","la riviere anglaise":"english river",
  "la serena chile":"la serena","la vega dominican":"la vega",
  "labrador canada":"labrador","lahaina hawaii":"lahaina",
  "lahj":"lahij","laichau":"lai chau",
  "lake rudolf":"lake turkana","lamdong":"lam dong",
  "lampoon":"lamphun","lancs":"lancashire",
  "langley bc":"langley","langson":"lang son",
  "lannuon":"lannion","laocai":"lao cai",
  "lapithos":"lapta","lappland":"lapland",
  "las palmas de gran canaria":"las palmas","last frontier":"alaska",
  "latharna":"larne","laval quebec":"laval",
  "lefkoniko":"gecitkale","lelydorp suriname":"lelydorp",
  "lemberg":"lviv","lemoges":"limoges",
  "leningori":"akhalgori","lenkoran":"lankaran",
  "leon guanajuato":"leon","leon nicaragua":"leon",
  "leslau":"wloclawek","lethbridge alberta":"lethbridge",
  "lettgallen":"latgale","levis quebec":"levis",
  "lhoka":"shannan","liatroim":"leitrim",
  "liberia costa rica":"liberia","liberta antigua":"liberta",
  "liger atlantel":"loire atlantique","ligor":"nakhon si thammarat",
  "lihue hawaii":"lihue","lima peru":"lima",
  "limon costa rica":"limon","lincs":"lincolnshire",
  "linden guyana":"linden","linn lithe":"linlithgow",
  "linzhi":"nyingchi","liptoszentmiklos":"liptovsky mikulas",
  "lis na gcearrbhach":"lisburn","liuan":"luan",
  "livland":"vidzeme","llanbedr bridge steffan":"lampeter",
  "lleon":"leon","llerpwl":"liverpool",
  "llundain":"london","loanda":"luanda",
  "lodainn an ear":"east lothian","lodainn an iar":"west lothian",
  "lodainn mheadhanach":"midlothian","logone occidental":"west logone",
  "logone oriental":"east logone","loja ecuador":"loja",
  "london ontario":"london","londrina pr":"londrina",
  "lone star":"texas","longan":"long an",
  "longueuil quebec":"longueuil","lord howe insel":"lord howe",
  "loshan":"leshan","loubomo":"dolisie",
  "louis trichardt":"makhado","lovetch":"lovech",
  "lower rhine":"bas rhin","loyang":"luoyang",
  "luaniua":"ontong java","luchow":"luzhou",
  "luderitzbucht":"luderitz","lugos":"lugoj",
  "lunda north":"north lunda","lunda south":"south lunda",
  "lundenburg":"breclav","luristan":"lorestan",
  "lussino":"mali losinj","luwero":"luweero",
  "luzk":"lutsk","lydenburg":"mashishing",
  "lysi":"akincilar","maarianhamina":"mariehamn",
  "macapa ap":"macapa","maccarthy":"central river",
  "maceio al":"maceio","machala ecuador":"machala",
  "madanin":"medenine","madinat nasr":"nasr",
  "madtown":"madison","madura wa":"madura",
  "maesot":"mae sot","magnolia":"mississippi",
  "mahendranagar":"bhimdatta","mahesana":"mehsana",
  "mahmud i raqi":"mahmud east raqi","mahrisch ostrau":"ostrava",
  "maigh eo":"mayo","maigh nuad":"maynooth",
  "malange":"malanje","malaya":"malaysia",
  "managua nicaragua":"managua","manaus am":"manaus",
  "manceinion":"manchester","mandeville jamaica":"mandeville",
  "mangalore":"mangaluru","mangareva gambier":"mangareva",
  "manhattan ny":"manhattan","manizales colombia":"manizales",
  "mannouba":"manouba","manta ecuador":"manta",
  "maracaibo venezuela":"maracaibo","maracay venezuela":"maracay",
  "maramba":"livingstone","margilon":"margilan",
  "marigot saint martin":"marigot","marijampoles":"marijampole",
  "maritime alps":"alpes maritimes","markham ontario":"markham",
  "marrakush":"marrakech","marsa al alam":"marsa alam",
  "marselha":"marseilles","martakert":"aghdara",
  "masai mara":"maasai mara","masaya nicaragua":"masaya",
  "masqat":"muscat","masr al jadidah":"heliopolis",
  "masuku":"franceville","matagalpa nicaragua":"matagalpa",
  "matanzas cuba":"matanzas","matida":"machida",
  "matsu":"lienchiang","maturin venezuela":"maturin",
  "mauao":"mount maunganui","maungakiekie":"one tree hill",
  "maungarei":"mount wellington","maungauika":"north head",
  "maungawhau":"mount eden","mayaguez puerto rico":"mayaguez",
  "mayavaram":"mayiladuthurai","maydan shahr":"maidan shahr",
  "maymana":"maimana","mayo kebbi east":"east mayo kebbi",
  "mayo kebbi west":"west mayo kebbi","mazaca":"kayseri",
  "mazar i sharif":"mazar east sharif","mazari sharif":"mazar east sharif",
  "mazatlan sinaloa":"mazatlan","mbujimayi":"mbuji mayi",
  "medellin colombia":"medellin","medgyes":"medias",
  "mejicanos el salvador":"mejicanos","mekele":"mekelle",
  "mellersta finland":"central finland","mellersta osterbotten":"central ostrobothnia",
  "menado":"manado","mendoza argentina":"mendoza",
  "merida venezuela":"merida","merida yucatan":"merida",
  "merionethshire":"gwynedd","merthyr tudful":"merthyr tydfil",
  "meshed":"mashhad","metn":"matn",
  "mexicali baja california":"mexicali","mexico df":"mexico",
  "mia milia":"haspolat","miauli":"miaoli",
  "midnapore":"medinipur","milaan":"milan",
  "milagro ecuador":"milagro","mile high":"denver",
  "mililani hawaii":"mililani","miskolcz":"miskolc",
  "mississauga ontario":"mississauga","mitilini":"mytilene",
  "mittelfranken":"middle franconia","mixco guatemala":"mixco",
  "mjini magharibi":"urban west","mocambique":"mozambique",
  "moen":"weno","mogador":"essaouira",
  "mohammareh":"khorramshahr","mohrungen":"morag",
  "molotov":"perm","monaco di baviera":"munich",
  "moncton new brunswick":"moncton","mongcai":"mong cai",
  "monghyr":"munger","monteria colombia":"monteria",
  "monterrey nuevo leon":"monterrey","montevideo uruguay":"montevideo",
  "montgomeryshire":"powys","montpelhier":"montpellier",
  "montreal quebec":"montreal","montroulez":"morlaix",
  "mor bihan":"morbihan","morelia michoacan":"morelia",
  "morgannwg":"glamorgan","morraibh":"moray",
  "mosi oa tunya":"victoria falls","mosselbaai":"mossel bay",
  "motor":"detroit","motor city detroit":"detroit",
  "mount rushmore":"south dakota","mountain":"west virginia",
  "moyen chari":"middle chari","moyen ogooue":"middle ogooue",
  "muborak":"mubarak","muineachan":"monaghan",
  "mundrabilla wa":"mundrabilla","munkacs":"mukachevo",
  "muqdisho":"mogadishu","murghab":"murgab",
  "murwara":"katni","music":"nashville",
  "mustaghanim":"mostaganem","muttra":"mathura",
  "muttrah":"mutrah","muzrabot":"muzrabad",
  "mvita":"mombasa","myadel":"myadzyel",
  "mylasa":"milas","myra":"demre",
  "mytho":"my tho","mzab":"m zab",
  "nafplion":"nafplio","nagyenyed":"aiud",
  "nagykaroly":"carei","nagykikinda":"kikinda",
  "nagyszeben":"sibiu","nagyszollos":"vynohradiv",
  "namdinh":"south dinh","nanaimo bc":"nanaimo",
  "naniwa":"osaka","nanzig":"nancy",
  "naoned":"nantes","napoles":"naples",
  "naqu":"nagqu","narbona":"narbonne",
  "narshingdi":"narsingdi","nasik":"nashik",
  "nassau bahamas":"nassau","natal rn":"natal",
  "natural":"arkansas","naucalpan mexico":"naucalpan",
  "navigator":"samoa","nawakshut":"nouakchott",
  "naypyitaw":"naypyidaw","ndakaaru":"dakar",
  "ndende":"nendo","negapatam":"nagapattinam",
  "neidenburg":"nidzica","neiva colombia":"neiva",
  "nepalganj":"nepalgunj","neu sandez":"nowy sacz",
  "neue hebriden":"vanuatu","neuquen argentina":"neuquen",
  "neustadt an der mettau":"nove mesto nad metuji","neustadt in westpreussen":"wejherowo",
  "neustettin":"szczecinek","neutitschein":"novy jicin",
  "new amsterdam guyana":"new amsterdam","new hebrides":"vanuatu",
  "neza":"nezahualcoyotl","ngeaur":"angaur",
  "nghean":"nghe an","nicaea":"iznik",
  "niederbayern":"lower bavaria","nikolsburg":"mikulov",
  "nilgiri":"nilgiris","nisch":"nis",
  "nishon":"nishan","nissa":"nice",
  "niteroi rj":"niteroi","nordterritorium":"northern territory",
  "norrbottens":"norrbotten","north bahr el ghazal":"northern bahr el ghazal",
  "north djamena":"ndjamena","north karelen":"north karelia",
  "north osterbotten":"north ostrobothnia","north rhodesia":"zambia",
  "north riding":"north yorkshire","north savolax":"north savonia",
  "north star":"minnesota","northern rhodesia":"zambia",
  "nosy boraha":"saint marie","notts":"nottinghamshire",
  "nouvelles hebrides":"vanuatu","nova freixo":"cuamba",
  "novo redondo":"sumbe","novogrudok":"navahrudak",
  "novonikolayevsk":"novosibirsk","nukha":"shaki",
  "nurek":"norak","nutmeg":"connecticut",
  "nuuk greenland":"nuuk","nuwayba":"nuweiba",
  "nwadibu":"nouadhibou","nyasaland":"malawi",
  "nyitra":"nitra","nystad":"uusikaupunki",
  "oakville ontario":"oakville","oaxaca mexico":"oaxaca",
  "obair bhrothaig":"arbroath","obar dheathain":"aberdeen",
  "oberbayern":"upper bavaria","oberfranken":"upper franconia",
  "oberpfalz":"upper palatinate","ocean":"rhode",
  "ochow":"ezhou","ogbomosho":"ogbomoso",
  "oguaa":"cape coast","ohlau":"olawa",
  "oistins barbados":"oistins","okchon":"okcheon",
  "old dominion":"virginia","old line":"maryland",
  "oltinsoy":"altinsay","onizah":"unaizah",
  "oos londen":"east london","ootacamund":"udhagamandalam",
  "ooty":"udhagamandalam","orange free":"free",
  "oranjestad aruba":"oranjestad","oranjestad saint eustatius":"oranjestad",
  "orauki":"colac bay","oromiya":"oromia",
  "orugallu":"warangal","oruro bolivia":"oruro",
  "osasco sp":"osasco","oshawa ontario":"oshawa",
  "oshogbo":"osogbo","osipovichi":"asipovichy",
  "osmanabad":"dharashiv","osorno chile":"osorno",
  "osterbotten":"ostrobothnia","ostero":"eysturoy",
  "osterode":"ostroda","ostrolenka":"ostroleka",
  "ostrowo":"ostrow wielkopolski","otaotahi":"christchurch",
  "otjomuise":"windhoek","ottawa ontario":"ottawa",
  "ouaga":"ouagadougou","owairaka":"mount albert",
  "pachuca hidalgo":"pachuca","paislig":"paisley",
  "palghat":"palakkad","palmas to":"palmas",
  "palmer alaska":"palmer","palmetto":"south carolina",
  "pamanzi":"pamandzi","pancsova":"pancevo",
  "panevezio":"panevezys","paoki":"baoji",
  "paotou":"baotou","papaoioea":"palmerston north",
  "papeete tahiti":"papeete","paramaribo suriname":"paramaribo",
  "pardubitz":"pardubice","pargas":"parainen",
  "parigi":"paris","parijs":"paris",
  "passarowitz":"pozarevac","pasto colombia":"pasto",
  "patrai":"patra","pd":"pt dickson",
  "peace garden":"north dakota","peach":"georgia",
  "peairt":"perth","peihai":"beihai",
  "pelew":"palau","pelican":"louisiana",
  "pen y bont ar ogwr":"bridgend","penfro":"pembroke",
  "pengpu":"bengbu","penhsi":"benxi",
  "penn ar bed":"finistere","pereira colombia":"pereira",
  "pergamon":"bergama","persia":"iran",
  "petapa guatemala":"petapa","petit popo":"aneho",
  "petrograd":"saint petersburg","petropavlovsk kamchatskiy":"petropavlovsk kamchatsky",
  "petropavlovsk na kamchatke":"petropavlovsk kamchatsky","petrozseny":"petrosani",
  "philippopolis":"plovdiv","philipsburg saint maarten":"philipsburg",
  "phocaea":"foca","phutho":"phu tho",
  "phuyen":"phu yen","pikirakatahi":"mount earnslaw",
  "pillau":"baltiysk","pindi":"rawalpindi",
  "pine tree":"maine","piopiotahi":"milford sound",
  "pitakwa":"pt harcourt","piura peru":"piura",
  "pj":"petaling jaya","pleskau":"pskov",
  "plevna":"pleven","plymouth montserrat":"plymouth",
  "pochon":"pocheon","pochow":"bozhou",
  "podiebrad":"podebrady","poeun":"boeun",
  "ponce puerto rico":"ponce","ponghwa":"bonghwa",
  "poniewiez":"panevezys","popayan colombia":"popayan",
  "portmore jamaica":"ptmore","porto alegre rs":"porto alegre",
  "porto velho ro":"porto velho","portoviejo ecuador":"ptoviejo",
  "portsmouth dominica":"ptsmouth","poryong":"boryeong",
  "posadas misiones":"posadas","posong":"boseong",
  "potgietersrus":"mokopane","potosi bolivia":"potosi",
  "prerau":"prerov","preussisch eylau":"bagrationovsk",
  "preussisch holland":"paslek","preussisch stargard":"starogard gdanski",
  "proddatur":"proddaturu","prossnitz":"prostejov",
  "prusa":"bursa","pt amelia":"pemba",
  "pt an dunain":"portadown","pt des galets":"le pt",
  "pt florence":"kisumu","pt herald":"nsanje",
  "pt ingles":"cidade do pt ingles","pt mac":"pt macquarie",
  "pt stanley":"stanley","puan":"buan",
  "pucallpa peru":"pucallpa","puchon":"bucheon",
  "pudukottai":"pudukkottai","puebla puebla":"puebla",
  "puerh":"puer","puerto argentino":"stanley",
  "puerto ayora":"pt ayora","puerto baquerizo moreno":"pt baquerizo moreno",
  "puerto cortes":"pt cortes","puerto montt":"pt montt",
  "puerto plata":"pt plata","puketapapa":"mount roskill",
  "pul i alam":"pul east alam","pul i khumri":"pul east khumri",
  "punaauia tahiti":"punaauia","punta gorda belize":"punta gorda",
  "puntarenas costa rica":"puntarenas","putien":"putian",
  "puyo":"buyeo","qabala":"gabala",
  "qala i naw":"qala east naw","qasantinah":"constantine",
  "qazax":"gazakh","qiziriq":"kizirik",
  "queen city cincinnati":"cincinnati","queens ny":"queens",
  "queretaro mexico":"queretaro","quetzaltenango guatemala":"quetzaltenango",
  "quevedo ecuador":"quevedo","quillacollo bolivia":"quillacollo",
  "quinhon":"quy nhon","quito ecuador":"quito",
  "qulaybiyah":"kelibia","qunduz":"kunduz",
  "quqon":"kokand","quryat":"qurayyat",
  "quynhon":"quy nhon","rachgia":"rach gia",
  "radaa":"rada","radnorshire":"powys",
  "ragnit":"neman","rahui pokeka":"huntly",
  "ramnad":"ramanathapuram","rancagua chile":"rancagua",
  "rarotonga cook":"rarotonga","ratisbonne":"regensburg",
  "raumo":"rauma","rauschen":"svetlogorsk",
  "razavi khorasan":"khorasan razavi","recife pe":"recife",
  "regar":"tursunzoda","reggio nell emilia":"reggio emilia",
  "regina saskatchewan":"regina","repentigny quebec":"repentigny",
  "republica oriental south uruguay":"uruguay","republique centrafricaine":"central african",
  "republique democratique du congo":"democratic republic of the congo","resicabanya":"resita",
  "resistencia chaco":"resistencia","reynosa tamaulipas":"reynosa",
  "rhydychen":"oxford","richmond bc":"richmond",
  "rikitea gambier":"rikitea","rimaszombat":"rimavska sobota",
  "rimouski quebec":"rimouski","rio branco ac":"rio branco",
  "rio de janeiro rj":"rio de janeiro","riobamba ecuador":"riobamba",
  "rizokarpaso":"dipkarpaz","roazhon":"rennes",
  "rodosto":"tekirdag","rogachev":"rahachow",
  "rom":"rome","romsa":"tromso",
  "ros comain":"roscommon","ros mic thriuin":"new ross",
  "rosario saint fe":"rosario","rose":"portland",
  "roseau dominica":"roseau","rosenau":"roznava",
  "rosetta":"rashid","runavig":"runavik",
  "ruwenzori":"rwenzori","rybnitsa":"ribnita",
  "saanich bc":"saanich","saargemund":"sarreguemines",
  "saaz":"zatec","sabran":"shabran",
  "sacaba bolivia":"sacaba","sachon":"sacheon",
  "safaja":"safaga","sagan":"zagan",
  "saguenay quebec":"saguenay","sahara occidental":"western sahara",
  "saint":"espiritu saint","saint ana el salvador":"saint ana",
  "saint brieg":"saint brieuc","saint clara cuba":"saint clara",
  "saint cruz bolivia":"saint cruz","saint domingo dominican":"saint domingo",
  "saint domingo ecuador":"saint domingo","saint elena ecuador":"saint elena",
  "saint estieu":"saint etienne","saint fe argentina":"saint fe",
  "saint fernando trinidad":"saint fernando","saint georges grenada":"saint georges",
  "saint ignacio belize":"saint ignacio","saint john new brunswick":"saint john",
  "saint johns antigua":"saint johns","saint johns newfoundland":"saint johns",
  "saint jose costa rica":"saint jose","saint juan puerto rico":"saint juan",
  "saint katrin":"saint katherine","saint luis ma":"saint luis",
  "saint marc haiti":"saint marc","saint marta colombia":"saint marta",
  "saint maura":"lefkada","saint miguel acores":"saint miguel",
  "saint miguel el salvador":"saint miguel","saint miguelito panama":"saint miguelito",
  "saint nazer":"saint nazaire","saint paulo sp":"saint paulo",
  "saint sede":"vatican","saint tome east principe":"saint tome and principe",
  "saint tome et principe":"saint tome and principe","saint vrach":"sandanski",
  "sakkwato":"sokoto","salop":"shropshire",
  "salta argentina":"salta","saltillo coahuila":"saltillo",
  "salvador ba":"salvador","samaxi":"shamakhi",
  "samchok":"samcheok","samkir":"shamkir",
  "sansanne":"sansanne mango","santafe de bogota":"saintfe de bogota",
  "santiago de chile":"santiago","santiago panama":"santiago",
  "sar i pul":"sar east pul","sarband":"levakant",
  "sarhad":"khyber pakhtunkhwa","sarrebruck":"saarbrucken",
  "saskatoon saskatchewan":"saskatoon","satakunda":"satakunta",
  "scarborough tobago":"scarborough","schemnitz":"banska stiavnica",
  "schlettstadt":"selestat","schonberg":"sumperk",
  "schwaben":"swabia","scoresbysund":"ittoqqortoormiit",
  "sealtainn":"shetland","sebta":"ceuta",
  "segesvar":"sighisoara","seiyun":"sayun",
  "seki":"shaki","selmecbanya":"banska stiavnica",
  "semenawi keih bahri":"northern red sea","semendria":"smederevo",
  "semgallen":"zemgale","serakhs":"sarahs",
  "serrai":"serres","sesse":"ssese",
  "shafshawan":"chefchaouen","sharm ash shaykh":"sharm el sheikh",
  "shashemene":"shashamane","shawinigan quebec":"shawinigan",
  "sheki":"shaki","sherbrooke quebec":"sherbrooke",
  "sherobod":"sherabad","shibin al kawm":"shibin el kom",
  "shingal":"sinjar","shoka":"changhua",
  "shorchi":"shurchi","show me":"missouri",
  "shubra al khaymah":"shubra el kheima","shuf":"chouf",
  "siauliu":"siauliai","sibsagar":"sivasagar",
  "sidamo":"sidama","silver":"nevada",
  "simla":"shimla","simpa":"winneba",
  "sin":"las vegas","sina":"sinai",
  "sinbei":"new taipei","sincelejo colombia":"sincelejo",
  "sind":"sindh","singora":"songkhla",
  "sinjhu":"hsinchu","sinope":"sinop",
  "siorrachd air":"ayrshire","siorrachd chlach mhanainn":"clackmannanshire",
  "siorrachd dhun breatainn":"dunbartonshire","siorrachd lanraig":"lanarkshire",
  "siorrachd pheairt":"perthshire","siorrachd rinn friu":"renfrewshire",
  "siorrachd shruighlea":"stirlingshire","sir benfro":"pembrokeshire",
  "sir gaerfyrddin":"carmarthenshire","sir y fflint":"flintshire",
  "sirvan":"shirvan","sisaket":"sa ket",
  "sitka alaska":"sitka","slesvig":"schleswig",
  "smorgon":"smarhon","sochon":"seocheon",
  "sogwipo":"seogwipo","soldau":"dzialdowo",
  "somerset wes":"somerset west","sonderburg":"sonderborg",
  "songjin":"kimchaek","songju":"seongju",
  "songnam":"seongnam","sonla":"son la",
  "sooner":"oklahoma","sorau":"zary",
  "sorocaba sp":"sorocaba","sosan":"seosan",
  "soufriere saint lucia":"soufriere","south corsica":"corse du south",
  "south karelen":"south karelia","south lolwe":"lake victoria",
  "south osterbotten":"south ostrobothnia","south savolax":"south savonia",
  "south west africa":"namibia","southern rhodesia":"zimbabwe",
  "southwest ethiopia":"south west ethiopia peoples","soyapango el salvador":"soyapango",
  "space":"houston","spalato":"split",
  "speightstown barbados":"speightstown","stalino":"donetsk",
  "stalluponen":"nesterov","stanger":"kwadukuza",
  "stanislau":"ivano frankivsk","stanke dimitrov":"dupnitsa",
  "staten island ny":"staten","steel":"pittsburgh",
  "steinbach manitoba":"steinbach","stockholms":"stockholm",
  "stromo":"streymoy","suchow":"suzhou",
  "sucre bolivia":"sucre","suczawa":"suceava",
  "sudaustralien":"south australia","sudbury ontario":"sudbury",
  "sudest":"tagula","sudwestafrika":"namibia",
  "sugbu":"cebu","suhaj":"sohag",
  "suhar":"sohar","sukhum":"sukhumi",
  "sukkertoppen":"maniitsoq","sullana peru":"sullana",
  "sunchon":"suncheon","sunflower":"kansas",
  "sunshine":"florida","suq ahras":"souk ahras",
  "surrey bc":"surrey","susa":"shush",
  "susah":"sousse",
  "swatow":"shantou","swedru":"agona swedru",
  "sydney nova scotia":"sydney","szegedin":"szeged",
  "szekelykeresztur":"cristuru secuiesc","tachow":"dazhou",
  "tacna peru":"tacna","tafuna american samoa":"tafuna",
  "taichu":"taichung","taiden":"daejeon",
  "taikyu":"daegu","taiohae marquesas":"taiohae",
  "taito":"taitung","taizz":"taiz",
  "tajuura":"tadjoura","takant":"tagant",
  "takao":"kaohsiung","takarunga":"mount victoria",
  "takoradi":"sekondi takoradi","talca chile":"talca",
  "tali":"dali","talien":"dalian",
  "tamaki":"auckland","tamatea":"dusky sound",
  "tamky":"tam ky","tamyang":"damyang",
  "tanjah":"tangier","tar heel":"north carolina",
  "taranaki maunga":"mount taranaki","tarba":"tarbes",
  "tarija bolivia":"tarija","tarnopol":"ternopil",
  "tarnowitz":"tarnowskie gory","tartous":"tartus",
  "tatanagar":"jamshedpur","tatar pazardzhik":"pazardzhik",
  "tatawin":"tataouine","tatung":"datong",
  "taurages":"taurage","tayninh":"west ninh",
  "tchien":"zwedru","te arawa":"rotorua",
  "te kopuke":"mount saint john","te upoko o te ika":"wellington",
  "tedzhen":"tejen","tegucigalpa honduras":"tegucigalpa",
  "tehung":"dehong","telsiu":"telsiai",
  "temuco chile":"temuco","tepic nayarit":"tepic",
  "terceira acores":"terceira","terenga paraoa":"whangarei",
  "teresina pi":"teresina","termiz":"termez",
  "terra nova":"newfoundland","terrebonne quebec":"terrebonne",
  "territoire du north":"northern territory","territorio south north":"northern territory",
  "teschen":"cieszyn","thalang":"phuket",
  "the big easy":"new orleans","the bottom saba":"the bottom",
  "the burgh":"pittsburgh","the d":"detroit",
  "the lou":"saint louis","the nat":"nashville",
  "the valley anguilla":"the valley","theresienstadt":"terezin",
  "thessalonike":"thessaloniki","thi qar":"dhi qar",
  "thorshavn":"torshavn","thule greenland":"qaanaaq",
  "thysville":"mbanza ngungu","tiflis":"tbilisi",
  "tigrai":"tigray","tijuana baja california":"tijuana",
  "tilsit":"sovetsk","tiobraid arann":"tipperary",
  "tippera":"cumilla","tiris zammur":"tiris zemmour",
  "tititea":"mount aspi ring","tizi wuzu":"tizi ouzou",
  "tlalnepantla mexico":"tlalnepantla","tlaxcala mexico":"tlaxcala",
  "tlimsan":"tlemcen","tobar na mathar":"motherwell",
  "toen":"taoyuan","tolon":"toulon",
  "tolosa":"toulouse","toluca mexico":"toluca",
  "tomboctou":"timbuktu","tondern":"tonder",
  "torda":"turda","toronto ontario":"toronto",
  "tourane":"da nang","trau":"trogir",
  "travinh":"tra vinh","treasure":"montana",
  "trebitsch":"trebic","trencsen":"trencin",
  "treuburg":"olecko","trikkala":"trikala",
  "trikomo":"iskele","trujillo peru":"trujillo",
  "tsaritsyn":"volgograd","tselinograd":"astana",
  "tsunyi":"zunyi","tuaim":"tuam",
  "tubruq":"tobruk","tulua colombia":"tulua",
  "tumkur":"tumakuru","tundo":"tondo",
  "tuqurt":"touggourt","turfan":"turpan",
  "tuticorin":"thoothukudi","tuyhoa":"tuy hoa",
  "twin cities":"minneapolis","tyrnau":"trnava",
  "tzupo":"zibo","uawa":"tolaga bay",
  "uberlandia mg":"uberlandia","ubol":"ubon ratchathani",
  "ubon":"ubon ratchathani","ucar":"ujar",
  "uibh fhaili":"offaly","uisong":"uiseong",
  "ujvidek":"novi sad","ulchin":"uljin",
  "ullung":"ulleung","umsong":"eumseong",
  "ungarisch brod":"uhersky brod","ungarisch hradisch":"uherske hradiste",
  "ungvar":"uzhhorod","unrin":"yunlin",
  "unterfranken":"lower franconia","uongbi":"uong bi",
  "upper alps":"hautes alpes","upper corsica":"haute corse",
  "upper garonne":"haute garonne","upper loire":"haute loire",
  "upper pyrenees":"hautes pyrenees","upper rhine":"haut rhin",
  "upper seine":"hauts de seine","upper volta":"burkina faso",
  "urganch":"urgench","ushuaia tierra south fuego":"ushuaia",
  "usumbura":"bujumbura","utenos":"utena",
  "vagujhely":"nove mesto nad vahom","vaitele samoa":"vaitele",
  "vajdahunyad":"hunedoara","valdivia chile":"valdivia",
  "valencia venezuela":"valencia","valledupar colombia":"valledupar",
  "valparaiso chile":"valparaiso","vanatinai":"tagula",
  "vancouver bc":"vancouver","varmlands":"varmland",
  "vasterbottens":"vasterbotten","vasternorrlands":"vasternorrland",
  "vastmanlands":"vastmanland","vaticano":"vatican",
  "vatili":"vadili","vaughan ontario":"vaughan",
  "veracruz veracruz":"veracruz","versec":"vrsac",
  "vestmannahavn":"vestmanna","victoria bc":"victoria",
  "victoriaville quebec":"victoriaville","viettri":"viet tri",
  "vila junqueiro":"gurue","vilankulo":"vilanculos",
  "vileika":"vileyka","villa cisneros":"dakhla",
  "villa nueva guatemala":"villa nueva","villahermosa tabasco":"villahermosa",
  "villavicencio colombia":"villavicencio","ville de quebec":"quebec",
  "vilniaus":"vilnius","vitoria es":"vitoria",
  "vokolida":"bafra","volunteer":"tennessee",
  "voroshilovsk":"stavropol","vratza":"vratsa",
  "vungtau":"vung tau","wad medani":"wad madani",
  "waddai":"ouaddai","wagadugu":"ouagadougou",
  "wagga":"wagga wagga","wailuku hawaii":"wailuku",
  "waipahu hawaii":"waipahu","walvisbaai":"walvis bay",
  "warasdin":"varazdin","warmbaths":"bela bela",
  "warzazat":"ouarzazate","wasat darfur":"central darfur",
  "wasilla alaska":"wasilla","waterloo ontario":"waterloo",
  "weissenburg":"wissembourg","west bahr el ghazal":"western bahr el ghazal",
  "west end bahamas":"west end","west equatoria":"western equatoria",
  "west kavango":"kavango west","west riding":"west yorkshire",
  "western area urban":"freetown","westmorland":"cumbria",
  "whakatipu":"queenstown","whitby ontario":"whitby",
  "whitehorse yukon":"whitehorse","whydah":"ouidah",
  "wiawso":"sefwi wiawso","widdin":"vidin",
  "willemstad curacao":"willemstad","windsor ontario":"windsor",
  "windy":"chicago","winnipeg manitoba":"winnipeg",
  "wollin":"wolin","wolverine":"michigan",
  "wreschen":"wrzesnia","wuchow":"wuzhou",
  "wujdah":"oujda","wurtzbourg":"wurzburg",
  "wusih":"wuxi","xacmaz":"khachmaz",
  "xalapa veracruz":"xalapa","xanthe":"xanthi",
  "xela guatemala":"quetzaltenango","xigaze":"shigatse",
  "xirdalan":"khirdalan","xizi":"khizi",
  "y drenewydd":"newtown","y fflint":"flint",
  "y trallwng":"welshpool","yabroud":"yabrud",
  "yafo":"jaffa","yakkabog":"yakkabag",
  "yala":"lalitpur","yechon":"yecheon",
  "yela":"rossel","yellowhammer":"alabama",
  "yellowknife nwt":"yellowknife","yenan":"yanan",
  "yenbai":"yen bai","yenki":"yanji",
  "yentai":"yantai","yerwa":"maiduguri",
  "yezo":"hokkaido","yialousa":"yenierenkoy",
  "yili":"ili","yoju":"yeoju",
  "yongam":"yeongam","yongju":"yeongju",
  "yorks":"yorkshire",
  "yosu":"yeosu","yr wyddgrug":"mold",
  "yuhsi":"yuxi","zabern":"saverne",
  "zacatecas mexico":"zacatecas","zalinjay":"zalingei",
  "zapopan jalisco":"zapopan","zhdanov":"mariupol",
  "zilah":"zalau","zolyom":"zvolen",
  "zombor":"sombor","zoppot":"sopot",
  "zsolna":"zilina","zullichau":"sulechow",
  "zwittau":"svitavy",
  /* 第4輪（2026-12-20 使用者「再更多版本地名匯入」）：UTC+14→-12
     逐時區帶再補各語言外語名、二三級行政區、都會區/郊區、歷史名、
     羅馬字系統變體、島嶼村落、US/CA/AU/NZ 郡區與城市+州限定形。
     同名異地/泛用字不收；key 為既有 value 會成別名鏈者剔除
     （akmola/hodeidah/sverdlovsk 等）。 */
  "a ghaidhealtachd":"highlands","aasiaat greenland":"aasiaat",
  "aberdar":"aberdare","abergwaun":"fishguard",
  "abidzhan":"abidjan","abq":"albuquerque",
  "abudza":"abuja","abyssinia":"ethiopia",
  "acaill":"achill","ad dakhla":"dakhla",
  "ad dawhah":"doha","adelaida":"adelaide",
  "adelajda":"adelaide","adq":"kodiak",
  "afganistan":"afghanistan","agoitz":"aoiz",
  "aguas calientes":"aguascalientes","agurain":"salvatierra",
  "ah kim pech":"campeche","aiacciu":"ajaccio",
  "aibonito puerto rico":"aibonito","air capital":"wichita",
  "airioseg":"arisaig","aitutaki cook":"aitutaki",
  "ajara":"adjara","akadir":"agadir",
  "akesu":"aksu","akra":"accra",
  "al ahsa":"al hasa","al aqabah":"aqaba",
  "al bahrayn":"bahrain","al fuhayhil":"fahaheel",
  "al fujayrah":"fujairah","al ghardaqa":"hurghada",
  "al hammamat":"hammamet","al iskandariyya":"alexandria",
  "al ismailiyya":"ismailia","al jalil":"galilee",
  "al jiza":"giza","al jubayl":"jubail",
  "al khobar":"khobar","al kuwayt":"kuwait",
  "al madinah":"medina","al manamah":"manama",
  "al mansura":"mansoura","al mawsil":"mosul",
  "al muhammadiya":"mohammedia","al muharraq":"muharraq",
  "al riffa":"riffa","al wakra":"al wakrah",
  "albany ny":"albany","albemarle galapagos":"isabela",
  "alcaldia alvaro obregon":"alvaro obregon","alcaldia azcapotzalco":"azcapotzalco",
  "alcaldia benito juarez":"benito juarez","alcaldia coyoacan":"coyoacan",
  "alcaldia cuajimalpa":"cuajimalpa","alcaldia cuauhtemoc":"cuauhtemoc",
  "alcaldia gustavo a madero":"gustavo a madero","alcaldia iztacalco":"iztacalco",
  "alcaldia iztapalapa":"iztapalapa","alcaldia magdalena contreras":"magdalena contreras",
  "alcaldia milpa alta":"milpa alta","alcaldia tlahuac":"tlahuac",
  "alcaldia tlalpan":"tlalpan","alcaldia venustiano carranza":"venustiano carranza",
  "alcaldia xochimilco":"xochimilco","alcoi":"alcoy",
  "aleksandria":"alexandria","alep":"aleppo",
  "aletai":"altay","alexandreia":"alexandria",
  "alexandretta":"iskenderun","algerio":"algiers",
  "ali bayramli":"shirvan","alor star":"alor setar",
  "alost":"aalst","altsasu":"alsasua",
  "alzir":"algiers","amboina":"ambon",
  "amvourgo":"hamburg","an clochan":"clifden",
  "an cobh":"cobh","an lorgain":"lurgan",
  "an naqab":"negev","an nasirah":"nazareth",
  "an ruadh ghleann":"rutherglen","an sciobairin":"skibbereen",
  "an srath ban":"strabane","an t iur":"newry",
  "anadir":"anadyr","anadolu":"anatolia",
  "ananindeua pa":"ananindeua","anapolis go":"anapolis",
  "andizhan":"andijan","angra do heroismo azores":"angra do heroismo",
  "anguila":"anguilla","anna regina guyana":"anna regina",
  "ansong":"anseong","antep":"gaziantep",
  "antigonish nova scotia":"antigonish","anto":"andong",
  "antriol bonaire":"antriol","antuerpia":"antwerp",
  "antung":"dandong","aparecida de goiania go":"aparecida de goiania",
  "apw":"apia","ar rayyan":"al rayyan",
  "araguaina to":"araguaina","arapahoe colorado":"arapahoe",
  "arapiraca al":"arapiraca","araruama rj":"araruama",
  "arbela":"erbil","arberth":"narberth",
  "arcaibh":"orkney","arcaishon":"arcachon",
  "arcila":"asilah","ard ruigh":"airdrie",
  "ardebil":"ardabil","arjepluovve":"arjeplog",
  "armenie":"armenia","arraijan panama":"arraijan",
  "artemisa cuba":"artemisa","aruja sp":"aruja",
  "arutanga aitutaki":"arutanga","arzila":"asilah",
  "as salmiyah":"salmiya","as sawira":"essaouira",
  "asafi":"safi","ascheraden":"aizkraukle",
  "ash shariqah":"sharjah","asjabad":"ashgabat",
  "asqalan":"ashkelon","assomada cape verde":"assomada",
  "astarabad":"gorgan","at tafilah":"tafilah",
  "atena":"athens","ateny":"athens",
  "atharratze":"tardets sorholus","athens of the south":"nashville",
  "atheny":"athens","atjeh":"aceh",
  "atl":"atlanta","atlanta ga":"atlanta",
  "auburn al":"auburn","augusta ga":"augusta",
  "australia occidental":"western australia","australia occidentale":"western australia",
  "australia poludniowa":"south australia","australia zachodnia":"western australia",
  "australisches hauptstadtterritorium":"australian capital territory","ausuittuq":"grise fiord",
  "avatoru rangiroa":"avatoru","avinon":"avignon",
  "avlonya":"vlore","awbari":"ubari",
  "ayer itam":"air itam","ayudhya":"ayutthaya",
  "az zahran":"dhahran","azerbaidjan":"azerbaijan",
  "azerbaycan":"azerbaijan","azkaine":"ascain",
  "azogues ecuador":"azogues","azoren":"azores",
  "babelthuap":"babeldaob","bahia blanca buenos aires":"bahia blanca",
  "bahia de banderas nayarit":"bahia de banderas","bahirdar":"bahir dar",
  "baile meanaigh":"ballymena","baile monaidh":"ballymoney",
  "baile na h eaglaise":"falkirk","bailen":"general emilio aguinaldo",
  "bakan":"shimonoseki","baker united states":"baker",
  "bakhtaran":"kermanshah","bakolod":"bacolod",
  "bakou":"baku","baliuag":"baliwag",
  "baltimore md":"baltimore","bamaco":"bamako",
  "ban me thuot":"buon ma thuot","bandabou curacao":"bandabou",
  "bandjermasin":"banjarmasin","bangi":"bangui",
  "bangla desh":"bangladesh","bangor maine":"bangor",
  "bannock idaho":"bannock","banzart":"bizerte",
  "barber curacao":"barber","barraigh":"barra",
  "barrow":"utqiagvik","bashshar":"bechar",
  "bassora":"basra","bathsheba barbados":"bathsheba",
  "batnah":"batna","batoum":"batumi",
  "bauske":"bauska","bayeux pb":"bayeux",
  "bayrut":"beirut","bayt lahm":"bethlehem",
  "be er sheva":"beersheba","beannchor":"bangor",
  "beanntrai":"bantry","bearnaraigh":"berneray",
  "beaumont haiti":"beaumont","belet weyne":"beledweyne",
  "belford roxo rj":"belford roxo","beljak":"villach",
  "belleville ontario":"belleville","benatky":"venice",
  "bencoolen":"bengkulu","bender qassim":"bosaso",
  "benei berak":"bnei brak","benkoelen":"bengkulu",
  "benque viejo south carmen":"benque viejo","beqaa":"bekaa",
  "bernalillo new mexico":"bernalillo","bethesda md":"bethesda",
  "betim mg":"betim","bharat":"india",
  "bhatarsaigh":"vatersay","bhubaneshwar":"bhubaneswar",
  "biblian ecuador":"biblian","bidarrai":"bidarray",
  "bidarte":"bidart","big friendly":"oklahoma",
  "big o":"omaha","bijaya":"bejaia",
  "bilwi nicaragua":"bilwi","bincheng":"penang",
  "birobidschan":"birobidzhan","birobidzan":"birobidzhan",
  "bisau":"bissau","blaenafon":"blaenavon",
  "blagovechtchensk":"blagoveshchensk","blagoveschensk":"blagoveshchensk",
  "blagowieszczensk":"blagoveshchensk","bluefields nicaragua":"bluefields",
  "blumenau sc":"blumenau","bogazici":"bosphorus",
  "bogazkoy":"cernavoda","bokhara":"bukhara",
  "bolans antigua":"bolans","bolivar buenos aires":"bolivar",
  "bolonha":"bologna","bolonia":"bologna",
  "bonneville idaho":"bonneville","bora bora french polynesia":"bora bora",
  "bordo":"bordeaux","borgnas":"pornainen",
  "boukhara":"bukhara","bowling green ky":"bowling green",
  "brageirac":"bergerac","brazaville":"brazzaville",
  "breichinn":"brechin","brema":"bremen",
  "bremy":"bremen","bristol rhode":"bristol",
  "brotherly love":"philadelphia","brousse":"bursa",
  "bruaich":"brora","budapeszt":"budapest",
  "budejju":"bodo","buffalo ny":"buffalo",
  "bukareszt":"bucharest","bukhan":"north korea",
  "bukurest":"bucharest","bulakan":"bulacan",
  "bumardas":"boumerdes","bun dobhrain":"bundoran",
  "bungambrawatha":"albury","bunifaziu":"bonifacio",
  "burdeos":"bordeaux","burleigh north dakota":"burleigh",
  "burlington vt":"burlington","buton north":"north buton",
  "buton south":"south buton","butterworth":"gcuwa",
  "bwcle":"buckley","byzantium":"istanbul",
  "bze":"belize","bzn":"bozeman",
  "cabimas venezuela":"cabimas","cabo saint lucas baja california south":"cabo saint lucas",
  "caboloan":"pangasinan","cachemira":"kashmir",
  "cahcesuolu":"vadso","caja seca venezuela":"caja seca",
  "calasraid":"callander","calcasieu louisiana":"calcasieu",
  "caleta olivia saint cruz":"caleta olivia","calheta de saint miguel cape verde":"calheta de saint miguel",
  "calhetas azores":"calhetas","calivo":"kalibo",
  "cambridge bay nunavut":"cambridge bay","camilo ponce enriquez ecuador":"camilo ponce enriquez",
  "campbellton new brunswick":"campbellton","campina grande pb":"campina grande",
  "canoas rs":"canoas","cap haitien haiti":"cap haitien",
  "capao da canoa rs":"capao da canoa","cape dorset":"kinngait",
  "cape dorset nunavut":"kinngait","capelas azores":"capelas",
  "captain cook hawaii":"captain cook","caranavi bolivia":"caranavi",
  "carmen parana paraguay":"carmen south parana","carrann":"lochcarron",
  "caruaru pe":"caruaru","cas gwent":"chepstow",
  "cascavel pr":"cascavel","castle bruce dominica":"castle bruce",
  "castrogiovanni":"enna","cataguases mg":"cataguases",
  "catemu chile":"catemu","caucaia ce":"caucaia",
  "cavanbah":"byron bay","caye caulker belize":"caye caulker",
  "cbus":"columbus","ceilan":"sri lanka",
  "cerro de pasco peru":"cerro de pasco","cervioni":"cervione",
  "chabarowsk":"khabarovsk","chalantun":"zhalantun",
  "chamdo":"qamdo","changchi":"changji",
  "changchiachieh":"zhangjiajie","changchow":"changzhou",
  "changhwa":"changhua","changteh":"changde",
  "changyeh":"zhangye","chaochow":"chaozhou",
  "chaotung":"zhaotong","chapeco sc":"chapeco",
  "charata chaco":"charata","chardzhou":"turkmenabat",
  "charles galapagos":"floreana","charleston wv":"charleston",
  "charlestown saint kitts":"charlestown","charlotte nc":"charlotte",
  "chartoum":"khartoum","chartum":"khartoum",
  "chateauguay quebec":"chateauguay","chatgaon":"chattogram",
  "chatham galapagos":"saint cristobal","cheleken":"hazar",
  "cheliabinsk":"chelyabinsk","chenchow":"chenzhou",
  "chengteh":"chengde","cheribon":"cirebon",
  "chiang tung":"kengtung","chiangmai":"chiang mai",
  "chiangrai":"chiang rai","chiaotso":"jiaozuo",
  "chiayukuan":"jiayuguan","chicagou":"chicago",
  "chichicastenango":"saint tomas chichicastenango","chiengrai":"chiang rai",
  "chihfeng":"chifeng","chincha alta peru":"chincha alta",
  "chincheng":"jincheng","chinchow":"jinzhou",
  "chinghung":"jinghong","chingshui":"qingshui",
  "chinhuangtao":"qinhuangdao","chinkiang":"zhenjiang",
  "chinnampo":"nampo","chisimaio":"kismayo",
  "chiuchuan":"jiuquan","cholburi":"chon buri",
  "cholollan":"saint pedro cholula","cholula puebla":"saint pedro cholula",
  "chomolungma":"mount everest","chongno":"jongno",
  "chongyang":"cheongyang","chos malal neuquen":"chos malal",
  "chosica peru":"chosica","choson":"korea",
  "christianshab":"qasigiannguit","chuhai":"zhuhai",
  "chuk shon":"tucson","chumporn":"chumphon",
  "chungcheng":"zhongzheng","chungho":"zhonghe",
  "chungmu":"tongyeong","chungshan":"zhongshan",
  "chungtien":"shangri la","chyuhoi":"zhuhai",
  "cil y coed":"caldicot","cille mhearnaig":"kilmarnock",
  "cincinnati oh":"cincinnati","cincy":"cincinnati",
  "cipolletti rio negro":"cipolletti","cipru":"cyprus",
  "cisjordanie":"west bank","ciudad de los angeles":"los angeles",
  "ciudad guayana venezuela":"ciudad guayana","ciudad juarez chihuahua":"ciudad juarez",
  "ciudad obregon sonora":"ciudad obregon","ciudad quesada costa rica":"ciudad quesada",
  "ciudad south carmen campeche":"ciudad south carmen","ciudad south east paraguay":"ciudad south east",
  "clackamas oregon":"clackamas","cleveland oh":"cleveland",
  "clipperton france":"clipperton","clochar":"clogher",
  "clorinda formosa":"clorinda","coatzacoalcos veracruz":"coatzacoalcos",
  "coban guatemala":"coban","cochise arizona":"cochise",
  "coconino arizona":"coconino","coira":"chur",
  "colina chile":"colina","colonia sacramento uruguay":"colonia south sacramento",
  "columbus oh":"columbus","comar nan allt":"cumbernauld",
  "comayaguela":"tegucigalpa","conacri":"conakry",
  "concepcion tucuman":"concepcion","concord nh":"concord",
  "concordia entre rios":"concordia","condao":"con dao",
  "conhac":"cognac","constantinople":"istanbul",
  "copan ruinas honduras":"copan ruinas","coppermine":"kugluktuk",
  "corner brook newfoundland":"corner brook","cornwall pei":"cornwall",
  "corpus christi texas":"corpus christi","corriverton guyana":"corriverton",
  "cortland ny":"cortland","cotlliure":"collioure",
  "couva trinidad":"couva","coventry rhode":"coventry",
  "cowlitz washington":"cowlitz","coxen hole roatan":"coxen hole",
  "coyatoc":"tuxtla gutierrez","coyohuacan":"coyoacan",
  "craighead arkansas":"craighead","cranston rhode":"cranston",
  "criciuma sc":"criciuma","croesoswallt":"oswestry",
  "croimghlinn":"crumlin","cromghlinn":"hillsborough",
  "crp":"corpus christi","cuauhnahuac":"cuernavaca",
  "cuideiru":"cudillero","culiat":"angeles",
  "cumberland rhode":"cumberland","curazao":"curacao",
  "curitibanos sc":"curitibanos","curityba":"curitiba",
  "cutral co neuquen":"cutral co","czyta":"chita",
  "da burgh":"pittsburgh","dabaw":"davao",
  "dadiangas":"general saint","daehan minguk":"south korea",
  "dagelet":"ulleung","danawan":"dumaguete",
  "de cymru newydd":"new south wales","deatnu":"tana",
  "debe trinidad":"debe","deilginis":"dalkey",
  "deishu":"haines","delaustralia":"south australia",
  "derby city louisville":"louisville","des moines iowa":"des moines",
  "deschutes oregon":"deschutes","dese":"dessie",
  "detroit mi":"detroit","dgheyaytnu":"anchorage",
  "dhufar":"dhofar","diadema sp":"diadema",
  "diamond head hawaii":"diamond head","dieppe new brunswick":"dieppe",
  "digione":"dijon","dijao":"dijon",
  "dire daoua":"dire dawa","distrito federal":"mexico",
  "diura":"jura","djawa":"java",
  "djiddah":"jeddah","djogjakarta":"yogyakarta",
  "dornach":"dornoch","douchanbe":"dushanbe",
  "dourados ms":"dourados","douvilino":"dublin",
  "dover barbados":"dover","dover delaware":"dover",
  "drazdany":"dresden","dresdi":"dresden",
  "dsm":"des moines","dublim":"dublin",
  "dudelingen":"dudelange","duirninis":"durness",
  "dupage illinois":"dupage","duque de caxias rj":"duque de caxias",
  "dusseldorfe":"dusseldorf","dzantik i heeni":"juneau",
  "dzhizak":"jizzakh","dzuba":"juba",
  "east providence rhode":"east providence","east sea":"sea of japan",
  "ecbatana":"hamadan","edimvourgo":"edinburgh",
  "edison nj":"edison","edmundston new brunswick":"edmundston",
  "edynburg":"edinburgh","edzo":"behchoko",
  "eerduosi":"ordos","egedesminde":"aasiaat",
  "ekaterimburgo":"yekaterinburg","el agustino peru":"el agustino",
  "el alto bolivia":"el alto","el paso de robles":"paso robles",
  "el paso south north":"el paso","el pueblo de nuestra senora de los angeles":"los angeles",
  "eldorado misiones":"eldorado","elizabeth nj":"elizabeth",
  "elp":"el paso","elsinki":"helsinki",
  "enez eusa":"ouessant","english bay":"nanwalek",
  "engoleime":"angouleme","eochaill":"youghal",
  "eooa":"eua","erromanga":"erromango",
  "eryri":"snowdonia","esmirna":"izmir",
  "espargos cape verde":"espargos","estados unidos mexicanos":"mexico",
  "esutoru":"uglegorsk","eszaki terulet":"northern territory",
  "eszek":"osijek","etchmiadzin":"vagharshapat",
  "etorofu":"iturup","eusebio ayala paraguay":"eusebio ayala",
  "eusebio ce":"eusebio","evansville in":"evansville",
  "ezpeleta":"espelette","falklandinseln":"falkland",
  "falluja":"fallujah","fargo north dakota":"fargo",
  "fca":"kalispell","fear manach":"fermanagh",
  "feira de santana ba":"feira de santana","felger":"fougeres",
  "ferghana":"fergana","fernando de noronha brazil":"fernando de noronha",
  "fernando noronha":"fernando de noronha","filibe":"plovdiv",
  "fiobh":"fife","fisterra":"finisterre",
  "flathead montana":"flathead","floransa":"florence",
  "floreana galapagos":"floreana","florencia":"florence",
  "florentia":"florence","flores peten":"flores",
  "fogaras":"fagaras","fokvaros":"cape",
  "fort de france martinique":"fort de france","fort dearborn":"chicago",
  "fort des moines":"des moines","fort franklin":"deline",
  "fort garry":"winnipeg","fort lee nj":"fort lee",
  "fort mcmurray alberta":"fort mcmurray","fort norman":"tulita",
  "fort rae":"behchoko","fort rouge":"winnipeg",
  "fort wayne in":"fort wayne","fox bay falkland":"fox bay",
  "frederick md":"frederick","fryburg":"freiburg",
  "fuenterrabia":"hondarribia","funai":"oita",
  "gainesville fl":"gainesville","galilea":"galilee",
  "gallatin montana":"gallatin","gandja":"ganja",
  "ganga":"ganges","gaoth dobhair":"gweedore",
  "gariwerd":"grampians","gateway to the west":"saint louis",
  "gdl":"guadalajara","gebweiler":"guebwiller",
  "geermu":"golmud","geg":"spokane",
  "gelibolu":"gallipoli","gensan":"general saint",
  "genzan":"wonsan","gerasa":"jerash",
  "getynga":"gottingen","ghazna":"ghazni",
  "ghazzah":"gaza","ghisunaccia":"ghisonaccia",
  "ghom":"qom","ghulja":"yining",
  "gibuti":"djibouti","gingerland saint kitts":"gingerland",
  "giohar":"jowhar","girgenti":"agrigento",
  "girit":"crete","giron":"kiruna",
  "glace bay nova scotia":"glace bay","gleann comhann":"glencoe",
  "gleann rathais":"glenrothes","godhavn":"qeqertarsuaq",
  "godthab":"nuuk","goillspidh":"golspie",
  "gombroon":"bandar abbas","goomburrup":"bunbury",
  "goose green falkland":"goose green","gorzhdy":"gargzdai",
  "gotham":"new york","goyaz":"goias",
  "gradec":"graz","grand falls windsor newfoundland":"grand falls windsor",
  "grand rapids mi":"grand rapids","greensboro nc":"greensboro",
  "greenville nc":"greenville","grenobla":"grenoble",
  "grenville grenada":"grenville","grianaig":"greenock",
  "groenland":"greenland","gronlandia":"greenland",
  "gros islet saint lucia":"gros islet","grytviken south georgia":"grytviken",
  "gua":"guatemala","guananico dominican":"guananico",
  "guaranda ecuador":"guaranda","gumarkaaj":"saint cruz south quiche",
  "guyane francaise":"french guiana","gwaien":"audierne",
  "gwengamp":"guingamp","gwiten":"vitre",
  "gwizien":"guichen","gyetva":"detva",
  "haad yai":"hat yai","haaparanta":"haparanda",
  "habarovszk":"khabarovsk","hacari colombia":"hacari",
  "hadramaut":"hadramawt","haidarabad":"hyderabad",
  "haishenwai":"vladivostok","halicarnassus":"bodrum",
  "halmahera east":"east halmahera","halmahera north":"north halmahera",
  "halmahera south":"south halmahera","halong":"ha long",
  "hamamatu":"hamamatsu","hamden connecticut":"hamden",
  "hammarfeasta":"hammerfest","hanalei hawaii":"hanalei",
  "hanchung":"hanzhong","hanga roa easter":"hanga roa",
  "hanga roa rapa nui":"hanga roa","hango":"hanko",
  "hanguk":"korea","hapai":"haapai",
  "harbour grace newfoundland":"harbour grace","hartford connecticut":"hartford",
  "hartum":"khartoum","haskoy":"haskovo",
  "havana cuba":"havana","hayastan":"armenia",
  "hayfa":"haifa","hearrenfean":"heerenveen",
  "hegoaldeko gales berria":"new south wales","heian":"kyoto",
  "heian kyo":"kyoto","hennepin minnesota":"hennepin",
  "henua enana":"marquesas","heraclion":"heraklion",
  "herbertshohe":"kokopo","herndon va":"herndon",
  "heroica ciudad de tlaxiaco":"tlaxiaco","heroica guaymas":"guaymas",
  "heroica huajuapan de leon":"huajuapan","heroica matamoros":"matamoros",
  "heroica nogales":"nogales","heroica puebla de zaragoza":"puebla",
  "heroica zitacuaro":"zitacuaro","herzliyya":"herzliya",
  "hetian":"hotan","heungshan":"zhongshan",
  "heydekrug":"silute","higuey dominican":"higuey",
  "hijaz":"hejaz","hilagang ilocos":"ilocos north",
  "hilagang kamarines":"camarines north","himalaya":"himalayas",
  "himalos":"guimaras","hindukush":"hindu kush",
  "hmo":"hermosillo","hnl":"honolulu",
  "hoiping":"kaiping","hokkaidou":"hokkaido",
  "holetown barbados":"holetown","hollywood los angeles":"hollywood",
  "holman":"ulukhaktok","home of the blues":"memphis",
  "homonna":"humenne","hongsong":"hongseong",
  "honto":"nevelsk","hood galapagos":"espanola",
  "horta azores":"horta","houad":"houat",
  "howard falkland":"pt howard","howland united states":"howland",
  "hsiangtan":"xiangtan","hsiangyang":"xiangyang",
  "hsichang":"xichang","hsienyang":"xianyang",
  "hsinhsiang":"xinxiang","hsinking":"changchun",
  "hsintai":"xingtai","hsintien":"xindian",
  "hsinyang":"xinyang","hsinyi":"xinyi",
  "huaraz peru":"huaraz","huaxyacac":"oaxaca",
  "huehuetenango guatemala":"huehuetenango","huey colhuacan":"culiacan",
  "huichow":"huizhou","hulwan":"helwan",
  "humacao puerto rico":"humacao","huningen":"huningue",
  "huntington wv":"huntington","husvik south georgia":"husvik",
  "hux":"saint maria huatulco","hyougo":"hyogo",
  "iah":"houston","iakoutsk":"yakutsk",
  "iaunde":"yaounde","ibabao":"samar",
  "ibrail":"braila","ichcaanziho":"merida",
  "ict":"wichita","idlughet":"eklutna",
  "iemen":"yemen","ierevan":"yerevan",
  "igluolik":"igloolik","ikpiarjuk":"arctic bay",
  "ilahabad":"prayagraj","ile clipperton":"clipperton",
  "ile de la jamaique":"jamaica","ile hispaniola":"hispaniola",
  "ile rodrigues":"rodrigues","iles acores":"azores",
  "iles bahamas":"bahamas","iles malouines":"falkland",
  "iles tuamotu":"tuamotu","illes du cap vert":"cape verde",
  "ilulissat greenland":"ilulissat","imperatriz ma":"imperatriz",
  "inagua bahamas":"inagua","inbhir aora":"inveraray",
  "inbhir narann":"nairn","indianapolis in":"indianapolis",
  "indreabhan":"inverin","inokuchi":"gifu",
  "inuvik northwest territories":"inuvik","ipc":"hanga roa",
  "ipira ba":"ipira","iqaluktuuttiaq":"cambridge bay",
  "iraclio":"heraklion","iracoubo french guiana":"iracoubo",
  "irakleio":"heraklion","irian jaya":"papua",
  "irkoutsk":"irkutsk","irkuck":"irkutsk",
  "isabela galapagos":"isabela","iskece":"xanthi",
  "iskenderiye":"alexandria","isla de la pasion":"clipperton",
  "isla de panamao":"biliran","isla de pascua chile":"easter",
  "isla de puerto rico":"puerto rico","islas galapagos ecuador":"galapagos",
  "ispahan":"isfahan","istambul":"istanbul",
  "istankoy":"kos","it amelan":"ameland",
  "itabasi":"itabashi","itacoatiara am":"itacoatiara",
  "itajai sc":"itajai","itapema sc":"itapema",
  "itinomiya":"ichinomiya","iue":"alofi",
  "iximche":"tecpan guatemala","iztapalapan":"iztapalapa",
  "jabal ali":"jebel ali","jaboatao dos guararapes pe":"jaboatao dos guararapes",
  "jackson mississippi":"jackson","jackson tn":"jackson",
  "jacksonville fl":"jacksonville","jahkamahkke":"jokkmokk",
  "jakuck":"yakutsk","jakutsk":"yakutsk",
  "jalapa de enriquez":"xalapa","jamena":"ndjamena",
  "janiszki":"joniskis","janov":"genoa",
  "japan sea":"sea of japan","jarash":"jerash",
  "jarba":"djerba","jehol":"chengde",
  "jennings antigua":"jennings","jeypore":"jaipur",
  "jeziorosy":"zarasai","jibatang":"calbayog",
  "jiellevare":"gallivare","jijal":"jijel",
  "jilongpo":"kuala lumpur","jiulong":"kowloon",
  "jizni australie":"south australia","jnu":"juneau",
  "johore bahru":"johor bahru","joppa":"jaffa",
  "juazeiro do north ce":"juazeiro do north","jubayl":"byblos",
  "jubbulpore":"jabalpur","juiz de fora mg":"juiz de fora",
  "jumna":"yamuna","jundiai sp":"jundiai",
  "juniyah":"jounieh","jurborg":"jurbarkas",
  "juzna australia":"south australia","jyekundo":"yushu",
  "kaachxana akw":"wrangell","kaanapali maui":"kaanapali",
  "kachan":"kashan","kadyks":"cadiz",
  "kaewieng":"kavieng","kahire":"cairo",
  "kaijo":"kaesong","kaishu":"haeju",
  "kalas":"galati","kalemyo":"kalay",
  "kalgan":"zhangjiakou","kalookan":"caloocan",
  "kaminaljuyu":"guatemala","kampung glam":"kampong glam",
  "kamuela":"waimea","kamuela hawaii":"waimea","kanberra":"canberra",
  "kanghwa":"ganghwa","kangiqliniq":"rankin inlet",
  "kangiqtugaapik":"clyde river","kangnam":"gangnam",
  "kangting":"kangding","kankabatok":"tacloban",
  "kanko":"hamhung","kanlurang mindoro":"occidental mindoro",
  "kanpezu":"campezo","kansas missouri":"kansas",
  "kaoshung":"kaohsiung","kapadokya":"cappadocia",
  "kapsztad":"cape","kapverdische inseln":"cape verde",
  "karaferye":"veria","karnag":"carnac",
  "kaschmir":"kashmir","kathiawar":"saurashtra",
  "katimugang kamarines":"camarines south","kawaguti":"kawaguchi",
  "kaying":"meizhou","kazajistan":"kazakhstan",
  "kazvin":"qazvin","kealakekua hawaii":"kealakekua",
  "keizan":"hyesan","kelamayi":"karamay",
  "kelang":"klang","kelowna british columbia":"kelowna",
  "kelung":"keelung","kemperle":"quimperle",
  "kemureti":"cambridge","kenai peninsula alaska":"kenai peninsula",
  "kerbela":"karbala","kerynia":"kyrenia",
  "keson":"quezon","ketchikan gateway alaska":"ketchikan gateway",
  "kgari":"fraser","khan younis":"khan yunis",
  "khanty mansiisk":"khanty mansiysk","khodjent":"khujand",
  "khojand":"khujand","khonkaen":"khon kaen",
  "khuree":"ulaanbaatar","khuribga":"khouribga",
  "kiberen":"quiberon","kichxaan":"ketchikan",
  "kiejdany":"kedainiai","kijev":"kyiv",
  "kijow":"kyiv","kikiktagruk":"kotzebue",
  "kilauea hawaii":"kilauea","kilimandjaro":"kilimanjaro",
  "kinszasa":"kinshasa","kirchholm":"salaspils",
  "kirovabad":"ganja","kisinev":"chisinau",
  "kisinyov":"chisinau","kiszyniow":"chisinau",
  "kitakyusyu":"kitakyushu","kitsap washington":"kitsap",
  "kizanlik":"kazanlak","klian pauh":"taiping",
  "knoxville tn":"knoxville","koa":"kailua kona",
  "kodan":"copenhagen","koetaradja":"banda aceh",
  "koh chang":"ko chang","koh phangan":"ko pha ngan",
  "koh phi phi":"ko phi phi","koh tral":"phu quoc",
  "kolaka north":"north kolaka","kolamba":"colombo",
  "kolin nad rynem":"cologne","komborn":"combourg",
  "komsomolsk":"komsomolsk on amur","kongmoon":"jiangmen",
  "kootenai idaho":"kootenai","kopengachi":"copenhagen",
  "kopenhag":"copenhagen","kopenhaga":"copenhagen",
  "kordoba":"cordoba","korfoe":"corfu",
  "korfu":"corfu","kormocbanya":"kremnica",
  "koromo":"toyota","korosmezo":"yasinia",
  "koshun":"hengchun","kostendil":"kyustendil",
  "koszedary":"kaisiadorys","kota bahru":"kota bharu",
  "kouchi":"kochi","kowno":"kaunas",
  "kraapohke":"dorotea","kreslau":"kraslava",
  "kreta":"crete","kretynga":"kretinga",
  "ktn":"ketchikan","kualalumpur":"kuala lumpur",
  "kubota":"akita","kuerle":"korla",
  "kugluktuk nunavut":"kugluktuk","kukong":"shaoguan",
  "kulja":"yining","kumchon":"geumcheon",
  "kumintang":"batangas","kunanyi":"mount wellington",
  "kunashiri":"kunashir","kuringai":"ku ring gai",
  "kurrachee":"karachi","kustanai":"kostanay",
  "kutaraja":"banda aceh","kutawato":"cotabato",
  "kvinslend":"queensland","kwaichung":"kwai chung",
  "kwanak":"gwanak","kwangchowwan":"zhanjiang",
  "kwangjin":"gwangjin","kwangmyong":"gwangmyeong",
  "kwangyang":"gwangyang","kweiyang":"guiyang",
  "kyaing tong":"kengtung","kyjev":"kyiv",
  "kyongsan":"gyeongsan","kyouto":"kyoto",
  "kyzyl arvat":"serdar","l ajoupa bouillon martinique":"l ajoupa bouillon",
  "l alguer":"alghero","la antigua guatemala":"antigua guatemala",
  "la bahia":"goliad","la ceiba honduras":"la ceiba",
  "la ceiba venezuela":"la ceiba","la chorrera panama":"la chorrera",
  "la isla bonita":"saint pedro","la matanza buenos aires":"la matanza",
  "la meca":"mecca","la romana dominican":"la romana",
  "la villa real de la saint fe":"saint fe","laascaanood":"las anod",
  "lac la martre":"whati","ladhiqiyah":"latakia",
  "lady frere":"cacadu","landwarow":"lentvaris",
  "larapuna":"bay of fires","larimer colorado":"larimer",
  "larresoro":"larressore","las tunas cuba":"las tunas",
  "latacunga ecuador":"latacunga","laudio":"llodio",
  "lavapura":"lopburi","le lamentin martinique":"le lamentin",
  "le robert martinique":"le robert","leahi hawaii":"diamond head",
  "leim an mhadaidh":"limavady","leipsia":"leipzig",
  "lemsal":"limbazi","leon de los aldamas":"leon",
  "les abymes guadeloupe":"les abymes","lewiston maine":"lewiston",
  "lexington ky":"lexington","lgb":"long beach",
  "lhassa":"lhasa","libertad buenos aires":"libertad",
  "liborna":"libourne","lichiang":"lijiang",
  "lienyunkang":"lianyungang","liksjoe":"lycksele",
  "lilla":"lille","limni":"lemnos",
  "limoeiro do north ce":"limoeiro do north","limotges":"limoges",
  "linchang":"lincang","lione":"lyon",
  "lipcse":"leipzig","lir":"liberia",
  "lisabon":"lisbon","lisszabon":"lisbon",
  "little rock arkansas":"little rock","lizbon":"lisbon",
  "llanymddyfri":"llandovery","lluarca":"luarca",
  "lodainn":"lothian","loktudi":"loctudy",
  "lomas de zamora buenos aires":"lomas de zamora","lomblon":"romblon",
  "londyn":"london","lop buri":"lopburi",
  "los cabos baja california south":"los cabos","los tulares":"tulare",
  "lotung":"luodong","loudieg":"loudeac",
  "louisville ky":"louisville","lubeka":"lubeck",
  "lublana":"ljubljana","lubnan":"lebanon",
  "ludsen":"ludza","luliang":"lvliang",
  "lungtalanana":"clarke","luspie":"storuman",
  "macaiba rn":"macaiba","macassar":"makassar",
  "macouria french guiana":"macouria","madagasikara":"madagascar",
  "madakalapuwa":"batticaloa","madalena azores":"madalena",
  "madiki aruba":"madiki","madryt":"madrid",
  "magugpo":"tagum","magwyr":"magor",
  "mahanuwara":"kandy","mahaut dominica":"mahaut",
  "maio cape verde":"maio","makasser":"makassar",
  "malaig":"mallaig","malastred":"malestroit",
  "malouines":"falkland","mamterilleq":"bethel",
  "manastir":"bitola","manchester nh":"manchester",
  "manchouli":"manzhouli","mangistau":"mangystau",
  "mangshih":"mangshi","maniitsoq greenland":"maniitsoq",
  "manitsoq":"maniitsoq","manono samoa":"manono",
  "maoka":"kholmsk","maonshan":"ma on shan",
  "mar south plata buenos aires":"mar south plata","maraba pa":"maraba",
  "marbel":"koronadal","mardelplata":"mar south plata",
  "mariampol":"marijampole","marigot dominica":"marigot",
  "marinduk":"marinduque","maringa pr":"maringa",
  "mariquina":"marikina","marosludas":"ludus",
  "marquises":"marquesas","marrakesz":"marrakech",
  "marraquech":"marrakech","marraquexe":"marrakech",
  "marsh harbour bahamas":"marsh harbour","martinica":"martinique",
  "mascouche quebec":"mascouche","masson angers quebec":"masson angers",
  "matamoros tamaulipas":"matamoros","matanuska susitna alaska":"matanuska susitna",
  "matoury french guiana":"matoury","mattogrosso":"mato grosso",
  "matuyama":"matsuyama","maua sp":"maua",
  "maulvibazar":"moulvibazar","maunganui":"mount maunganui",
  "mawlamyaing":"mawlamyine","maxlaxaala":"metlakatla",
  "maynilad":"manila","mci":"kansas",
  "mckinley":"denali","mdw":"chicago",
  "medicine hat alberta":"medicine hat","mediolan":"milan",
  "mekka":"mecca","melchor ocampo south balsas":"lazaro cardenas",
  "memphis tn":"memphis","mengtzu":"mengzi",
  "mequinez":"meknes","mer morte":"dead sea",
  "merca":"marka","mga":"managua",
  "miami fl":"miami","miarritze":"biarritz",
  "mienyang":"mianyang","migamuwa":"negombo",
  "miknas":"meknes","minahasa north":"north minahasa",
  "minas geraes":"minas gerais","mindelo cape verde":"mindelo",
  "mingechaur":"mingachevir","minjerribah":"north stradbroke",
  "minnehaha south dakota":"minnehaha","mirabel quebec":"mirabel",
  "miramichi new brunswick":"miramichi","mishawaka in":"mishawaka",
  "misratah":"misrata","mission saint antonio de valero":"saint antonio",
  "mittimatalik":"pond inlet","mke":"milwaukee",
  "mnichov":"munich","moengo suriname":"moengo",
  "moguncia":"mainz","mohammerah":"khorramshahr",
  "mohuc":"mainz","moireabh":"moray",
  "moku o keawe":"hawaii","molukken":"maluku",
  "momenshahi":"mymensingh","mompeller":"montpellier",
  "mompilher":"montpellier","monachium":"munich",
  "monacho":"munich","monga":"wanhua",
  "montalban":"rodriguez","montego bay jamaica":"montego bay",
  "montelaimar":"montelimar","montes claros mg":"montes claros",
  "moorea french polynesia":"moorea","moose jaw saskatchewan":"moose jaw",
  "moppo":"mokpo","morair":"morar",
  "morgantown wv":"morgantown","morskom":"myrskyla",
  "mossoro rn":"mossoro","mossoul":"mosul",
  "motown":"detroit","mount mckinley":"denali",
  "mount pearl newfoundland":"mount pearl","msn":"madison",
  "msy":"new orleans","mty":"monterrey",
  "muile":"mull","muileann ghaidh":"milngavie",
  "mulgumpin":"moreton","multnomah oregon":"multnomah",
  "mulubinba":"newcastle","muritai":"eastbourne",
  "mutanchiang":"mudanjiang","muzilheg":"muzillac",
  "mxl":"mexicali","myanma":"myanmar",
  "myawadi":"myawaddy","mzt":"mazatlan",
  "naamesje":"namsos","nadendal":"naantali",
  "naftah":"nefta","nagyszolos":"vynohradiv",
  "nakhichevan":"nakhchivan","nakorn ratchasima":"nakhon ratchasima",
  "nakorn sawan":"nakhon sawan","nakorn si thammarat":"nakhon si thammarat",
  "namning":"nanning","nanchung":"nanchong",
  "nangasaki":"nagasaki","nankang":"nangang",
  "nanto":"nantou","napels":"naples",
  "napoly":"naples","naptown":"indianapolis",
  "nashua nh":"nashua","nashvegas":"nashville",
  "nashville tn":"nashville","natrona wyoming":"natrona",
  "nawadhibu":"nouadhibou","nawakszut":"nouakchott",
  "nawanagar":"jamnagar","nawlins":"new orleans",
  "neapol":"naples","negros oksidental":"negros occidental",
  "negros oryental":"negros oriental","neichiang":"neijiang",
  "neuengland":"new england","neufundland":"newfoundland",
  "new archangel":"sitka","new glasgow nova scotia":"new glasgow",
  "new haven connecticut":"new haven","new helvetia":"sacramento",
  "new leinster":"stewart","new munster":"south island",
  "new ulster":"north island","newark delaware":"newark",
  "newark nj":"newark","newcastle saint kitts":"newcastle",
  "newchwang":"yingkou","newport rhode":"newport",
  "nez perce idaho":"nez perce","nezahualcoyotl mexico":"nezahualcoyotl",
  "ngangkiparringga":"onkaparinga","ngaur":"angaur",
  "nhatrang":"nha trang","nictheroy":"niteroi",
  "nieuw nickerie suriname":"nieuw nickerie","nigata":"nii street",
  "nigbolu":"nikopol","nihons":"nyons",
  "nimegue":"nijmegen","nontaburi":"nonthaburi",
  "norfolk va":"norfolk","noronha brazil":"fernando de noronha",
  "north cinti bolivia":"north cinti","north slope alaska":"north slope",
  "northwest arctic alaska":"northwest arctic","northwood oh":"northwood",
  "norymberga":"nuremberg","notia afstralia":"south australia",
  "nouvelle angleterre":"new england","nova iguacu rj":"nova iguacu",
  "novo arkhangelsk":"sitka","novonikolaevsk":"novosibirsk",
  "novy jizni wales":"new south wales","nowa poludniowa walia":"new south wales",
  "nuakchot":"nouakchott","nuaquexote":"nouakchott",
  "nueva caceres":"naga","nueva helvetia":"sacramento",
  "nuevo laredo tamaulipas":"nuevo laredo","nusajaya":"iskandar puteri",
  "nyugatausztralia":"western australia","oax":"oaxaca",
  "oaxaca de juarez":"oaxaca","obbia":"hobyo",
  "obera misiones":"obera","oberpahlen":"poltsamaa",
  "ochiai":"dolinsk","odessza":"odesa",
  "ogg":"kahului","ogmok":"ormoc",
  "ohcejohka":"utsjoki","ohinehou":"lyttelton",
  "oiri mangaia":"oiri","okc":"oklahoma",
  "olinda pe":"olinda","olita":"alytus",
  "olmsted minnesota":"olmsted","omoka penrhyn":"omoka",
  "onikszty":"anyksciai","ontinyent":"onteniente",
  "oosaka":"osaka","oran salta":"oran",
  "orange bay jamaica":"orange bay","ordzhonikidzeabad":"vahdat",
  "orhaniye":"botevgrad","oriola":"orihuela",
  "orlhac":"aurillac","ormuz":"hormuz",
  "orreaga":"roncesvalles","osaca":"osaka",
  "otahiti":"tahiti","otomari":"korsakov",
  "ouachita louisiana":"ouachita","oulan oude":"ulan ude",
  "oumun":"macau","ounalashka":"unalaska",
  "ouro preto do west ro":"ouro preto do west","outagamie wisconsin":"outagamie",
  "ouzbekistan":"uzbekistan","ozamis":"ozamiz",
  "ozbekiston":"uzbekistan","paamiut greenland":"paamiut",
  "pabaigh":"pabbay","pachuca de soto":"pachuca",
  "padwa":"padua","paicheng":"baicheng",
  "paillaco chile":"paillaco","palmares pe":"palmares",
  "palmeira dos indios al":"palmeira dos indios","panchiao":"banqiao",
  "panchin":"panjin","panjab":"punjab",
  "panjim":"panaji","panniqtuuq":"pangnirtung",
  "paoshan":"baoshan","paoting":"baoding",
  "papeete french polynesia":"papeete","paquistan":"pakistan",
  "paradise newfoundland":"paradise","paragua":"palawan",
  "parahyba":"paraiba","paraiso panama":"paraiso",
  "parana entre rios":"parana","paranaple":"devonport",
  "parati":"paraty","parauapebas pa":"parauapebas",
  "parintins am":"parintins","pariz":"paris",
  "parizs":"paris","parnaiba pi":"parnaiba",
  "parnamirim rn":"parnamirim","pasmakli":"smolyan",
  "paso south north":"ciudad juarez","pataliputra":"patna",
  "patani":"pattani","pataway":"burnie",
  "paterson nj":"paterson","patos pb":"patos",
  "patzcuaro michoacan":"patzcuaro","paul atuk":"paulatuk",
  "paulis":"isiro","pawtucket rhode":"pawtucket",
  "paysandu uruguay":"paysandu","pearl harbor hawaii":"pearl harbor",
  "peikang":"beigang","peiraias":"piraeus",
  "peiregus":"perigueux","peitou":"beitou",
  "pelotas rs":"pelotas","penarlag":"hawarden",
  "pendzhikent":"panjakent","pennington south dakota":"pennington",
  "perico jujuy":"perico","perpinan":"perpignan",
  "petach tikva":"petah tikva","petchaburi":"phetchaburi",
  "peterborough ontario":"peterborough","petropavlovsk kamtchatski":"petropavlovsk kamchatsky",
  "petropawlowsk kamtschatski":"petropavlovsk kamchatsky","phatthaya":"pattaya",
  "phetburi":"phetchaburi","phu xuan":"hue",
  "phuntsholing":"phuentsholing","phuquoc":"phu quoc",
  "piauhy":"piaui","picos pi":"picos",
  "piedras negras coahuila":"piedras negras","pienliang":"kaifeng",
  "pietropawlowsk kamczacki":"petropavlovsk kamchatsky","pigs eye":"saint paul",
  "pima arizona":"pima","pindamonhangaba sp":"pindamonhangaba",
  "pinmatik":"rocky cape","piraquara pr":"piraquara",
  "pisco peru":"pisco","pitic":"hermosillo",
  "pito one":"petone","pitsanulok":"phitsanulok",
  "plevne":"pleven","ploermael":"ploermel",
  "plungiany":"plunge","poczdam":"potsdam",
  "pointe a pitre guadeloupe":"pointe a pitre","polanga":"palanga",
  "pomir":"pamir","ponta delgada azores":"ponta delgada",
  "ponta grossa pr":"ponta grossa","porthaethwy":"menai bridge",
  "portivechju":"porto vecchio","portland maine":"portland",
  "pos chiquito aruba":"pos chiquito","pottawattamie iowa":"pottawattamie",
  "poulo condor":"con dao","ppt":"papeete",
  "presidio saint agustin south tucson":"tucson","primavera do east mato grosso":"primavera do east",
  "prince george british columbia":"prince george","prince rupert british columbia":"prince rupert",
  "prisztina":"pristina","privigye":"prievidza",
  "providence rhode":"providence","prupria":"propriano",
  "psp":"palm springs","pt alegre rs":"pt alegre",
  "pt antonio jamaica":"pt antonio","pt au prince haiti":"pt au prince",
  "pt ayora galapagos":"pt ayora","pt aysen chile":"pt aysen",
  "pt baquerizo moreno galapagos":"pt baquerizo moreno","pt barrow":"utqiagvik",
  "pt casado paraguay":"pt casado","pt cortes honduras":"pt cortes",
  "pt esperidiao mato grosso":"pt esperidiao","pt fortin trinidad":"pt fortin",
  "pt grande ap":"pt grande","pt howe bahamas":"pt howe",
  "pt la cruz venezuela":"pt la cruz","pt louis guadeloupe":"pt louis",
  "pt madryn chubut":"pt madryn","pt margot haiti":"pt margot",
  "pt maria jamaica":"pt maria","pt morant jamaica":"pt morant",
  "pt mourant guyana":"pt mourant","pt murtinho ms":"pt murtinho",
  "pt nacional to":"pt nacional","pt natales chile":"pt natales",
  "pt novo cape verde":"pt novo","pt octay chile":"pt octay",
  "pt piritu venezuela":"pt piritu","pt plata dominican":"pt plata",
  "pt saint lucie fl":"pt saint lucie","pt salut haiti":"pt salut",
  "pt seguro ba":"pt seguro","pt siles bolivia":"pt siles",
  "pt swettenham":"pt klang","pt varas chile":"pt varas",
  "pt velho ro":"pt velho","pt villamil galapagos":"pt villamil",
  "pt walter ac":"pt walter","puebla de los angeles":"puebla",
  "puebla de zaragoza":"puebla","pueblo de saint jose de guadalupe":"saint jose",
  "puerto barrios guatemala":"puerto barrios","puerto cordova":"cordova",
  "puerto las penas":"puerto vallarta","puerto limon":"limon",
  "puerto valdez":"valdez","puerto vallarta jalisco":"puerto vallarta",
  "pulaski arkansas":"pulaski","pumpkinville":"phoenix",
  "punta south east uruguay":"punta south east","purushapura":"peshawar",
  "putalina":"oyster cove","putaringamotu":"riccarton",
  "pvr":"puerto vallarta","pylstaart":"ata",
  "pyongtaek":"pyeongtaek","qalimah":"guelma",
  "qamanittuaq":"baker lake","qamishlo":"qamishli",
  "qaqortoq greenland":"qaqortoq","qaraqalpaqstan":"karakalpakstan",
  "qasigiannguit greenland":"qasigiannguit","qausuittuq":"resolute",
  "qazaqstan":"kazakhstan","qeshqer":"kashgar",
  "qikertaq":"kodiak","qikiktagruk":"kotzebue",
  "qoqon":"kokand","qro":"queretaro",
  "queen city charlotte":"charlotte","queretaro de arteaga":"queretaro",
  "qui nhon":"quy nhon","quibdo colombia":"quibdo",
  "quilmes buenos aires":"quilmes","quinxasa":"kinshasa",
  "quispamsis new brunswick":"quispamsis","qumul":"hami",
  "qusantina":"constantine","qutekcak":"seward",
  "raavroe":"roros","radwiliszki":"radviliskis",
  "rae edzo":"behchoko","rae lakes":"gameti",
  "rakiszki":"rokiskis","raleigh nc":"raleigh",
  "rankin inlet nunavut":"rankin inlet","ras al khaymah":"ras al khaimah",
  "rason":"nason","ratyzbona":"regensburg",
  "ravena":"ravenna","red stick":"baton rouge",
  "remedios noronha":"vila dos remedios","remire montjoly french guiana":"remire montjoly",
  "repanga":"cuvier","republica mexicana":"mexico",
  "repulse bay":"naujaat","resht":"rasht",
  "resolute bay":"resolute","revillagigedo mexico":"revillagigedo",
  "rezaiyeh":"urmia","rhuthun":"ruthin",
  "rhydaman":"ammanford","rhymni":"rhymney",
  "ribeirao preto sp":"ribeirao preto","richmond hill ontario":"richmond hill",
  "richmond va":"richmond","rikaze":"shigatse",
  "rincon bonaire":"rincon","rio cuarto cordoba":"rio cuarto",
  "rio gallegos saint cruz":"rio gallegos","rio verde go":"rio verde",
  "riohacha colombia":"riohacha","rno":"reno",
  "roatan honduras":"roatan","roavvenjarga":"rovaniemi",
  "rochester ny":"rochester","rockland ontario":"rockland",
  "rockville md":"rockville","rodas":"rhodes",
  "rodney bay saint lucia":"rodney bay","rodosz":"rhodes",
  "roian":"royan","rorainopolis rr":"rorainopolis",
  "rosario uruguay":"rosario","rosienie":"raseiniai",
  "rosko":"roscoff","roterdao":"rotterdam",
  "rubiataba go":"rubiataba","ruscuk":"ruse",
  "rutaka":"aniva","rutland vt":"rutland",
  "sa pa":"sapa","sagarmatha":"mount everest",
  "sagunt":"sagunto","sai gon":"ho chi minh",
  "saint agustin de laredo":"laredo","saint agustin south tucson":"tucson",
  "saint antonio de bexar":"saint antonio","saint antonio de valero":"saint antonio",
  "saint benito peten":"saint benito","saint boniface":"winnipeg",
  "saint clara de asis":"saint clara","saint cristobal de las casas chiapas":"saint cristobal de las casas",
  "saint cruz galapagos":"saint cruz","saint cruz quiche":"saint cruz south quiche",
  "saint diego california":"saint diego","saint diego de alcala":"saint diego",
  "saint fe new mexico":"saint fe","saint felipe de albuquerque":"albuquerque",
  "saint fernando de bexar":"saint antonio","saint francisco california":"saint francisco",
  "saint francisco de asis":"saint francisco","saint gabriel do west ms":"saint gabriel do west",
  "saint isidro de el general":"saint isidro south general","saint jeronimo de juarez":"saint jeronimo",
  "saint jose california":"saint jose","saint jose de guadalupe":"saint jose",
  "saint jose de las lajas cuba":"saint jose de las lajas","saint juan south south nicaragua":"saint juan south south",
  "saint luis de tampico":"tampico","saint marcos guatemala":"saint marcos",
  "saint miguel de allende guanajuato":"saint miguel de allende","saint miguel de culiacan":"culiacan",
  "saint miguel de tucuman tucuman":"saint miguel de tucuman","saint miguel el grande":"saint miguel de allende",
  "saint paul minnesota":"saint paul","saint pedro belize":"saint pedro",
  "saint pedro la laguna guatemala":"saint pedro la laguna","saint pedro montes de oca":"saint pedro",
  "saint pedro sula honduras":"saint pedro sula","saint rosa de copan honduras":"saint rosa de copan",
  "saint salvador de jujuy jujuy":"saint salvador de jujuy","saint salvador el salvador":"saint salvador",
  "saint tecla el salvador":"saint tecla","saishu":"jeju",
  "sakartvelo":"georgia","salamanca chile":"salamanca",
  "salliq":"coral harbour","salonic":"thessaloniki",
  "salt lake utah":"salt lake","salto uruguay":"salto",
  "samarcanda":"samarkand","sambales":"zambales",
  "sambhajinagar":"aurangabad","samboangan":"zamboanga",
  "samchi":"samtse","sanchong":"sancheong",
  "sangamon illinois":"sangamon","santacruz":"saint cruz",
  "santamaria":"saint maria","santarem pa":"santarem",
  "santarosa":"saint rosa","santiago atitlan guatemala":"santiago atitlan",
  "santiago caballeros dominican":"santiago de los caballeros","santotomas":"saint tomas",
  "sarajewo":"sarajevo","sarpy nebraska":"sarpy",
  "sarte":"sartene","sarzhav":"sarzeau",
  "sauteurs grenada":"sauteurs","savaneta aruba":"savaneta",
  "saylac":"zeila","scarborough trinidad":"scarborough",
  "schwanenburg":"gulbene","sciaffusa":"schaffhausen",
  "sealkote":"sialkot","seantrabh":"santry",
  "sedgwick kansas":"sedgwick","selanik":"thessaloniki",
  "semadirek":"samothrace","senneh":"sanandaj",
  "sennheim":"cernay","serez":"serres",
  "severnaya territoriya":"northern territory","severne teritorium":"northern territory",
  "severni teritorium":"northern territory","sevilli":"seville",
  "sewilla":"seville","sgobhairigh":"scourie",
  "shakhrisabz":"shahrisabz","shalkot":"quetta",
  "shamchun":"shenzhen","shaohsing":"shaoxing",
  "shatin":"sha tin","shechem":"nablus",
  "shee atika":"sitka","sheetka":"sitka",
  "sheungshui":"sheung shui","shgagwei":"skagway",
  "shibarghan":"sheberghan","shihchiachuang":"shijiazhuang",
  "shihhotzu":"shihezi","shihlin":"shilin",
  "shihyen":"shiyan","shikaakwa":"chicago",
  "shikuka":"poronaysk","shinchiku":"hsinchu",
  "shingaporu":"singapore","shingishu":"sinuiju",
  "shinkyo":"changchun","shiritoru":"makarov",
  "shiukwan":"shaoguan","shushi":"shusha",
  "siam":"thailand","siberie":"siberia",
  "sibir":"siberia","sibuya":"shibuya",
  "sihung":"siheung","silangang mindoro":"oriental mindoro",
  "silao de la victoria":"silao","sildeag":"shieldaig",
  "silos colombia":"silos","simanggang":"sri aman",
  "simon bolivar paraguay":"simon bolivar","simonoseki":"shimonoseki",
  "sinagawa":"shinagawa","sindhu":"indus",
  "singa radja":"singaraja","singatoka":"sigatoka",
  "sinzyuku":"shinjuku","sioux falls south dakota":"sioux falls",
  "sisimiut greenland":"sisimiut","sitnasuak":"nome",
  "sjc":"saint jose","sjd":"saint jose south cabo",
  "sjo":"saint jose","skagit washington":"skagit",
  "skiermuntseach":"schiermonnikoog","skopie":"skopje",
  "skylge":"terschelling","slemani":"sulaymaniyah",
  "slo":"saint luis obispo","slp":"saint luis potosi",
  "smf":"sacramento","snohomish washington":"snohomish",
  "socho":"seocho","sodaemun":"seodaemun",
  "soekaboemi":"sukabumi","soematra":"sumatra",
  "soerabaja":"surabaya","soerakarta":"surakarta",
  "solis de mataojo uruguay":"solis de mataojo","solnohrad":"salzburg",
  "sombake":"yellowknife","soomaaliya":"somalia",
  "sotchi":"sochi","south burlington vt":"south burlington",
  "south cinti bolivia":"south cinti","spence bay":"taloyoak",
  "spgg":"saint pedro garza garcia","spring valley ny":"spring valley",
  "srihatta":"sylhet","srilanka":"sri lanka",
  "srimangal":"sreemangal","staare":"ostersund",
  "stafainn":"staffin","stamford connecticut":"stamford",
  "stanley falkland":"stanley","starum":"stavoren",
  "steornabhagh":"stornoway","stjukshon":"tucson",
  "stokcholmi":"stockholm","stougardi":"stuttgart",
  "strasburg":"strasbourg","stratford pei":"stratford",
  "strazburg":"strasbourg","stromness south georgia":"stromness",
  "stutsman north dakota":"stutsman","sugbo":"cebu",
  "suichow":"suizhou","suigen":"suwon",
  "sukothai":"sukhothai","sulaimaniya":"sulaymaniyah",
  "sulawesi east":"east sulawesi","sulenzara":"solenzara",
  "sumgait":"sumqayit","summerside pei":"summerside",
  "sumpu":"shizuoka","sunderbans":"sundarbans",
  "sungshan":"songshan","sungyuan":"songyuan",
  "sunpu":"shizuoka","surinam":"suriname",
  "suriyah":"syria","sweetwater wyoming":"sweetwater",
  "swieciany":"svencionys","syracuse ny":"syracuse",
  "syrakuzy":"syracuse","syriam":"thanlyin",
  "szaki":"sakiai","szaloniki":"thessaloniki",
  "szamosujvar":"gherla","szarajevo":"sarajevo",
  "szaszsebes":"sebes","szawle":"siauliai",
  "szenc":"senec","szkopje":"skopje",
  "szofia":"sofia","sztokholm":"stockholm",
  "szyrwinty":"sirvintos","tabariya":"tiberias",
  "tachilek":"tachileik","taching":"daqing",
  "tachkent":"tashkent","tadjikistan":"tajikistan",
  "tadmur":"palmyra","taichow":"taizhou",
  "taihoku":"taipei","taipo":"tai po",
  "taiwanfu":"tainan","tajura":"tadjoura",
  "takamatu":"takamatsu","takapourewa":"stephens",
  "takatuki":"takatsuki","takau":"kaohsiung",
  "takayna":"tarkine","taldy kurgan":"taldykorgan",
  "tallin":"tallinn","talurjuaq":"taloyoak",
  "tambobong":"malabon","tampa fl":"tampa",
  "tampico tamaulipas":"tampico","tanca":"tangier",
  "tangeri":"tangier","tangjin":"dangjin",
  "tanjung pagar":"tanjong pagar","tanshui":"tamsui",
  "tapachula chiapas":"tapachula","tarai":"terai",
  "tarapoto peru":"tarapoto","tarente":"taranto",
  "tarnose":"tarnos","tashi yangtse":"trashiyangtse",
  "tashigang":"trashigang","tasiilaq greenland":"tasiilaq",
  "tasmanie":"tasmania","tasoz":"thasos",
  "tatsienlu":"kangding","taupo nui a tia":"taupo",
  "tauroggen":"taurage","tayouan":"tainan",
  "tbilissi":"tbilisi","te ahi kaikoura a tama ki te rangi":"kaikoura",
  "te au o tonga":"rarotonga","te awaroa":"helensville",
  "te fenua enata":"marquesas","te henua enana":"marquesas",
  "te hiku o te ika":"far north","te hupenui":"greytown",
  "teal inlet falkland":"teal inlet","tebughna":"tyonek",
  "tecso":"tiachiv","teguz":"tegucigalpa",
  "tekka":"little india","telaviv":"tel aviv",
  "telsze":"telsiai","teluk anson":"teluk intan",
  "temir khan shura":"buynaksk","ternaten":"ternate",
  "terranova":"newfoundland","terre de bas guadeloupe":"terre de bas",
  "territoire de la capitale australienne":"australian capital territory","territorio della capitale australiana":"australian capital territory",
  "terytorium polnocne":"northern territory","tesalya":"thessaly",
  "tetuan":"tetouan","tetzcoco":"texcoco",
  "teverya":"tiberias","texcoco de mora":"texcoco",
  "tgu":"tegucigalpa","tgz":"tuxtla gutierrez",
  "the atl":"atlanta","the big o":"omaha",
  "the bronx":"bronx","the cle":"cleveland",
  "the crescent":"new orleans","the ham":"birmingham",
  "the hub":"boston","the mound":"saint louis",
  "the qc":"charlotte","the rocket":"huntsville",
  "the ville":"louisville","the windy":"chicago",
  "thimpu":"thimphu","thirukonamalai":"trincomalee",
  "thomson falls":"nyahururu","tia juana":"tijuana",
  "tibissah":"tebessa","tiehling":"tieling",
  "tienshui":"tianshui","tignish pei":"tignish",
  "tiharat":"tiaret","tiho":"merida",
  "tij":"tijuana","tikiranajuk":"whale cove",
  "tilimsan":"tlemcen","timbiras ma":"timbiras",
  "timon ma":"timon","timor lorosae":"east timor",
  "tinseltown":"hollywood","tinshuiwai":"tin shui wai",
  "tirhala":"trikala","tiriodh":"tiree",
  "titvan":"tetouan","tiumen":"tyumen",
  "tjianjoer":"cianjur","tjirebon":"cirebon",
  "tlachco":"queretaro","tlacopan":"tacuba",
  "tlaxcala de xicohtencatl":"tlaxcala","tlaxcallan":"tlaxcala",
  "toa alta puerto rico":"toa alta","toa baja puerto rico":"toa baja",
  "togliatti":"tolyatti","toirbheartan":"torridon",
  "toishan":"taishan","tojikiston":"tajikistan",
  "toledo oh":"toledo","tollan":"tula de allende",
  "tollocan":"toluca","tolone":"toulon",
  "toluca de lerdo":"toluca","tongareva cook":"penrhyn",
  "tongdaemun":"dongdaemun","tongsa":"trongsa",
  "tongyong":"tongyeong","toraja north":"north toraja",
  "torreon coahuila":"torreon","torrevella":"torrevieja",
  "toukyou":"tokyo","touliu":"douliu",
  "trablusgarp":"tripoli","trapezunt":"trabzon",
  "treasure cay bahamas":"treasure cay","treffynnon":"holywell",
  "trelew chubut":"trelew","treorci":"treorchy",
  "trichinopoly":"tiruchirappalli","trieszt":"trieste",
  "trinite et tobago":"trinidad and tobago","trivandrum":"thiruvananthapuram",
  "troandin":"trondheim","troth yeddha":"fairbanks",
  "trujillo alto puerto rico":"trujillo alto","truro nova scotia":"truro",
  "truwana":"cape barren","trypolis":"tripoli",
  "tsangchow":"cangzhou","tschita":"chita",
  "tseungkwano":"tseung kwan o","tsingyuen":"qingyuan",
  "tsitsihar":"qiqihaer","tsuenwan":"tsuen wan",
  "tuenmun":"tuen mun","tukholma":"stockholm",
  "tuktuyaaqtuuq":"tuktoyaktuk","tul karem":"tulkarm",
  "tulca":"tulcea","tulcan ecuador":"tulcan",
  "tuleburg":"stockton","tulon":"toulon",
  "tulufan":"turpan","tulwanan":"dipolog",
  "tumu te varovaro":"rarotonga","tungchung":"tung chung",
  "tunghua":"tonghua","tungkang":"donggang",
  "tungkuan":"dongguan","tungkun":"dongguan",
  "tungliao":"tongliao","tungshih":"dongshi",
  "tunisz":"tunis","tunja colombia":"tunja",
  "tunus":"tunis","turijn":"turin",
  "turkiye":"turkey","turkmenia":"turkmenistan",
  "turyn":"turin","tutaenui":"marton",
  "tutera":"tudela","tuxtla gutierrez chiapas":"tuxtla gutierrez",
  "tuzar":"tozeur","uagadugu":"ouagadougou",
  "udorn thani":"udon thani","uijongbu":"uijeongbu",
  "ukpeagvik":"utqiagvik","ulanhad":"chifeng",
  "ulleungdo":"ulleung","umm al qaiwain":"umm al quwain",
  "umm said":"mesaieed","umtata":"mthatha",
  "uniao dos palmares al":"uniao dos palmares","upernavik greenland":"upernavik",
  "upsala":"uppsala","uqsuqtuuq":"gjoa haven",
  "urateppa":"istaravshan","urbano saint ma":"urbano saint",
  "urdun":"jordan","urga":"ulaanbaatar",
  "urizaharra":"penacerrada","urlings antigua":"urlings",
  "urruna":"urrugne","urumchi":"urumqi",
  "urusan":"ulsan","ushuaia tierra fuego":"ushuaia",
  "uskup":"skopje","utreque":"utrecht",
  "utunomiya":"utsunomiya","valenca":"valence",
  "valencie":"valencia","valenthia":"valencia",
  "valhadolide":"valladolid","valladolid yucatan":"valladolid",
  "vancouver british columbia":"vancouver","vancouver washington":"vancouver",
  "varasd":"varazdin","varsava":"warsaw",
  "varsova":"warsaw","varzea grande mato grosso":"varzea grande",
  "vederlax":"virolahti","velas azores":"velas",
  "venecia":"venice","veneza":"venice",
  "vera cruz":"veracruz","victoria british columbia":"victoria",
  "victoria grenada":"victoria","victoria nyanza":"lake victoria",
  "viden":"vienna","viedma rio negro":"viedma",
  "vienni":"vienna","vieques puerto rico":"vieques",
  "vieux fort saint lucia":"vieux fort","villa angela chaco":"villa angela",
  "villa de dolores":"dolores hidalgo","villa de pitic":"hermosillo",
  "villa de saint agustin de laredo":"laredo","villa maria cordoba":"villa maria",
  "villa paso south north":"ciudad juarez","villa rica de la vera cruz":"veracruz",
  "vina south mar chile":"vina south mar","violet crown":"austin",
  "virginia beach va":"virginia beach","vitoria da conquista ba":"vitoria da conquista",
  "vladimirovka":"yuzhno sakhalinsk","vlagyivosztok":"vladivostok",
  "voreia epikrateia":"northern territory","voudapesti":"budapest",
  "vualtjere":"vilhelmina","waichau":"huizhou",
  "waihinga":"martinborough","wajda":"oujda",
  "wargalah":"ouargla","warner robins ga":"warner robins",
  "warren mi":"warren","warwick rhode":"warwick",
  "washoe nevada":"washoe","waterville maine":"waterville",
  "wayalatina":"maria","wazzan":"ouazzane",
  "wenchow":"wenzhou","werona":"verona",
  "west pt falkland":"west pt","westaustralien":"western australia",
  "westpunt curacao":"westpunt","wha ti":"whati",
  "whaingaroa":"raglan","whatcom washington":"whatcom",
  "whitianga o kupa":"whitianga","wilkes barre pa":"wilkes barre",
  "wilkomierz":"ukmerge","wilkowyszki":"vilkaviskis",
  "wilmington delaware":"wilmington","winnebago illinois":"winnebago",
  "wladiwostok":"vladivostok","wladywostok":"vladivostok",
  "woollongong":"wollongong","woonsocket rhode":"woonsocket",
  "woppa":"great keppel","wornie":"varniai",
  "wulumuqi":"urumqi","wyandotte kansas":"wyandotte",
  "xabia":"javea","xalapa de enriquez":"xalapa",
  "xativa":"jativa","xinjiapo":"singapore",
  "xinjie":"new territories","xunaa":"hoonah",
  "y barri":"barry","yaakwdaat":"yakutat",
  "yafa":"jaffa","yakova":"gjakova",
  "yalpanam":"jaffna","yaman":"yemen",
  "yamhill oregon":"yamhill","yamparaez bolivia":"yamparaez",
  "yangchow":"yangzhou","yangchuan":"yangquan",
  "yangpyong":"yangpyeong","yanya":"ioannina",
  "yanze":"janze","yapanaya":"jaffna",
  "yarun":"bribie","yaunde":"yaounde",
  "yavapai arizona":"yavapai","yeg":"edmonton",
  "yekaterinodar":"krasnodar","yencheng":"yancheng",
  "yerba buena":"saint francisco","yergogu":"giurgiu",
  "yezd":"yazd","yingkow":"yingkou",
  "yogya":"yogyakarta","yonchon":"yeoncheon",
  "yongchon":"yeongcheon","yongdok":"yeongdeok",
  "yongdungpo":"yeongdeungpo","yonggwang":"yeonggwang",
  "yongyang":"yeongyang","yopal colombia":"yopal",
  "yu king wan":"discovery bay","yuenlong":"yuen long",
  "yungchow":"yongzhou","yungho":"yonghe",
  "yunnanfu":"kunming","yuzhnaya avstraliya":"south australia",
  "yvr":"vancouver","ywg":"winnipeg",
  "yxe":"saskatoon","yxy":"whitehorse",
  "yyc":"calgary","yyj":"victoria",
  "yzf":"yellowknife","zaculeu":"huehuetenango",
  "zagrab":"zagreb","zahreb":"zagreb",
  "zangoza":"sanguesa","zapadnaya avstraliya":"western australia",
  "zapadni australie":"western australia","zapala neuquen":"zapala",
  "zapotlan el grande":"ciudad guzman","zayla":"zeila",
  "zebu":"cebu","zeelandia":"anping",
  "zhikatse":"shigatse","zhongdian":"shangri la",
  "zih":"zihuatanejo","zihuatanejo guerrero":"zihuatanejo",
  "zistovi":"svishtov","zona metropolitana de guadalajara":"guadalajara",
  /* 第5輪（2026-12-21）：UTC+14→UTC-12 逐時區帶再補，含分數時區；
     各語言羅馬字／歷史名／二三級行政區／都會區郊區／島嶼村落／
     無歧義縮寫與機場碼。同名異地、泛用字、兩字母州省縮寫、
     地理特徵（灣湖河）與都會圈近似不收；邊界嚴格邏輯未動。 */
  "abakwa":"bamenda","abeshe":"abeche",
  "ad dammam":"dammam","ad dawha":"doha",
  "ad diwaniyah":"diwaniyah","adati":"adachi",
  "addis":"addis ababa","adi ugri":"mendefera",
  "adl":"adelaide","afgoi":"afgooye",
  "agbome":"abomey","ags":"aguascalientes",
  "ahmadabad":"ahmedabad","aimeo":"moorea",
  "aix de provenca":"aix en provence","ajaria":"adjara",
  "ajdabiyah":"ajdabiya","akasi":"akashi",
  "akyemfo":"saltpond","al ahmadi":"ahmadi",
  "al amarah":"amarah","al araish":"larache",
  "al ayun":"laayoune","al bulaydah":"blida",
  "al buraymi":"buraimi","al farwaniyah":"farwaniya",
  "al ghardaqah":"hurghada","al hillah":"hillah",
  "al junaynah":"geneina","al khubar":"khobar",
  "al mafraq":"mafraq","al mansurah":"mansoura",
  "al minya":"minya","al mukalla":"mukalla",
  "al qamishli":"qamishli","al rustaq":"rustaq",
  "al seeb":"seeb","al taif":"taif",
  "aleksandrowsk sachalinski":"aleksandrovsk sakhalinsky","aleuten":"aleutian",
  "almati":"almaty","almoloya de juarez":"almoloya",
  "amiskwaciy waskahikan":"edmonton","ammassalik":"tasiilaq",
  "amozoc de mota":"amozoc","an nasiriyah":"nasiriyah",
  "an t srath ban":"strabane","anc":"anchorage",
  "andorra la vieja":"andorra la vella","angra pequena":"luderitz",
  "annabah":"annaba","annaheim":"anaheim",
  "antalia":"antalya","antequera de oaxaca":"oaxaca",
  "antigua y barbuda":"antigua and barbuda","antillas mayores":"greater antilles",
  "antillas menores":"lesser antilles","anuradhapuraya":"anuradhapura",
  "apamama":"abemama","apkhazeti":"abkhazia",
  "apsheron":"absheron","aqrah":"akre",
  "aqtau":"aktau","ar ramadi":"ramadi",
  "ar ramtha":"ramtha","ar riyadh":"riyadh",
  "archipel des australes":"austral","archipielago de revillagigedo":"revillagigedo",
  "aretium":"arezzo","arisan":"alishan",
  "arquipelago de cabo verde":"cape verde","arquipelago de fernando de noronha":"fernando de noronha",
  "arquipelago dos acores":"azores","arsenjew":"arsenyev",
  "artjom":"artem","arvaikher":"arvaikheer",
  "aryana":"ariana","as suwayrah":"essaouira",
  "asculum":"ascoli piceno","ash shalif":"chlef",
  "ashgabad":"ashgabat","asp":"alice springs",
  "assisium":"assisi","assuan":"aswan",
  "atamboea":"atambua","athinai":"athens",
  "atizapan de zaragoza":"atizapan","augusta bagiennorum":"benevagienna",
  "ayeyawady":"ayeyarwady","ayn al arab":"kobani",
  "az zagazig":"zagazig","az zamalik":"zamalek",
  "azad jammu and kashmir":"azad kashmir","badagri":"badagry",
  "badjawa":"bajawa","baie des puants":"green bay",
  "baikalsk":"baykalsk","baile an chaisleain":"ballycastle",
  "bakaw":"bakau","bakhchisaray":"bakhchysarai",
  "balbancha":"new orleans","balqash":"balkhash",
  "bambai":"mumbai","bamiyan":"bamyan",
  "bandal":"bandalungwa","bandarlampung":"bandar lampung",
  "bangasu":"bangassou","banjoewangi":"banyuwangi",
  "bany suwayf":"beni suef","barcelone":"barcelona",
  "barrington galapagos":"saint fe","bas canada":"lower canada",
  "bas saint laurent":"lower saint lawrence","batdambang":"battambang",
  "bau bau":"baubau","bayanhongor":"bayankhongor",
  "bdeota otunwe":"minneapolis","beaga":"belo horizonte",
  "beaufort wes":"beaufort west","bed stuy":"bedford stuyvesant",
  "belaya tserkov":"bila tserkva","beled weyne":"beledweyne",
  "belostok":"bialystok","bendery":"bender",
  "beni ulid":"bani walid","bentol":"bensonville",
  "bfl":"bakersfield","bgi":"bridgetown",
  "bhm":"birmingham","bil":"billings",
  "bindloe galapagos":"marchena","birganj":"birgunj",
  "bis":"bismarck","bklyn":"brooklyn",
  "bli":"bellingham","bne":"brisbane",
  "bonduku":"bondoukou","boorama":"borama",
  "borabora":"bora bora","bos":"boston",
  "brabant septentrional":"north brabant","bracara augusta":"braga",
  "bragmans bluff":"bilwi","breizh":"brittany",
  "brigantia":"braganca","britisch kolumbien":"british columbia",
  "british guiana":"guyana","bruach chluaidh":"clydebank",
  "bs as":"buenos aires","bsb":"bandar seri begawan",
  "btr":"baton rouge","buar":"bouar",
  "buguni":"bougouni","bukowina":"bucovina",
  "bullinah":"ballina","bunkyou":"bunkyo",
  "buri ram":"buriram","buthabuthe":"butha buthe",
  "bvi":"british virgin","bwake":"bouake",
  "bwi":"baltimore","bytown":"ottawa",
  "cairteal dubh":"kirkcaldy","caislean riabhach":"castlereagh",
  "californie":"california","camosun":"victoria",
  "caors":"cahors","carolina south north":"north carolina",
  "carolina south south":"south carolina","carraig ui leighin":"carrigaline",
  "cartagena de indias":"cartagena","cayo hueso":"key west",
  "cbr":"canberra","ccs":"caracas",
  "cdo":"cagayan de oro","ceb":"cebu",
  "cees":"thies","central du quebec":"central quebec",
  "cernauti":"chernivtsi","ceske slezsko":"czech silesia",
  "cetobriga":"setubal","chalchicomula de sesma":"ciudad serdan",
  "chalcis":"chalkida","chalco de diaz covarrubias":"chalco",
  "chc":"christchurch","chembe":"cape maclear",
  "chemeketa":"salem","chiaohsi":"jiaoxi",
  "chiaotou":"qiaotou","chibanga":"tchibanga",
  "chichi":"jiji","chichin":"qijin",
  "chienchin":"qianjin","chieng mai":"chiang mai",
  "chilpancingo de los bravo":"chilpancingo","chinabajul":"huehuetenango",
  "chinampo":"nampo","chingtechen":"jingdezhen",
  "chinhwangtao":"qinhuangdao","cholon":"cho lon",
  "cholponata":"cholpon ata","chongson":"jeongseon",
  "chosebus":"cottbus","christianshaab":"qasigiannguit",
  "christopolis":"monrovia","chuguchak":"tacheng",
  "chui":"chuy","chunan":"zhunan",
  "chunchon":"chuncheon","chungli":"zhongli",
  "chupei":"zhubei","chutung":"zhudong",
  "cidade do natal":"natal","cill droichid":"celbridge",
  "cionn tsaile":"kinsale","cisplatina":"uruguay",
  "citta cospicua":"bormla","citta invicta":"senglea",
  "citta notabile":"mdina","citta vittoriosa":"birgu",
  "ciudad autonoma de buenos aires":"buenos aires","ciudad de los reyes":"lima",
  "ciudad de santiago de los caballeros":"antigua guatemala","ciudadela":"ciutadella",
  "cjs":"ciudad juarez","clt":"charlotte",
  "cns":"cairns","coacalco de berriozabal":"coacalco",
  "coahuila de zaragoza":"coahuila","coit drochaid":"coatbridge",
  "collectivite de saint martin":"saint martin","columbia britanica":"british columbia",
  "commonwealth of puerto rico":"puerto rico","condado de bexar":"bexar",
  "condado de dallas":"dallas","condado de dupage":"dupage",
  "condado de harris":"harris","condado de los angeles":"los angeles",
  "condado de maricopa":"maricopa","condado de saint diego":"saint diego",
  "condado de tarrant":"tarrant","condado de travis":"travis",
  "cox bazar":"coxs bazar","cpr":"casper",
  "ctg":"chattogram","cuautitlan de romero rubio":"cuautitlan",
  "culfa":"julfa","culpepper galapagos":"darwin",
  "curyung":"dillingham","cuu":"chihuahua",
  "cys":"cheyenne","czernihow":"chernihiv",
  "dagden":"hiiumaa","dakota du north":"north dakota",
  "dakota du south":"south dakota","dakota south north":"north dakota",
  "dakota south south":"south dakota","daressalaam":"dar es salaam",
  "darhan":"darkhan","darnitsa":"darnytsia",
  "dashhowuz":"dashoguz","daugpils":"daugavpils",
  "dedeagac":"alexandroupoli","dedugu":"dedougou",
  "dehiwala":"dehiwala mount lavinia","dehra dun":"dehradun",
  "deir az zor":"deir ez zor","dejope":"madison",
  "delhi central":"central delhi","delhi east":"east delhi",
  "delhi north":"north delhi","delhi south":"south delhi",
  "delhi west":"west delhi","derthona":"tortona",
  "deutschbrod":"havlickuv brod","deveny":"devin",
  "dg khan":"dera ghazi khan","di khan":"dera ismail khan",
  "djibouti ville":"djibouti","dki jakarta":"jakarta",
  "dlh":"duluth","doblen":"dobele",
  "dolisi":"dolisie","dolny slask":"lower silesia",
  "dommeldeng":"dommeldange","drw":"darwin",
  "dunacsun":"cunovo","dunapentele":"dunaujvaros",
  "dutch guiana":"suriname","dvo":"davao",
  "dyushambe":"dushanbe","dzantiki heeni":"juneau",
  "east andheri":"andheri east","ebetu":"ebetsu",
  "ecatepec de morelos":"ecatepec","edwinton":"bismarck",
  "egoli":"johannesburg","eigenbrakel":"braine l alleud",
  "eimeo":"moorea","el barrio":"east harlem",
  "elsass":"alsace","elsene":"ixelles",
  "emerita augusta":"merida","emonti":"east london",
  "endeh":"ende","engerau":"petrzalka",
  "english harbor":"english harbour","enkeldoorn":"chivhu",
  "enugwu":"enugu","esasi":"esashi",
  "eskimo pt":"arviat","essexvale":"esigodini",
  "eug":"eugene","evv":"evansville",
  "ewr":"newark","eyup":"eyupsultan",
  "eze":"buenos aires","faesulae":"fiesole",
  "fai":"fairbanks","fakaofu":"fakaofo",
  "farewell bend":"bend","fatuhiva":"fatu hiva",
  "fedala":"mohammedia","felsoor":"oberwart",
  "floripa":"florianopolis","fort street john":"fort saint john",
  "forum livii":"forli","frans guyana":"french guiana",
  "frauenbach":"baia mare","frederiksdal":"narsarmijit",
  "frederikshaab":"paamiut","fritong":"freetown",
  "fsd":"sioux falls","fumban":"foumban",
  "furnes":"veurne","gaalla":"galle",
  "gabs":"gaborone","gaddvik":"haukilahti",
  "gades":"cadiz","gardho":"qardho",
  "garoowe":"garowe","garua":"garoua",
  "gaspesie":"gaspe peninsula","gfk":"grand forks",
  "ghazvin":"qazvin","gianjar":"gianyar",
  "giannena":"ioannina","gibilterra":"gibraltar",
  "gig":"rio de janeiro","gikongoro":"nyamagabe",
  "gjt":"grand junction","glewe":"ouidah",
  "gollel":"lavumisa","gonayiv":"gonaives",
  "goordnada":"pt augusta","gorna dzumaya":"blagoevgrad",
  "gosyogawara":"goshogawara","grandes antilles":"greater antilles",
  "grb":"green bay","gru":"saint paulo",
  "guayana britanica":"guyana","guayana francesa":"french guiana",
  "guayana holandesa":"suriname","guayangareo":"morelia",
  "guiana francesa":"french guiana","gurambilbarra":"townsville",
  "gwader":"gwadar","gyandzha":"ganja",
  "gyeongseong":"seoul","haerbin":"harbin",
  "hall beach":"sanirajak","halychyna":"ukrainian galicia",
  "hamedan":"hamadan","hanmer":"hanmer springs",
  "hanseong":"seoul","hanyang":"seoul",
  "hardwar":"haridwar","harer":"harar",
  "harhorin":"kharkhorin","hatiozi":"hachioji",
  "haut canada":"upper canada","hawmat as suq":"houmt souk",
  "hba":"hobart","hcmc":"ho chi minh",
  "hentiesbaai":"henties bay","hertonas":"herttoniemi",
  "heubude":"stogi","hewler":"erbil",
  "higasiosaka":"higashiosaka","higasiyama":"higashiyama",
  "hinghwa":"putian","hivaoa":"hiva oa",
  "hlaing thar yar":"hlaingtharya","hln":"helena",
  "hlz":"hamilton","hoengsong":"hoengseong",
  "homei":"hemei","homel":"gomel",
  "hongchon":"hongcheon","hosaina":"hosaena",
  "hoshangabad":"narmadapuram","hot springs new mexico":"truth or consequences",
  "hou":"houston","hoyun":"heyuan",
  "hrl":"harlingen","hsiaokang":"xiaogang",
  "hsichih":"xizhi","hsilo":"xiluo",
  "hsinchuang":"xinzhuang","hsingtai":"xingtai",
  "hsinying":"xinying","hsitun":"xitun",
  "hsuchang":"xuchang","hsv":"huntsville",
  "hua phan":"houaphanh","huaco":"waco",
  "huahin":"hua hin","huamanga":"ayacucho",
  "hudaydah":"hodeidah","huixquilucan de degollado":"huixquilucan",
  "hukuyama":"fukuyama","hulhu male":"hulhumale",
  "hunabasi":"funabashi","husimi":"fushimi",
  "huzisawa":"fujisawa","hwachon":"hwacheon",
  "hwangshan":"huangshan","hys":"hays",
  "icel":"mersin","idria":"idrija",
  "igluligaarjuk":"chesterfield inlet","ile de la passion":"clipperton",
  "ile dellesmere":"ellesmere","ile du cap breton":"cape breton",
  "iles aleoutiennes":"aleutian","iles cook":"cook",
  "iles gambier":"gambier","ilha bela":"ilhabela",
  "ilha brava":"brava","ilha das flores":"flores",
  "ilha de fernando de noronha":"fernando de noronha","ilha de marajo":"marajo",
  "ilha de saint antao":"saint antao","ilha de saint jorge":"saint jorge",
  "ilha de saint luzia":"saint luzia","ilha de saint maria":"saint maria",
  "ilha de saint miguel":"saint miguel","ilha de saint nicolau":"saint nicolau",
  "ilha de saint vicente":"saint vicente","ilha do corvo":"corvo",
  "ilha do faial":"faial","ilha do pico":"pico",
  "ilha graciosa":"graciosa","ilha terceira":"terceira",
  "ilhas bermudas":"bermuda","imaqliq":"big diomede",
  "imnizaska":"saint paul","inalik":"little diomede",
  "indefatigable galapagos":"saint cruz","indiana colony":"pasadena",
  "inn sein":"insein","inyanga":"nyanga",
  "iraklion":"heraklion","iri":"iksan",
  "isafjord":"isafjordur","isla de chiloe":"chiloe",
  "isla de culebra":"culebra","isla de curazao":"curacao",
  "isla de galvez":"galveston","isla de pinos":"isle of youth",
  "isla de saint cristobal":"saint kitts","isla de vieques":"vieques",
  "isla grande south maiz":"big corn","isla pequena south maiz":"little corn",
  "isla south encanto":"puerto rico","islas caiman":"cayman",
  "islas granadinas":"grenadines","islas juan fernandez":"juan fernandez",
  "islas turcas y caicos":"turks and caicos","islas virgenes britanicas":"british virgin",
  "islimiye":"sliven","istrouma":"baton rouge",
  "itihara":"ichihara","ito":"hilo",
  "itzcuintlan":"escuintla","ivangrad":"berane",
  "ivc":"invercargill","ivigtut":"ivittuut",
  "izucar de matamoros":"izucar","jacobstadt":"jekabpils",
  "jakarta central":"central jakarta","jakarta east":"east jakarta",
  "jakarta north":"north jakarta","jakarta pusat":"central jakarta",
  "jakarta south":"south jakarta","jakarta west":"west jakarta",
  "jakbar":"west jakarta","jakmel":"jacmel",
  "jakpus":"central jakarta","jaksel":"south jakarta",
  "jaktim":"east jakarta","jakut":"north jakarta",
  "james galapagos":"santiago","jammu kashmir":"jammu and kashmir",
  "janakpurdham":"janakpur","jbail":"byblos",
  "jedda":"jeddah","jelisowo":"yelizovo",
  "jhongli":"zhongli","jirba":"djerba",
  "jizak":"jizzakh","jubbaland":"jubaland",
  "juifang":"ruifang","juisui":"ruisui",
  "julianehaab":"qaqortoq","jundubah":"jendouba",
  "jurbel":"diourbel","kabol":"kabul",
  "kaduqli":"kadugli","kaffa":"feodosia",
  "kagay an":"cagayan de oro","kalaba":"calabar",
  "kalifornien":"california","kanesville":"council bluffs",
  "kangnung":"gangneung","kangshan":"gangshan",
  "kanibadam":"konibodom","kapiri":"kapiri mposhi",
  "kapsukas":"marijampole","karabalta":"kara balta",
  "karfreit":"kobarid","karlkurla":"kalgoorlie",
  "karwin":"karvina","kasala":"kassala",
  "kasiwa":"kashiwa","katima":"katima mulilo",
  "kattaqorgon":"kattakurgan","katusika":"katsushika",
  "kavre":"kavrepalanchok","kawlax":"kaolack",
  "kaysone phomvihane":"savannakhet","kefamenanoe":"kefamenanu",
  "kephissia":"kifisia","kerbala":"karbala",
  "khagrachari":"khagrachhari","khios":"chios",
  "khorat":"nakhon ratchasima","kiachta":"kyakhta",
  "kircaali":"kardzhali","kisalfold":"little hungarian plain",
  "kismarton":"eisenstadt","kissidugu":"kissidougou",
  "kistahpinanihk":"prince albert","kiukiang":"jiujiang",
  "kjipuktuk":"halifax","ko bulawayo":"bulawayo",
  "kohu":"kofu","kolikata":"kolkata",
  "kompong cham":"kampong cham","kompong chhnang":"kampong chhnang",
  "kompong som":"sihanoukville","kompong speu":"kampong speu",
  "kompong thom":"kampong thom","konye urgench":"kunya urgench",
  "korolyov":"korolev","kosigaya":"koshigaya",
  "kota kota":"nkhotakota","koube":"kobe",
  "koutou":"koto","kpk":"khyber pakhtunkhwa",
  "kracheh":"kratie","krkonose":"giant mountains",
  "krong battambang":"battambang","krong bavet":"bavet",
  "krong kampot":"kampot","krong kep":"kep",
  "krong pailin":"pailin","krong poipet":"poipet",
  "krong siem reap":"siem reap","krotingen":"kretinga",
  "krungthep":"bangkok","krusenstern":"little diomede",
  "ktaqmkuk":"newfoundland","kudugu":"koudougou",
  "kueishan":"guishan","kuki airani":"cook",
  "kumra":"koumra","kumul":"hami",
  "kurasiki":"kurashiki","kuratawhiti":"greytown",
  "kurunagala":"kurunegala","kusiro":"kushiro",
  "kustendje":"constanta","kusti":"kosti",
  "kutiala":"koutiala","kutonu":"cotonou",
  "kuybyshev":"samara","kwajok":"kuajok",
  "kweilin":"guilin","kyklades":"cyclades",
  "kyzyl kiya":"kyzyl kyya","la barbade":"barbados",
  "la baye":"green bay","la dominique":"dominica",
  "la nouvelle orleans":"new orleans","la petite roche":"little rock",
  "lacedaemon":"sparta","lagosta":"lastovo",
  "lahor":"lahore","lake harbour":"kimmirut",
  "lakhnau":"lucknow","las vegas new mexico":"las vegas",
  "lattakia":"latakia","laurentides":"laurentians",
  "lausitz":"lusatia","lbb":"lubbock",
  "leribe":"hlotse","lerma de villada":"lerma",
  "lesina":"hvar","lft":"lafayette",
  "lheidli tenneh":"prince george","liangchow":"wuwei",
  "lichtenau":"alluitsup paa","licoma":"likoma",
  "lih":"lihue","likiang":"lijiang",
  "linko":"linkou","linkville":"klamath falls",
  "little quemoy":"lieyu","liuchow":"liuzhou",
  "liulin":"lyulin","lmm":"los mochis",
  "lnk":"lincoln","lokseumawe":"lhokseumawe",
  "losanna":"lausanne","louisiane":"louisiana",
  "lrd":"laredo","luangprabang":"luang prabang",
  "lucus augusti":"lugo","lugang":"lukang",
  "lugdunum":"lyon","lugosch":"lugoj",
  "luisiana":"louisiana","lungtan":"longtan",
  "lungyen":"longyan","mae klong":"samut songkhram",
  "maebasi":"maebashi","mafeking":"mahikeng",
  "magallon":"moises padilla","magandjin":"brisbane",
  "maha nuwara":"kandy","mahachai":"samut sakhon",
  "maharastra":"maharashtra","mahnawaukee":"milwaukee",
  "maigh chromtha":"macroom","makung":"magong",
  "maladzechna":"molodechno","malopolska":"lesser poland",
  "mandalgobi":"mandalgovi","mandji":"pt gentil",
  "mangaung":"bloemfontein","manhattan kansas":"manhattan",
  "mansuri":"mussoorie","maoemere":"maumere",
  "marapikurrinya":"pt hedland","marburg an der drau":"maribor",
  "mardakert":"aghdara","mardel":"mar south plata",
  "marua":"maroua","masenta":"macenta",
  "mashad":"mashhad","mata ki te rangi":"easter",
  "matautu":"mata utu","mathuata":"macuata",
  "matou":"madou","matrah":"mutrah",
  "mattakkalappu":"batticaloa","mattby":"matinkyla",
  "matudo":"matsudo","matue":"matsue",
  "matumae":"matsumae","maulvi bazar":"moulvibazar",
  "maurua":"maupiti","mbaki":"mbaiki",
  "mbakke":"mbacke","mbengga":"beqa",
  "mco":"orlando","mediasch":"medias",
  "mediolanum":"milan","melb":"melbourne",
  "messines":"mesen","mfe":"mcallen",
  "mia":"miami","miami oklahoma":"miami",
  "michoacan de ocampo":"michoacan","mingechevir":"mingachevir",
  "minhsiung":"minxiong","mirnyj":"mirny",
  "misaskwatomina":"saskatoon","misipi":"mississippi",
  "misuri":"missouri","mkh":"nuku hiva",
  "mkk":"kaunaka kai","mlanje":"mulanje",
  "mobay":"montego bay","mohale hoek":"mohales hoek",
  "mohkinstsis":"calgary","montecarlo":"monte carlo",
  "montpeller":"montpellier","motupohue":"bluff",
  "mowming":"maoming","moyeni":"quthing",
  "moz":"moorea","mso":"missoula",
  "mueang chiang mai":"chiang mai","mueang khon kaen":"khon kaen",
  "mueang nakhon ratchasima":"nakhon ratchasima","mueang nakhon si thammarat":"nakhon si thammarat",
  "mueang phuket":"phuket","mueang rayong":"rayong",
  "mueang songkhla":"songkhla","mueang surat thani":"surat thani",
  "mueang udon thani":"udon thani","muila":"mouila",
  "mundu":"moundou","munkatsch":"mukachevo",
  "mvd":"montevideo","nabatiyeh":"nabatieh",
  "nachodka":"nakhodka","nagymihaly":"michalovce",
  "namyangchu":"namyangju","nantzu":"nanzi",
  "narainganj":"narayanganj","narborough galapagos":"fernandina",
  "nas na riogh":"naas","nasca":"nazca",
  "naucalpan de juarez":"naucalpan","ndg":"notre dame de grace",
  "ndreketi":"dreketi","nederlands caribisch gebied":"caribbean netherlands",
  "nederlands guyana":"suriname","nerjungri":"neryungri",
  "nertschinsk":"nerchinsk","nesseldorf":"koprivnice",
  "neumexiko":"new mexico","new bombay":"navi mumbai",
  "new york alki":"seattle","nieuport":"nieuwpoort",
  "nieves":"nevis","nikolainkaupunki":"vaasa",
  "nikolajewsk na amure":"nikolayevsk on amur","nimroz":"nimruz",
  "ningteh":"ningde","nischneudinsk":"nizhneudinsk",
  "nisinomiya":"nishinomiya","nizhni novgorod":"nizhny novgorod",
  "nkhatabay":"nkhata bay","nkran":"accra",
  "noboribetu":"noboribetsu","nolibs":"northern liberties",
  "norddakota":"north dakota","nordfriesland":"north frisia",
  "nordproven":"kangersuatsiaq","nordwest territorien":"northwest territories",
  "north du quebec":"northern quebec","nosiro":"noshiro",
  "nossi be":"nosy be","nouveau mexique":"new mexico",
  "nova lamego":"gabu","novi beograd":"new belgrade",
  "nowa wilejka":"naujoji vilnia","nsn":"nelson",
  "ntl":"newcastle","nuadibu":"nouadhibou",
  "nuatja":"notse","nuestra senora de la concepcion de comayagua":"comayagua",
  "nuestra senora de la paz":"la paz","nuestra senora de los zacatecas":"zacatecas",
  "nueva escocia":"nova scotia","nueva granada":"new granada",
  "nueva inglaterra":"new england","nueva jersey":"new jersey",
  "nueva orleans":"new orleans","nueva york":"new york",
  "nuevo hampshire":"new hampshire","nuevo mexico":"new mexico",
  "nukualofa":"nuku alofa","nukuhiva":"nuku hiva",
  "nyasvizh":"nesvizh","obx":"outer banks",
  "ochotsk":"okhotsk","odessos":"varna",
  "odiene":"odienne","odupongkpehe":"kasoa",
  "oecussi":"oecusse","ofo":"ufa",
  "ogd":"ogden","ohra":"orunia",
  "ojmjakon":"oymyakon","okap":"cap haitien",
  "okusiri":"okushiri","olafsfjord":"olafsfjordur",
  "oma":"omaha","ongola":"yaounde",
  "onicha":"onitsha","onigamiinsing":"duluth",
  "ool":"gold coast","oota":"ota",
  "orvidek":"burgenland","otaheite":"tahiti",
  "otu":"otsu","oudar meanchey":"oddar meanchey",
  "pa an":"hpa an","pagan":"bagan",
  "pakhoi":"beihai","paktiya":"paktia",
  "pakxe":"pakse","palangkaraya":"palangka raya",
  "palime":"kpalime","panormus":"palermo",
  "pante makasar":"pante macassar","paochi":"baoji",
  "papaioea":"palmerston north","papantla de olarte":"papantla",
  "parawai":"thames","paris texas":"paris",
  "paumotu":"tuamotu","pearl lagoon":"laguna de perlas",
  "pecuh":"pecs","peini":"punta gorda",
  "peiteus":"poitiers","peitun":"beitun",
  "pelly bay":"kugaaruk","perusia":"perugia",
  "petites antilles":"lesser antilles","petyonvil":"petion ville",
  "pewek":"pevek","phan rang":"phan rang thap cham",
  "phangnga":"phang nga","phl":"philadelphia",
  "phnompenh":"phnom penh","phnum penh":"phnom penh",
  "pih":"pocatello","pile o bones":"regina",
  "pingjhen":"pingzhen","pishpek":"bishkek",
  "pistian":"piestany","pistorium":"pistoia",
  "placentia":"placencia","pnom penh":"phnom penh",
  "pokhara lekhnath":"pokhara","pomberuk":"murray bridge",
  "pomorze":"pomerania","pongso no tao":"lanyu",
  "populonia":"piombino","porapora":"bora bora",
  "porlwi":"pt louis","porto amboim":"gabela",
  "potoprens":"pt au prince","poza rica de hidalgo":"poza rica",
  "pozsonypuspoki":"podunajske biskupice","ppg":"pago pago",
  "pps":"puerto princesa","presidio de saint pedro de la conquista south pitic":"hermosillo",
  "presporok":"bratislava","prowidenija":"provideniya",
  "pt francqui":"ilebo","puerto caballos":"saint pedro sula",
  "punu":"puno","putai":"budai",
  "putzu":"puzi","pvu":"provo",
  "pyongchang":"pyeongchang","qaseem":"qassim",
  "qazan":"kazan","qikiqtaaluk":"baffin",
  "qikiqtagruk":"kotzebue","qosqo":"cusco",
  "qusqu":"cusco","rathnapura":"ratnapura",
  "ratmanov":"big diomede","rattanakiri":"ratanakiri",
  "rawson chubut":"rawson","rayyan":"al rayyan",
  "real de minas de pachuca":"pachuca","redoubt saint dionysius":"wrangell",
  "rejkjavik":"reykjavik","repiblik dayiti":"haiti",
  "rfp":"raiatea","rheinland":"rhineland",
  "richardsbaai":"richards bay","rio benito":"mbini",
  "rodbergen":"punavuori","roeteng":"ruteng",
  "rothomagus":"rouen","rst":"rochester",
  "rtb":"roatan","rudnyy":"rudny",
  "rumbik":"rumbek","runevig":"runavik",
  "ryongin":"yongin","saamis":"medicine hat",
  "sabaikalsk":"zabaykalsk","sabhah":"sabha",
  "saint ana de los rios de cuenca":"cuenca","saint andrea":"szentendre",
  "saint antonio de bejar":"saint antonio","saint barth":"saint barthelemy",
  "saint bartolome":"saint barthelemy","saint buenaventura":"ventura",
  "saint cristobal y nieves":"saint kitts and nevis","saint domingo de coban":"coban",
  "saint domingo de guzman":"saint domingo","saint fe de bogota":"bogota",
  "saint felipe de neri de alburquerque":"albuquerque","saint felipe el real de chihuahua":"chihuahua",
  "saint francisco de campeche":"campeche","saint francisco de quito":"quito",
  "saint gillis":"saint gilles","saint jean de terre neuve":"saint johns",
  "saint jose de costa rica":"saint jose","saint juan bautista de villahermosa":"villahermosa",
  "saint lambrechts woluwe":"woluwe saint lambert","saint miguel de la frontera":"saint miguel",
  "saint paul harbor":"kodiak","saint pierre miquelon":"saint pierre and miquelon",
  "saint salvador do congo":"mbanza kongo","saint vicente y las granadinas":"saint vincent and the grenadines",
  "sajansk":"sayansk","salah al din":"saladin",
  "salvador da bahia":"salvador","samoa amerika":"american samoa",
  "sanhsia":"sanxia","santi quaranta":"sarande",
  "santiago de cali":"cali","santiago de cartago":"cartago",
  "santiago de granada":"granada","santiago de leon de caracas":"caracas",
  "santiago de los caballeros de guatemala":"antigua guatemala","santiago de los caballeros de leon":"leon",
  "santiago de queretaro":"queretaro","sas nagar":"mohali",
  "savanakhet":"savannakhet","sayda":"sidon",
  "sba":"saint barbara","scalabis":"santarem",
  "schaulen":"siauliai","schelechow":"shelekhov",
  "scl":"santiago","sdq":"saint domingo",
  "segu":"segou","seishin":"chongjin",
  "seja":"zeya","selibe phikwe":"selebi phikwe",
  "selukwe":"shurugwi","semei":"semey",
  "sen mak":"saint marc","sere kaniye":"ras al ayn",
  "serei saophoan":"sisophon","sewerobaikalsk":"severobaykalsk",
  "seydisfjord":"seydisfjordur","sgf":"springfield",
  "shandi":"shendi","shanmei":"shanwei",
  "shariin":"sariwon","sharja":"sharjah",
  "shemakha":"shamakhi","shinqit":"chinguetti",
  "shiuhing":"zhaoqing","shouf":"chouf",
  "shtaxheen":"wrangell","shv":"shreveport",
  "shwe pyi thar":"shwepyithar","siantar":"pematang siantar",
  "sibbo":"sipoo","siem riep":"siem reap",
  "siemreap":"siem reap","siglufjord":"siglufjordur",
  "sijhih":"xizhi","sik ooh kotok":"lethbridge",
  "silemani":"sulaymaniyah","singaradja":"singaraja",
  "sirt":"sirte","sissek":"sisak",
  "sistan baluchestan":"sistan and baluchestan","sju":"saint juan",
  "sna":"saint ana","snuneymuxw":"nanaimo",
  "soekarnopura":"jayapura","sogd":"sughd",
  "south stromfjord":"kangerlussuaq","southie":"south boston",
  "sowetskaja gawan":"sovetskaya gavan","spi":"springfield",
  "spoletium":"spoleto","sri jayawardenapura kotte":"sri jayawardenepura kotte",
  "sriracha":"si racha","stajerska":"styria",
  "stambul":"istanbul","stann creek":"dangriga",
  "stegi":"siteki","stein in krain":"kamnik",
  "struisbaai":"struis bay","stuchka":"aizkraukle",
  "suddakota":"south dakota","sudero":"suduroy",
  "suifu":"yibin","sumiyosi":"sumiyoshi",
  "sunny coast":"sunshine coast","suroboyo":"surabaya",
  "svetlahorsk":"svetlogorsk","swakop":"swakopmund",
  "swartmodder":"keetmanshoop","sweida":"suwayda",
  "swobodny":"svobodny","syonan":"singapore",
  "szatmar nemeti":"satu mare","tabarqah":"tabarka",
  "tachia":"dajia","tadjourah":"tadjoura",
  "taishet":"tayshet","taisyo":"taisho",
  "taiyuen":"taiyuan","takapo":"lake tekapo",
  "takatuski":"takatsuki","takyiman":"techiman",
  "taldy korgan":"taldykorgan","tallina":"tallinn",
  "tamali":"tamale","tamanghasset":"tamanrasset",
  "tamizh nadu":"tamil nadu","tangerang south":"south tangerang",
  "tangsel":"south tangerang","tanjungpinang":"tanjung pinang",
  "tantah":"tanta","tantzu":"tanzi",
  "taoro":"la orotava","taratahi":"carterton",
  "tarbatu":"tartu","tarentum":"taranto",
  "tarhunah":"tarhuna","tarraco":"tarragona",
  "tarudant":"taroudant","tchiowa":"cabinda",
  "te awahou":"foxton","te huihui":"havelock",
  "te oha a maru":"oamaru","te pito o te henua":"easter",
  "te tai o poutini":"west coast","tecali de herrera":"tecali",
  "tecamac de felipe villanueva":"tecamac","tejas":"texas",
  "tellicherry":"thalassery","telshe":"telsiai",
  "temasek":"singapore","temeschwar":"timisoara",
  "tenesi":"tennessee","tengeej":"rufisque",
  "tennouzi":"tennoji","teodo":"tivat",
  "termonde":"dendermonde","territorios south noroeste":"northwest territories",
  "thang long":"hanoi","the alice":"alice springs",
  "the gong":"wollongong","thebacha":"fort smith",
  "theodosia":"feodosia","thera":"santorini",
  "thithia":"cicia","thonburi":"thon buri",
  "thoune":"thun","thubbo":"dubbo",
  "tierra south fuego antartida east islas south atlantico south":"tierra south fuego","tigwav":"petit goave",
  "titose":"chitose","titwan":"tetouan",
  "tiyoda":"chiyoda","tizi wuzzu":"tizi ouzou",
  "tkemlups":"kamloops","tlalnepantla de baz":"tlalnepantla",
  "tlc":"toluca","toliary":"toliara",
  "tosima":"toshima","toti":"amanzimtoti",
  "tounan":"dounan","toyohara":"yuzhno sakhalinsk",
  "toyohasi":"toyohashi","tp can tho":"can tho",
  "tp da nang":"da nang","tp ha noi":"hanoi",
  "tp hai phong":"haiphong","tp ho chi minh":"ho chi minh",
  "tp hue":"hue","tphcm":"ho chi minh",
  "trc":"torreon","trg":"tauranga",
  "trinidad y tobago":"trinidad and tobago","trochek":"dawson",
  "tsaotun":"caotun","tschenstochau":"czestochowa",
  "tscheremchowo":"cheremkhovo","tscherski":"chersky",
  "tselxweyeqw":"chilliwack","tsining":"jining",
  "tskaltubo":"tsqaltubo","tsoying":"zuoying",
  "tsv":"townsville","tugaru":"tsugaru",
  "tul":"tulsa","tulcha":"tulcea",
  "tultitlan de mariano escobedo":"tultitlan","tumasik":"singapore",
  "tumbutu":"timbuktu","turkistan":"turkestan",
  "turques et caiques":"turks and caicos","tus":"tucson",
  "twf":"twin falls","tyuuou":"chuo",
  "tzapopan":"zapopan","uahuka":"ua huka",
  "uapou":"ua pou","udomxai":"oudomxay",
  "ues":"upper east side","ugiuvak":"king island",
  "uio":"quito","ukhahlamba":"drakensberg",
  "ulanchab":"ulanqab","ulay":"wulai",
  "uliastay":"uliastai","umanaq":"ummannaq",
  "umgungundlovu":"pietermaritzburg","umm hajar":"oum hadjer",
  "undalup":"busselton","undurkhaan":"chinggis",
  "upaon acu":"saint luis","uporu":"tahaa",
  "ura tyube":"istaravshan","ussolje sibirskoje":"usolye sibirskoye",
  "ussurijsk":"ussuriysk","uws":"upper west side",
  "vaileka":"rakiraki","valladolid de michoacan":"morelia",
  "van diemens land":"tasmania","vecriga":"old riga",
  "verny":"almaty","vesontio":"besancon",
  "vestmanhavn":"vestmanna","vestmannaoerne":"vestmannaeyjar",
  "vieng chan":"vientiane","vieux montreal":"old montreal",
  "villa de antequera":"oaxaca","villa de guadiana":"durango",
  "villa de jerez de la frontera de choluteca":"choluteca","villa de nuestra senora de la asuncion de las aguas calientes":"aguascalientes",
  "villa de saint miguel de tegucigalpa":"tegucigalpa","villa de saint pedro de puerto caballos":"saint pedro sula",
  "villa de saint salvador":"saint salvador","villa de santiago de managua":"managua",
  "villa de santiago south saltillo":"saltillo","villa nueva de la boca south monte":"saint jose",
  "vilne":"vilnius","vimaranes":"guimaraes",
  "virginia occidental":"west virginia","vitsebsk":"vitebsk",
  "voroshilovgrad":"luhansk","vsa":"villahermosa",
  "waasten":"warneton","wadi suf":"el oued",
  "wahiguya":"ouahigouya","waingapoe":"waingapu",
  "waitu kubuli":"dominica","wajdah":"oujda",
  "wakrah":"al wakrah","walata":"oualata",
  "wangdue":"wangdue phodrang","wankayu":"huancayo",
  "wanuku":"huanuco","warmia":"ermland",
  "waskasoo seepee":"red deer","watlings":"saint salvador",
  "waymburr":"cooktown","weihaiwei":"weihai",
  "weihsien":"weifang","wenman galapagos":"wolf",
  "werchojansk":"verkhoyansk","weso":"ouesso",
  "west andheri":"andheri west","west bandra":"bandra west",
  "whakaahurangi":"stratford","wiinibiigong":"winnipeg",
  "willmore":"long beach","wlg":"wellington",
  "wonchu":"wonju","wooditjup":"margaret river",
  "wudersch":"budaors","xaignabouli":"xayaboury",
  "xiva":"khiva","xna":"fayetteville",
  "xuddur":"hudur","yamchow":"qinzhou",
  "yanbolu":"yambol","yanbu al bahr":"yanbu",
  "yazhpanam":"jaffna","yekaterinoslav":"dnipro",
  "yenping":"nanping","yessentuki":"essentuki",
  "yeungkong":"yangjiang","yevlax":"yevlakh",
  "yingko":"yingge","ylw":"kelowna",
  "ymm":"fort mcmurray","yongwol":"yeongwol",
  "yql":"lethbridge","yqr":"regina",
  "yuehyang":"yueyang","yuklam":"yulin",
  "yul":"montreal","yungkang":"yongkang",
  "yurihonzyo":"yurihonjo","yxs":"prince george",
  "yxx":"abbotsford","yyt":"saint johns",
  "yyz":"toronto","zac":"zacatecas",
  "zacinto":"zakynthos","zahleh":"zahle",
  "zaly":"nzerekore","zazzau":"zaria",
  "zeebruges":"zeebrugge","ziemia lubuska":"lubusz",
  "zips":"spis","zlitan":"zliten",
  "zqn":"queenstown","zufar":"dhofar",
  "zumpango de ocampo":"zumpango","zwara":"zuwara",
  /* 第6輪（2026-12-21）：更細的區／郊區／鄰里／三級行政區／
     島嶼村落／歷史與當地名／羅馬字變體，UTC+14→-12 逐帶。
     限定名→裸名（Paddington Sydney→Paddington 類）不收：
     子字串比對本來就配得到，裸名反而易跟同名異地誤配。 */
  "abbazia croatia":"opatija","aberafan":"pt talbot",
  "abercon":"mbala","aberfal":"falmouth",
  "abermaw":"barmouth","abu kebir":"abu kabir",
  "abu kir":"abu qir","abu qurqas":"abu qorqas",
  "abu simbal":"abu simbel","abu slim":"abu salim",
  "aci riali":"acireale","acuna coahuila":"ciudad acuna",
  "ad dabbah":"dabba","ad darb al ahmar":"darb el ahmar",
  "adlerberg budapest":"sashegy","adlershorst":"orlowo",
  "aelvsjoe":"alvsjo","affreville":"khemis miliana",
  "aftab nagar":"aftabnagar","aggelby":"ogeli",
  "ah kin pech":"campeche","ahuilizapan":"orizaba",
  "ain sbaa":"ain sebaa","airport dhaka":"dhaka airport",
  "ait":"aitutaki",
  "akbar shah":"akbarshah","akhangaran":"angren",
  "akj":"asahikawa","al ajami":"agami",
  "al ajuzah":"agouza","al amriyah":"amreya",
  "al anfushi":"anfoushi","al azbakiyah":"azbakeya",
  "al bahariyah":"bahariya","al burayqah":"brega",
  "al damazin":"ed damazin","al damer":"ed damer",
  "al duqqi":"dokki","al farafrah":"farafra",
  "al fasher":"el fasher","al gadaref":"gedaref",
  "al hajj yusuf":"haj yousif","al haram":"el haram",
  "al juna":"el gouna","al khums libya":"khoms",
  "al mandarah":"mandara","al manshiyah":"mansheya",
  "al marg":"el marg","al qahira al jadida":"new cairo",
  "al qarbulli":"garabulli","al rawda":"roda",
  "al suyuf":"syouf","al zamalik":"zamalek",
  "al zaytun":"zeitoun","alayor":"alaior",
  "alburquerque":"albuquerque","alcazarseguer":"ksar seghir",
  "aleksota":"aleksotas","alguer":"alghero",
  "algund":"lagundo","allen ikeja":"allen avenue",
  "almazar":"olmazor","alt ofen":"obuda",
  "alt pebalg":"vecpiebalga","am maedara":"haidra",
  "aman zimtoti":"amanzimtoti","ambelokipi":"ampelokipoi",
  "amsterdam southeast":"amsterdam zuidoost","an alre":"auray",
  "an caislean nua":"newcastle","an leargaidh":"largs",
  "an t sron reamhar":"stranraer","an tairbeart":"tarbert",
  "an tiur":"newry","an truthail":"troon",
  "anadoluhisari":"anadolu hisari","ancienne medina casablanca":"old medina",
  "anderson bay":"andersons bay","andheriwest":"andheri west",
  "angelopolis":"puebla","angmokio":"ang mo kio",
  "ankiniz":"ancenis","annanagar":"anna nagar",
  "annau":"anev","ano syra":"ano syros",
  "antivari":"bar","antofa":"antofagasta",
  "antokol":"antakalnis","aoste":"aosta",
  "api vanuatu":"epi","apkujong":"apgujeong",
  "apleichau":"ap lei chau","appelskea":"appelscha",
  "aqiq":"al aqiq","ar baol":"la baule",
  "aradipou":"aradippou","aran bidgol":"aran va bidgol",
  "arasiyama":"arashiyama","arbaminch":"arba minch",
  "arctic red river":"tsiigehtchic","ard rosan":"ardrossan",
  "ardiya":"al ardiya","argelers":"argeles",
  "arhanes":"archanes","aristanis":"oristano",
  "armadal":"armadale","arment":"armant",
  "artem primorsky":"artyom","arugambay":"arugam bay",
  "asfi":"safi","ash sharabiyah":"sharabiya",
  "ash shatibi":"shatby","ash shuruq":"shorouk",
  "astaneh ashrafiyeh":"astaneh ye ashrafiyeh","astrabad":"gorgan",
  "at tabqah":"tabqa","at tur":"el tor",
  "atapu":"attapeu","atbarah":"atbara",
  "ath an ghainimh":"sandyford","au kang":"hougang",
  "auber":"aubervilliers","auezovsky":"auezov",
  "aungmyaythazan":"aungmyethazan","auq":"atuona",
  "aurigny":"alderney","auwinkel budapest":"zugliget",
  "ava":"inwa","avlonas":"vlore",
  "avv":"avalon","awamiyah":"al awamiyah",
  "awaza":"avaza","awil":"aweil",
  "ayer hitam":"air itam","ayia marinouda":"saint marinouda",
  "ayia napa":"saint napa","ayia paraskevi":"saint paraskevi",
  "ayioi anargyroi":"saint anargyroi","ayq":"yulara",
  "b baria":"brahmanbaria","bab ash shariyah":"bab el sharia",
  "babanusa":"babanousa","bactuliem":"north tu liem",
  "baf cyprus":"paphos","bagahangai":"bagakhangai",
  "baganur":"baganuur","bagh a chaisteil":"castlebay",
  "bahaddar hat":"bahaddarhat","bahri sudan":"khartoum north",
  "baile a mhanaich":"balivanich","baile an chollaigh":"ballincollig",
  "baile bhoid":"rothesay","baile brigin":"balbriggan",
  "baile munna":"ballymun","baile na faiche":"ballynafeigh",
  "baile nua na harda":"newtownards","baile phib":"phibsborough",
  "bak kok":"north pt","balanbanya":"balan",
  "baljuvan":"baljuvon","balley chashtal":"castletown",
  "balovale":"zambezi","bancroft":"chililabombwe",
  "bandarabbas":"bandar abbas","bandarseribegawan":"bandar seri begawan",
  "bandjarbaroe":"banjarbaru","bandjarmasin":"banjarmasin",
  "bandoeng kidoel":"bandung kidul","bandoeng koelon":"bandung kulon",
  "bandoeng wetan":"bandung wetan","bandrawest":"bandra west",
  "banghazi libya":"benghazi","bangna":"bang na",
  "banjaluka":"banja luka",
  "banjarahills":"banjara hills","bankia":"bankya",
  "banolas":"banyoles","banteaymeanchey":"banteay meanchey",
  "bardibash":"bardibas","bareq":"bariq",
  "barkah":"barka","barot":"baraolt",
  "barrackpur":"barrackpore","bartfa":"bardejov",
  "bashkhali":"banshkhali","batu feringgi":"batu ferringhi",
  "bayanzurh":"bayanzurkh","bazaar tehran":"tehran bazaar",
  "bbd bagh":"binoy badal dinesh bagh","bci":"barcaldine",
  "bdb":"bundaberg","bde ota otunwe":"minneapolis",
  "beach papamoa":"papamoa beach","begecs":"begec",
  "bejar":"saint antonio","bekasiselatan":"bekasi south",
  "bekasitimur":"bekasi east","bekasiutara":"bekasi north",
  "belawan":"medan belawan","bella airosa":"pachuca",
  "ben ashour":"ben ashur","benguerir":"ben guerir",
  "benzert":"bizerte","berghall":"kallio",
  "berlin central":"berlin mitte","bescanuova":"baska",
  "bgayet":"bejaia","bgc":"bonifacio global",
  "bhotahiti":"bhotahity","big easy":"new orleans",
  "bigwavebay":"big wave bay","bilsen":"bilzen",
  "binha":"benha","bir al abd":"bir el abd",
  "birak":"brak","birinchi may":"pervomaysky",
  "birtamode":"birtamod","bistrica sofia":"bistritsa",
  "biwmares":"beaumaris","biyanibazar":"beanibazar",
  "bjx":"leon","bki":"kota kinabalu",
  "bleiberg belgium":"plombieres","blocksberg":"gellerthegy",
  "blumenau brasov":"blumana","bo jador":"boujdour",
  "bogorselatan":"bogor south","bogortengah":"bogor central",
  "bogortimur":"bogor east","bogorutara":"bogor north",
  "bohnitz":"bohnice","boi":"boise",
  "boiana":"boyana","bojnurd":"bojnord",
  "bolga":"bolgatanga","bolshoi kamen":"bolshoy kamen",
  "bone algeria":"annaba","boondheere":"bondhere",
  "borgarfjordur east":"borgarfjordur eystri","borispol":"boryspil",
  "borschagovka":"borshchahivka","borszek":"borsec",
  "bosher":"bawshar","bosna saray":"sarajevo",
  "bostandyksky":"bostandyk","bosundhara":"bashundhara",
  "bosvenegh":"bodmin","botahtaung":"botataung",
  "boudha":"bouddha","boujaad":"bejaad",
  "boulkly":"bolkly","bousaada":"bou saada",
  "breadhaig":"brodick","bredow szczecin":"drzetowo",
  "brickaville":"vohibinany","brickfield":"brickfields",
  "brisvegas":"brisbane","brixen":"bressanone",
  "broenshoej husum":"bronshoj husum","bruneck":"brunico",
  "buah batu":"buahbatu","bubentsch":"bubenec",
  "budejovice":"budweis","budysin":"bautzen",
  "buie":"buje","bukamal":"abu kamal",
  "bukayriyah":"al bukayriyah","bukitmerah":"bukit merah",
  "bukitpanjang":"bukit panjang","bulaq al dakrur":"boulaq el dakrour",
  "bumehen":"boumehen","buonmethuot":"buon ma thuot",
  "buqayq":"abqaiq","bur fuad":"pt fuad",
  "bureeram":"buriram","burg al arab":"borg el arab",
  "burque":"albuquerque","butawal":"butwal",
  "buzmein":"buzmeyin","bxu":"butuan",
  "cabrach":"cabra","caislean nua thiar":"newcastle west",
  "cantonment dhaka":"dhaka cantonment","cantonment lahore":"lahore cantonment",
  "cantonment multan":"multan cantonment","cantonment peshawar":"peshawar cantonment",
  "cantonment quetta":"quetta cantonment","cantonment rawalpindi":"rawalpindi cantonment",
  "cantonment sialkot":"sialkot cantonment","caol acain":"kyleakin",
  "cap juby":"tarfaya","cape comorin":"kanyakumari",
  "caporetto":"kobarid","capsa":"gafsa",
  "carlowitz":"karlowice","carthago":"carthage",
  "casteddu":"cagliari","castlecrag":"castle crag",
  "castrugiuvanni":"enna","causewaybay":"causeway bay",
  "ceann loch chille chiarain":"campbeltown","ceann loch gilb":"lochgilphead",
  "cebel":"dzhebel","celovec":"klagenfurt",
  "central copenhagen":"indre by","central habana":"central havana",
  "central tallinn":"kesklinn","cercina":"kerkennah",
  "cg road":"chimanbhai patel road","cgo":"zhengzhou",
  "cgq":"changchun","cgy":"cagayan de oro",
  "chadyr lunga":"ceadir lunga","chagalchi":"jagalchi",
  "chalcedon":"kadikoy","chanayetharzan":"chanayethazan",
  "chandgao":"chandgaon","changchiu":"zhangqiu",
  "chantaburi":"chanthaburi","chanthabouly":"chanthabuly",
  "chaouen":"chefchaouen","chattala":"chattogram",
  "chavakacheri":"chavakachcheri","chbar ampou":"chbar ampov",
  "chengkung":"chenggong","chengpei":"chengbei",
  "chengtung":"chengdong","chervonohrad":"sheptytskyi",
  "cheungchau":"cheung chau","cheungshawan":"cheung sha wan",
  "chiangchun":"jiangjun","chianghan":"jianghan",
  "chientang":"qiantang","chientsaoping":"jiancaoping",
  "chienyeh":"jianye","chilanzar":"chilonzor",
  "chilonzorsky":"chilonzor","chimei":"jimei",
  "chimo":"jimo","chinatown yokohama":"yokohama chinatown",
  "chinchiang":"jinjiang","chinfeng":"jinfeng",
  "chingchen":"qingzhen","chingeltey":"chingeltei",
  "chinghsiu":"qingxiu","chingpu":"qingpu",
  "chingshan":"qingshan","chinnan":"jinnan",
  "chinshan":"jinshan","chinyuan":"jinyuan",
  "chirakchi":"chiroqchi","chiungshan":"qiongshan",
  "chlorakas":"chloraka","choachukang":"choa chu kang",
  "chochon":"jocheon","choihung":"choi hung",
  "chora sfakion":"sfakia","chowkit":"chow kit",
  "chozebuz":"cottbus","christinenstadt":"krisztinavaros",
  "chrouy changvar":"chroy changvar","chukarica":"cukarica",
  "chukson":"tucson","chungchou":"chongzhou",
  "chungmun":"jungmun","chungwon":"jungwon",
  "cifalu":"cefalu","cill mhaighneann":"kilmainham",
  "cillium":"kasserine","cirta":"constantine",
  "citta ferdinand":"siggiewi","citta pinto":"qormi",
  "cittanova istria":"novigrad","ciudad neza":"nezahualcoyotl",
  "ciudad vieja barcelona":"ciutat vella","ciudadela menorca":"ciutadella",
  "ckg":"chongqing","clearwaterbay":"clear water bay",
  "clos salembier":"el madania","cluan dolcain":"clondalkin",
  "clupea":"kelibia","coed duon":"blackwood",
  "conce":"concepcion","constable pt":"nerlerit inaat",
  "corniche abu dhabi":"abu dhabi corniche","corniche doha":"doha corniche",
  "cowtown":"fort worth","creag abhann":"craigavon",
  "crk":"angeles","crushuva":"krusevo",
  "csx":"changsha","ctl":"charleville",
  "cuauhtlan":"cuautla","cuira":"chur",
  "cydweli":"kidwelly","cyp":"calbayog",
  "cyrene":"shahat","czernowitz":"chernivtsi",
  "dablitz":"dablice","dacope":"dakop",
  "damanhour":"damanhur","damazin":"ed damazin",
  "dangara":"danghara","darvaz":"darvoz",
  "datuk keramat penang":"dato keramat","daun penh":"doun penh",
  "dawadmi":"ad dawadmi","dayas":"day as",
  "dayrut":"dairout","dbo":"dubbo",
  "de jouwer":"joure","debre zeyit":"bishoftu",
  "deepwaterbay":"deep water bay","defencecolony":"defence colony",
  "deifferdeng":"differdange","demeevka":"demiivka",
  "denenchoufu":"denenchofu","denig":"denigomodu",
  "denpasarselatan":"denpasar south","denpasartimur":"denpasar east",
  "denpasarutara":"denpasar north","descartes algeria":"ben badis",
  "desnyansky":"desnianskyi","deustu":"deusto",
  "devenyujfalu":"devinska nova ves","dewan hat":"dewanhat",
  "dewitz":"dejvice","dfw":"dallas fort worth",
  "dgt":"dumaguete","dhanakuta":"dhankuta",
  "dhangarhi":"dhangadhi","dhanmandi":"dhanmondi",
  "dibra":"debar","dickeln":"dikli",
  "dickursby":"tikkurila","diddeleng":"dudelange",
  "dieprivier":"diep river","digomi":"dighomi",
  "dilli bazar":"dillibazar","dinajpoor":"dinajpur",
  "dinsor":"diinsoor","diriyah":"ad diriyah",
  "djagakarsa":"jagakarsa","djakovica":"gjakova",
  "djatinegara":"jatinegara","djember":"jember",
  "djidjelli":"jijel","djohar baroe":"johar baru",
  "djombang":"jombang","djouba":"juba",
  "dneprovsky kyiv":"dniprovskyi","doebling":"dobling",
  "dommeldingen":"dommeldange","don muang":"don mueang",
  "doolish":"douglas","dornkappel":"trnavka",
  "dotombori":"dotonbori","dpo":"devonport",
  "dragalevci":"dragalevtsi","dragogna":"dragonja",
  "dreka":"drenchia","droichead na banna":"banbridge",
  "droichead na dothra":"ballsbridge","drokiya":"drochia",
  "drousia":"drouseia","drumso":"lauttasaari",
  "duesseldorf":"dusseldorf","dujal":"ad dujail",
  "dumdum":"dum dum","dumhach thra":"sandymount",
  "dun bheagan":"dunvegan","dun omhain":"dunoon",
  "dunleary":"dun laoghaire","durbarmarg":"durbar marg",
  "durrgoy":"tarnogaj","duvno":"tomislavgrad",
  "duwamps":"seattle","dvinsk":"daugavpils",
  "east amager":"amager east","east amsterdam":"amsterdam east",
  "east burwood":"burwood east","east cranbourne":"cranbourne east",
  "east doncaster":"doncaster east","east hawthorn":"hawthorn east",
  "east hiroshima":"higashihiroshima","east malvern":"malvern east",
  "east mount gravatt":"mount gravatt east","east novi zagreb":"novi zagreb east",
  "east oakleigh":"oakleigh east","east ringwood":"ringwood east",
  "east sarajevo":"istocno sarajevo","easterwalde":"oosterwolde",
  "ebute meta":"ebute metta","eerste rivier":"eersterivier",
  "egri dere":"ardino","el aaiun":"laayoune",
  "el araich":"larache","el asnam":"chlef",
  "el beida":"bayda","el golea":"el menia",
  "el kelaa":"kelaa des sraghna","elizovo":"yelizovo",
  "elna":"elne","elsiesrivier":"elsies river",
  "embaba":"imbaba","eni":"el nido",
  "ensanche barcelona":"eixample","eppan":"appiano",
  "epz chattogram":"chattogram epz","erhchi":"erqi",
  "escobedo nuevo leon":"general escobedo","ettelbreck":"ettelbruck",
  "euhesperides":"benghazi","exarchia":"exarcheia",
  "ez zawia":"zawiya","fabianiszki":"fabijoniskes",
  "fatikchari":"fatikchhari","fayum":"fayoum",
  "fc road":"fergusson college road","feitung":"feidong",
  "felsopulya":"oberpullendorf","fenchuganj":"fencuganj",
  "fern tree gully":"ferntree gully","ferrerias":"ferreries",
  "ferryville":"menzel bourguiba","festos":"phaistos",
  "festung budapest":"varnegyed","fiesso slovenia":"fiesa",
  "fifteenth of may":"15th of may","figueras":"figueres",
  "finkenwalde":"zdroje","fintas":"al fintas",
  "firdavsi":"firdausi","firuzkuh":"firouzkouh",
  "fort charlet":"djanet","fort de kock":"bukittinggi",
  "fort florence":"kisumu","fort national":"larbaa nath irathen",
  "frankfurt nad odra":"frankfurt oder","frankokastello":"frangokastello",
  "franzstadt budapest":"ferencvaros","fremantle east":"east fremantle",
  "fremantle south":"south fremantle","fuk":"fukuoka",
  "futak":"futog","futakotamagawa":"futako tamagawa",
  "gabou":"gabu","garankuwa":"ga rankuwa",
  "gardesstaden":"kaartinkaupunki","gargaresh":"gargarish",
  "garian":"gharyan","garmak":"grimacco",
  "garoet":"garut","gazanjyk":"bereket",
  "gdx":"magadan","gedabey":"gadabay",
  "gedarif":"gedaref","gedong tengen":"gedongtengen",
  "geryville":"el bayadh","gevgeli":"gevgelija",
  "gff":"griffith","gharrafa":"al gharrafa",
  "gis":"gisborne","gka":"goroka",
  "glenhuntly":"glen huntly","glifada":"glyfada",
  "glynebwy":"ebbw vale","gmp":"seoul",
  "goeteborg":"gothenburg","goletta":"la goulette",
  "goloseevo":"holosiiv","goloseevsky":"holosiivskyi",
  "gordonsbaai":"gordons bay","gorna bania":"gorna banya",
  "gostivari":"gostivar","goulimine":"guelmim",
  "govap":"go vap","grabischen":"grabiszyn",
  "grand sault":"grand falls","grankulla":"kauniainen",
  "greaterkailash":"greater kailash","greiwemaacher":"grevenmacher",
  "greylynn":"grey lynn","grisignana":"groznjan",
  "grogolpetamburan":"grogol petamburan","grossbetschkerek":"zrenjanin",
  "grosswardein":"oradea","grunerloekka":"grunerlokka",
  "gte":"groote eylandt","guadalaxara":"guadalajara",
  "gunung kidul":"gunungkidul","gunung pati":"gunungpati",
  "gwenrann":"guerande","gwidel":"guidel",
  "gwitreg":"vitre","gyalu":"gilau",
  "gyergyoalfalu":"joseni","gyergyoditro":"ditrau",
  "gyergyoremete":"remetea","habana south east":"east havana",
  "habana vieja":"old havana","habarovsk":"khabarovsk",
  "hadaiq al qubba":"hadayek el kobba","hadikliget":"veternik",
  "hadrumetum":"sousse","haegersten":"hagersten",
  "haesselby":"hasselby","hafar al batin":"hafr al batin",
  "hafnarfjoerdur":"hafnarfjordur","hagalund":"tapiola",
  "hagnas":"hakaniemi","haibatrung":"hai ba trung",
  "halandri":"chalandri","halfa":"wadi halfa",
  "halishohor":"halishahar","halq al wadi":"la goulette",
  "hamar weyne":"xamar weyne","hamburg central":"hamburg mitte",
  "hamdok":"hamdeok","harat":"herat",
  "harbourland":"harborland","hariq":"al hariq",
  "hashtpar":"talesh","hatirpul":"hatirpool",
  "hatxaifong":"hadxayfong","havannah harbor":"havannah harbour",
  "hazaribag":"hazaribagh","hellys":"helston",
  "henbont":"hennebont","hendy gwyn":"whitland",
  "hengfachuen":"heng fa chuen","hermoupolis":"ermoupoli",
  "hetounda":"hetauda","heyl":"hayle",
  "hfe":"hefei","hierapetra":"ierapetra",
  "higasiyodogawa":"higashiyodogawa","hij":"hiroshima",
  "hinkeng":"hin keng","hkd":"hakodate",
  "hnd":"tokyo","hobart north":"north hobart",
  "hobart south":"south hobart","hocmon":"hoc mon",
  "hogtown":"toronto","hohenelbe":"vrchlabi",
  "holeschowitz":"holesovice","holy spirit florence":"saint spirito",
  "hoozdo":"phoenix","hostiwar":"hostivar",
  "hotat bani tamim":"hawtat bani tamim","houtbaai":"hout bay",
  "hovd":"khovd","hrb":"harbin",
  "hrvatski jandrof":"jarovce","hsiangfang":"xiangfang",
  "hsiaotien":"xiaodian","hsiku":"xigu",
  "hsimenting":"ximending","hsinchien":"xinjian",
  "hsinchin":"xinjin","hsinhsing":"xinxing",
  "hsintu":"xindu","hsinwu":"xinwu",
  "hsuanwu":"xuanwu","hsuhui":"xuhui",
  "hsuntien":"xundian","hta":"chita",
  "huatu":"huadu","huatulco oaxaca":"saint maria huatulco",
  "huay kwang":"huai khwang","huchiu":"huqiu",
  "hundsfeld":"psie pole","hungchiao":"hongqiao",
  "hungerburg":"narva joesuu","hunghom":"hung hom",
  "hungkou":"hongkou","huraymala":"huraymila",
  "husowitz":"husovice","hvd":"khovd",
  "hylpen":"hindeloopen","ibry":"ibri",
  "icn":"incheon","iechternach":"echternach",
  "ife":"ile ife","igilgili":"jijel",
  "iglo slovakia":"spisska nova ves","ikhmim":"akhmim",
  "ikt":"irkutsk","il belt":"valletta",
  "ilesha":"ilesa","ilirbarat":"ilir west",
  "ilirtimur":"ilir east","ilsan east":"ilsandong",
  "ilsan west":"ilsanseo","iluulux":"unalaska",
  "iman primorsky":"dalnerechensk","indra chowk":"indrachowk",
  "inishli":"imishli","inkermann":"oued rhiou",
  "innichen":"saint candido","iph":"ipoh",
  "ipsonas":"ypsonas","irbhinn":"irvine",
  "isg":"ishigaki","iskur":"iskar",
  "ismail somoni":"ismoili somoni","isola d istria":"izola",
  "issy":"issy les moulineaux","isti uma":"baton rouge",
  "it hearrenfean":"heerenveen","itm":"osaka",
  "iuzhno sakhalinsk":"yuzhno sakhalinsk","jaleswor":"jaleshwar",
  "jan zur":"janzour","janzur":"janzour",
  "jatra bari":"jatrabari","jatujak":"chatuchak",
  "jayawardenapura":"sri jayawardenepura kotte","jbr":"jumeirah beach residence",
  "jelalabad":"jalalabad","jemmapes":"azzaba",
  "jente":"rende","jenwu":"renwu",
  "jersitz":"jezyce","jewe":"johvi",
  "jigatala":"jigatola","jiyuugaoka":"jiyugaoka",
  "jm road":"jangli maharaj road","joal":"joal fadiouth",
  "jovel":"saint cristobal de las casas","jp nagar":"jayaprakash narayan nagar",
  "jubileehills":"jubilee hills","julienfeld":"julianov",
  "jungchang":"rongchang","jvc":"jumeirah village circle",
  "jvt":"jumeirah village triangle","kadhimiyah":"al kadhimiya",
  "kafr az zayyat":"kafr el zayat","kakarvitta":"kakarbhitta",
  "kalithea":"kallithea","kalkbaai":"kalk bay",
  "kalopanayiotis":"kalopanagiotis","kaltern":"caldaro",
  "kalyaninagar":"kalyani nagar","kalyub":"qalyub",
  "kamanc":"sremska kamenica","kamchon":"gamcheon",
  "kamieniec podolski":"kamianets podilskyi","kampen helsinki":"kamppi",
  "kampong baru":"kampung baru","kampsbaai":"camps bay",
  "kampung bharu":"kampung baru","kanburi":"kanchanaburi",
  "kangbuk":"gangbuk","kangirliniq":"rankin inlet",
  "kangkar":"sengkang","kaolan":"gaolan",
  "kap dan":"kulusuk","karaez":"carhaix",
  "karakorum":"kharkhorin","karang pilang":"karangpilang",
  "karangtengah":"karang central","karolinenthal":"karlin",
  "karolinki vilnius":"karoliniskes","karolyfalu":"karlova ves",
  "karpfen":"krupina","kastell briant":"chateaubriant",
  "kastellin":"chateaulin","kastelruth":"castelrotto",
  "kawran bazar":"karwan bazar","kawsmouth":"kansas",
  "kbr":"kota bharu","kcz":"kochi",
  "kebajoran baroe":"kebayoran baru","kebajoran lama":"kebayoran lama",
  "kebec":"quebec","kebondjeruk":"kebon jeruk",
  "kelapagading":"kelapa gading","kemajoran":"kemayoran",
  "kemptonpark":"kempton park","keramikos":"kerameikos",
  "kercova":"kicevo","kgi":"kalgoorlie",
  "khafji":"al khafji","khairan":"al khairan",
  "khamis mushayt":"khamis mushait","khammuane":"khammouane",
  "khanuul":"khan uul","khilgao":"khilgaon",
  "khn":"nanchang","khorfakkan":"khor fakkan",
  "khurmah":"al khurmah","khv":"khabarovsk",
  "kibuye rwanda":"karongi","kielau gdynia":"chylonia",
  "kihung":"giheung","kijang":"gijang",
  "kilani cyprus":"koilani","king maryut":"king mariout",
  "kingstown dublin":"dun laoghaire","kinshichou":"kinshicho",
  "kiondroghad":"onchan","kipseli":"kypseli",
  "kir sehir":"kirsehir","kisasi":"kisaasi",
  "kisbacs":"baciu","kishorganj":"kishoreganj",
  "kistreberzh":"questembert","kitijoji":"kichijoji",
  "kiyosumishirakawa":"kiyosumi shirakawa","kizad":"khalifa industrial zone",
  "kk nagar":"kalaignar karunanidhi nagar","kke":"kerikeri",
  "klausen":"chiusa","klein katz":"maly kack",
  "kleinburg wroclaw":"borek","klong toey":"khlong toei",
  "kmi":"miyazaki","kmj":"kumamoto",
  "knowledge park dubai":"dubai knowledge park","kobylis":"kobylisy",
  "koedoes":"kudus","koeln":"cologne",
  "koeta":"kuta","kohkong":"koh kong",
  "koj":"kagoshima","kolarovgrad":"shumen",
  "konigsaal":"zbraslav","konigsfeld":"kralovo pole",
  "konk kerne":"concarneau","kooweerup":"koo wee rup",
  "kopreinitz":"koprivnica","koregaonpark":"koregaon park",
  "korois":"koroinen","koschirz":"kosire",
  "koshukavak":"krumovgrad","kosovo polje":"fushe kosova",
  "kosugi kawasaki":"musashi kosugi","kouenji":"koenji",
  "koumassi ghana":"kumasi","kovaszna":"covasna",
  "kowloonbay":"kowloon bay","kr puram":"krishnarajapuram",
  "kramatdjati":"kramat jati","krasna poliana":"krasna polyana",
  "kremenchug":"kremenchuk","kremikovci":"kremikovtsi",
  "kreutz croatia":"krizevci","krong kracheh":"kratie",
  "kronoby":"kruunupyy","kronohagen":"kruununhaka",
  "ksar es souk":"errachidia","kta":"karratha",
  "kuanshanhu":"guanshanhu","kuantien":"guantian",
  "kuchiao":"gujiao","kuchle":"chuchle",
  "kuckers":"kukruse","kuh":"kushiro",
  "kuhltal":"huvosvolgy","kuilsrivier":"kuils river",
  "kujwa":"gujwa","kumjong":"geumjeong",
  "kungi":"gongyi","kungshu":"gongshu",
  "kurenovka":"kurenivka",
  "kuro seoul":"guro","kurtatsch":"cortaccia",
  "kuv":"gunsan","kvg":"kavieng",
  "kwadabeka":"kwa dabeka","kwakchi":"gwakji",
  "kwamashu":"kwa mashu","kwangsan":"gwangsan",
  "kwe":"guiyang","kwj":"gwangju",
  "kwonson":"gwonseon","kxk":"komsomolsk on amur",
  "kyaingtong":"kengtung","kyauktadar":"kyauktada",
  "kyeyang":"gyeyang","la baie verte":"green bay",
  "la calamine":"kelmis","la laguna tenerife":"saint cristobal de la laguna",
  "la metropole":"montreal","laas":"lasa",
  "ladprao":"lat phrao","laiking":"lai king",
  "laisholm":"jogeva","laksaa":"laxey",
  "lalbag":"lalbagh","lamas bratislava":"lamac",
  "lambaesis":"tazoult","lambasa":"labasa",
  "lamtin":"lam tin","land street budapest":"orszagut",
  "langfuhr":"wrzeszcz","lannarster":"lanester",
  "lannstevan":"launceston","lannust":"saint just",
  "lannwedhenek":"padstow","lantien":"lantian",
  "las cortes barcelona":"les corts","lashkar gah":"lashkargah",
  "lasnamyae":"lasnamae","latein brno":"slatina",
  "latkrabang":"lat krabang","latsch":"laces",
  "laurana":"lovran","laxmipur":"lakshmipur",
  "lb nagar":"lal bahadur nagar","lea lea":"lealea",
  "leamchan":"lucan","leifers":"laives",
  "leiyuemun":"lei yue mun","lele hawaii":"lahaina",
  "leper vanuatu":"ambae","leptis minor":"lamta",
  "les bois":"boise","levallois":"levallois perret",
  "levoberezhny":"livoberezhnyi","lhw":"lanzhou",
  "liaochung":"liaozhong","lieben prague":"liben",
  "ligetfalu":"petrzalka","lihsia":"lixia",
  "limasol":"limassol","lindfield east":"east lindfield",
  "lindus":"lindos","lintung":"lintong",
  "lios na gcearrbhach":"lisburn","lipenetz":"lipence",
  "lipowka vilnius":"liepkalnis","lisassfa":"lissasfa",
  "lisula":"ile rousse","lith":"al lith",
  "littleindia":"little india","liuchia":"liujia",
  "liuho":"liuhe","llandaf":"llandaff",
  "llanfair ym muallt":"builth wells","llansa":"llanca",
  "loekseumawe":"lhokseumawe","loemadjang":"lumajang",
  "lokmachau":"lok ma chau","loran":"laurent",
  "louis gentil":"youssoufia","lovcse":"levoca",
  "lowerparel":"lower parel","lozenec":"lozenets",
  "luangphabang":"luang prabang","lubuk antu":"lubok antu",
  "luebeck":"lubeck","lukyanovka":"lukianivka",
  "lulin":"lyulin","lungching":"longjing",
  "lungchuanyi":"longquanyi","lxa":"lhasa",
  "lyskerrys":"liskeard","maabilah":"al maabela",
  "maalot":"maalot tarshiha","machang bubuk":"machang bubok",
  "macumere":"macomer","madain saleh":"hegra",
  "madinat ash shaykh zayid":"sheikh zayed","madioen":"madiun",
  "maehongson":"mae hong son","maestricht":"maastricht",
  "magusa":"famagusta","maha aung myay":"mahaaungmye",
  "mahakhali":"mohakhali","mahasarakham":"maha sarakham",
  "mahboula":"al mahboula","mahendra pul":"mahendrapool",
  "maheshkhali":"moheshkhali","mahon menorca":"mao",
  "mainistir na corann":"midleton","maison carree":"el harrach",
  "majmaah":"al majmaah","makhwah":"al makhwah",
  "malabarhill":"malabar hill","malax":"maalahti",
  "malaz":"al malaz","malqa":"al malqa",
  "mampangprapatan":"mampang prapatan","mananara avaratra":"mananara north",
  "manar tunis":"el manar","manastir macedonia":"bitola",
  "mandaq":"al mandaag","mangaf":"al mangaf",
  "manka":"wanhua","margreid":"magre",
  "maria theresiopel":"subotica","marienburg latvia":"aluksne",
  "marina dubai":"dubai marina","marinabay":"marina bay",
  "markucie":"markuciai","marnia":"maghnia",
  "maroussi":"marousi","marsa al burayqah":"brega",
  "marsa matrouh":"marsa matruh","marsa tunis":"la marsa",
  "marys harbor labrador":"marys harbour","maseyck":"maaseik",
  "masr el gedida":"heliopolis","mastanli":"momchilgrad",
  "mataukok":"ma tau kok","matruh":"marsa matruh",
  "mayangone":"mayangon","mazagan":"el jadida",
  "mazar sharif":"mazar east sharif","mazare sharif":"mazar east sharif",
  "medanbaroe":"medan baru","medandjohar":"medan johor",
  "medeussky":"medeu","medolino":"medulin",
  "meet ghamr":"mit ghamr","mehendiganj":"mehndiganj",
  "meifoo":"mei foo","meinung":"meinong",
  "meknas":"meknes","meldro gungkar":"maizhokunggar",
  "mellungsby":"mellunmaki","menzah tunis":"el menzah",
  "meran":"merano","mercadal menorca":"es mercadal",
  "mesa yitonia":"mesa geitonia","meshkin dasht":"meshkindasht",
  "metaxourgio":"metaxourgeio","mfm":"macau",
  "mihaylovgrad":"montana","mihaylovka primorsky":"mikhaylovka",
  "milje":"muggia","millioke":"milwaukee",
  "minburi":"min buri","minching":"minqing",
  "mingalar taungnyunt":"mingala taungnyunt","minyat an nasr":"minyet el nasr",
  "mirabad":"mirobod","mirpurkhas":"mirpur khas",
  "mirza ulugbek":"mirzo ulugbek","misratah libya":"misrata",
  "missina":"messina","mito":"mituo",
  "mizonokuchi kawasaki":"musashi mizonokuchi","mky":"mackay",
  "mmb":"ozora","mnl":"manila",
  "moanda drc":"muanda","mobtown":"baltimore",
  "modiin":"modiin maccabim reut","modjo":"mojo",
  "modjokerto":"mojokerto","moeljoredjo":"mulyorejo",
  "mogilev podolsky":"mohyliv podilskyi","mohamadpur":"mohammadpur",
  "mohandisin":"mohandessin","molenbeek saint jean":"saint jans molenbeek",
  "mondol kiri":"mondulkiri","mongkok":"mong kok",
  "monostor cluj":"manastur","montkiara":"mont kiara",
  "montona":"motovun","monzen nakacho":"monzennakacho",
  "morfu":"morphou","morica":"modica",
  "mosabacka":"tapanila","mosulpo":"moseulpo",
  "mount vic wellington":"mount victoria","moutayiaka":"mouttagiaka",
  "moymonsingh":"mymensingh","mph":"caticlan",
  "mpls":"minneapolis","msheireb":"musherib",
  "mubarraz":"al mubarraz","muharram bey":"moharam bek",
  "muiwo":"mui wo",
  "mullach ide":"malahide","mullaittivu":"mullaitivu",
  "muminabad":"muminobod","munknas":"munkkiniemi",
  "muraszombat":"murska sobota","murun":"moron",
  "mussafah":"musaffah","muysenberg":"muizenberg",
  "muzahmiyah":"al muzahmiyah","mxv":"moron",
  "myitkina":"myitkyina","myj":"matsuyama",
  "myrbacka":"myyrmaki","myy":"miri",
  "na sceiri":"skerries","nagymarton":"mattersburg",
  "naissus":"nis","nakhonpathom":"nakhon pathom",
  "nakhonsithammarat":"nakhon si thammarat","nalaik":"nalaikh",
  "nalout":"nalut","namas":"an namas",
  "namche":"namche bazaar","namen belgium":"namur",
  "namtuliem":"south tu liem","nandi":"nadi",
  "narayangonj":"narayanganj","narjis":"al narjis",
  "narnargoon":"nar nar goon","narpes":"narpio",
  "naturns":"naturno","nauryzbai":"nauryzbay",
  "nazareth illit":"nof hagalil","ndar":"saint louis",
  "nea philadelphia athens":"nea filadelfeia","nea smirni":"nea smyrni",
  "neapolis tunisia":"nabeul","nee soon":"yishun",
  "nemetujvar":"gussing","nemours algeria":"ghazaouet",
  "netrakona":"netrokona","neufahrwasser":"nowy pt",
  "neupest":"ujpest","neusatz":"novi sad",
  "neutra":"nitra","new baghdad":"baghdad al jadida",
  "new west amsterdam":"nieuw west","neza mexico":"nezahualcoyotl",
  "ngandjoek":"nganjuk","niaosung":"niaosong",
  "nijgad":"nijgadh","nikaia":"nikea",
  "ningho":"ninghe","nisinari":"nishinari",
  "nisiyodogawa":"nishiyodogawa","nissa sicily":"caltanissetta",
  "nivki":"nyvky","nkg":"nanjing",
  "nkota kota":"nkhotakota","nku":"taiohae",
  "noardwalde":"noordwolde","noemme":"nomme",
  "north bayswater":"bayswater north","north bridge sydney":"northbridge",
  "north carlton":"carlton north","north dandenong":"dandenong north",
  "north kamakura":"kitakamakura","north lane cove":"lane cove north",
  "north largs":"largs north","north nagoya":"kitanagoya",
  "north noble park":"noble park north","north praga":"praga north",
  "north senju":"kitasenju","northeast valley":"north east valley",
  "northokkalapa":"north okkalapa","nossa senhora de fatima":"our lady of fatima",
  "notu":"noto","novi iskur":"novi iskar",
  "novye aneny":"anenii noi","nowakhali":"noakhali",
  "nra":"narrandera","nrt":"narita",
  "nuernberg":"nuremberg","nugoro":"nuoro",
  "nurafshan":"nurafshon","nusadua":"nusa dua",
  "nussle":"nusle","nuwaraeliya":"nuwara eliya",
  "obhur":"abhur","oblusch":"obluze",
  "obrowitz":"zabrdovice","oestermalm":"ostermalm",
  "ohri":"ohrid","ojung":"ojeong",
  "okd":"sapporo","old town belgrade":"stari grad",
  "oliva gdansk":"oliwa","omodhos":"omodos",
  "onisha":"onitsha","ooimachi":"oimachi",
  "ootemachi":"otemachi","ootsuka":"otsuka",
  "orgeev":"orhei","orlau":"orlova",
  "oroomieh":"urmia","ortigas pasig":"ortigas central",
  "othieri":"ozieri","ouaga burkina":"ouagadougou",
  "oudergem":"auderghem","outer harbour":"outer harbor",
  "ovcha koupel":"ovcha kupel","oxhoft":"oksywie",
  "oyala":"djibloho","oysterbay":"oyster bay",
  "pachiao":"baqiao","pachinu":"pachino",
  "pacific harbor":"pacific harbour","padangpanjang":"padang panjang",
  "padena":"padna","paet riu":"chachoengsao",
  "pagrati":"pangrati","paikgacha":"paikgachha",
  "pajakoemboeh":"payakumbuh","paleo faliro":"palaio faliro",
  "palermu":"palermo","palikao":"tighennif",
  "pancarevo":"pancharevo","pangkalpinang":"pangkal pinang",
  "pankratz":"pankrac","panlung":"panlong",
  "panslaish":"panchlaish","pardes hanna":"pardes hanna karkur",
  "parentium":"porec","parepare":"pare pare",
  "parkhar":"farkhor","parra":"parramatta",
  "parral chihuahua":"hidalgo south parral","partschins":"parcines",
  "pasar kliwon":"pasarkliwon","pasarminggu":"pasar minggu",
  "pasir putih ipoh":"pasir puteh","pasirris":"pasir ris",
  "pasoeroean":"pasuruan","pathumthani":"pathum thani",
  "patjitan":"pacitan","pegeia":"peyia",
  "peilin":"beilin","peimen":"beimen",
  "pendjaringan":"penjaringan","pengchou":"pengzhou",
  "penjakent":"panjakent","penn an wlas":"lands end",
  "pennsans":"penzance","penybont ar ogwr":"bridgend",
  "pera":"beyoglu","perla tapatia":"guadalajara",
  "perth south":"south perth","perth west":"west perth",
  "peterwardein":"petrovaradin","phira":"fira",
  "pillistfer":"pilistvere","pingchen":"pingzhen",
  "pinghsi":"pingxi","pingku":"pinggu",
  "pingshek":"ping shek","pingtu":"pingdu",
  "pinguente":"buzet","pinyang":"binyang",
  "piruzi":"piroozi","pishan":"bishan",
  "pisino":"pazin","piskent":"pskent",
  "planvour":"ploemeur","pmr":"palmerston north",
  "podbonesec":"pulfero","podejuch":"podjuchy",
  "podgorz":"podgorze","podol kyiv":"podil",
  "poduiane":"poduyane","poerbalingga":"purbalingga",
  "poerwokerto":"purwokerto","poerworedjo":"purworejo",
  "pointe noire congo":"pt noire","pointe pescade":"rais hamidou",
  "pok liu chau":"lamma","pokfulam":"pok fu lam",
  "pokhra":"pokhara","pola istria":"pula",
  "polam":"po lam","pollobi":"pallabi",
  "pom prap":"pom prap sattru phai","ponary":"paneriai",
  "pondi":"pontivy","pondokaren":"pondok aren",
  "pondokgede":"pondok gede","pondy":"puducherry",
  "ponggol":"punggol","poniemun":"panemune",
  "ponsrys":"wadebridge","poonak":"punak",
  "porsangu":"porsanger","porsenchey":"pou senchey",
  "porthia":"saint ives","porthynys":"mousehole",
  "porto alexandre":"tombua","porto farina":"ghar el melh",
  "porto ingles":"cidade do pt ingles","porto moniz madeira":"pt moniz",
  "portorose":"portoroz","portu turre":"porto torres",
  "portupalu":"portopalo","porubanek":"kirtimai",
  "postumia":"postojna","pouthisat":"pursat",
  "poznyaki":"pozniaky","pozsonybeszterce":"zahorska bystrica",
  "pozsonyhidegkut":"dubravka","ppq":"paraparaumu",
  "pqq":"pt macquarie","prada de conflent":"prades",
  "prai":"perai","prampir makara":"prampir meakkakra",
  "prapotno":"prepotto","pravet":"prawet",
  "preahvihear":"preah vihear","preastabhaig":"prestwick",
  "preschau":"presov","prizreni":"prizren",
  "promontor":"budafok","psiri":"psyrri",
  "pt albona":"rabac","pt aux basques":"channel pt aux basques",
  "pt chev":"pt chevalier","pt franqui":"ilebo",
  "pt iradier":"cogo","puerto cabezas nicaragua":"bilwi",
  "puerto de mogan gran canaria":"pt de mogan","puerto mexico veracruz":"coatzacoalcos",
  "puerto naos la palma":"pt naos","pulau blakang mati":"sentosa",
  "pulogadung":"pulo gadung","pundang":"bundang",
  "puntataytay":"punta taytay","pupyong":"bupyeong",
  "purt chiarn":"pt erin","purt le muire":"pt saint mary",
  "purt ny h inshey":"peel","putali sadak":"putalisadak",
  "putia":"puthia","putzig":"puck",
  "pvg":"shanghai","pyi gyi dagun":"pyigyidagun",
  "pyongchon":"pyeongchon","pythagorion":"pythagoreio",
  "qanatir al khayriyah":"qanatir el khairiya","qartaj":"carthage",
  "qasr al nil":"qasr el nil","qayrawan":"kairouan",
  "qidhfa":"qidfa","qous":"qus",
  "quangnam":"quang south","quarrybay":"quarry bay",
  "qunfudhah":"al qunfudhah",
  "quwayiyah":"al quwayiyah","quwaysina":"quesna",
  "radelaide":"adelaide","rahmel":"rumia",
  "raizenstadt":"taban","rajathevi":"ratchathewi",
  "rajshaye":"rajshahi","rak":"ras al khaimah",
  "rakovitsa":"rakovica","rann an der save":"brezice",
  "rappel":"rapla","rar":"rarotonga",
  "ras al barr":"ras el bar","rass":"ar rass",
  "rath eanaigh":"raheny","rath maonais":"rathmines",
  "ratzersdorf":"raca","remeleng":"rumelange",
  "rezno":"regensburg","rhaeadr gwy":"rhayader",
  "rhumsaa":"ramsey","ribesaltes":"rivesaltes",
  "rijssel":"lille","ringroad ibadan":"ring road",
  "ris":"rishiri","rishon":"rishon lezion",
  "rixhoft":"rozewie","rk puram":"rama krishna puram",
  "rmq":"taichung","rocher noir":"boumerdes",
  "rogun":"roghun","ror":"koror",
  "rosas catalonia":"roses","rosengaard":"rosengard",
  "rosenheim bratislava":"ruzinov","roshtkala":"roshtqala",
  "roso mauritania":"rosso","rossa":"rasos",
  "rr nagar":"rajarajeshwari nagar","rsu":"yeosu",
  "rudehen":"roudehen","rudziszki":"rudiskes",
  "rujen":"rujiena","rungpore":"rangpur",
  "runsala":"ruissalo","rusalini":"rosolini",
  "rusayfah":"ar rusayfah","russei keo":"russey keo",
  "rustchuk":"ruse","ruszt":"rust",
  "ryde east":"east ryde","ryde north":"north ryde",
  "ryk":"rahim yar khan","ryshkany":"riscani",
  "safaqis tunisia":"sfax","saint agatha berchem":"berchem saint agathe",
  "saint andra":"szentendre","saint andres barcelona":"saint andreu",
  "saint antonio macau":"saint anthony","saint arnaud":"el eulma",
  "saint barani":"saint barrani","saint beshr":"saint bishr",
  "saint carlos":"luba","saint cler":"saint clears",
  "saint cruz tenerife":"saint cruz de tenerife","saint denys":"saint denis",
  "saint eustace rome":"saint eustachio","saint fe cuajimalpa":"saint fe mexico",
  "saint felio de guixols":"saint feliu de guixols","saint gabir":"saint gaber",
  "saint gillis brussels":"saint gilles","saint gotthard":"szentgotthard",
  "saint johannis estonia":"jarva jaani","saint john malta":"saint gwann",
  "saint josse ten noode":"saint joost ten node","saint julians":"saint giljan",
  "saint lawrence gozo":"saint lawrenz","saint malou":"saint malo",
  "saint mark venice":"saint marco","saint martin barcelona":"saint marti",
  "saint murezzan":"saint moritz","saint nicholas porto":"saint nicolau",
  "saint pancho nayarit":"saint francisco nayarit","saint pauls bay":"saint pawl il bahar",
  "saint peter in krain":"pivka","saint pieters woluwe":"woluwe saint pierre",
  "saint poelten":"saint polten","saint saranta":"sarande",
  "saint sauveur jersey":"saint saviour","saint trond":"saint truiden",
  "saint vincent lisbon":"saint vicente","saint vincent madeira":"saint vicente",
  "saisetha":"xaysetha","saithani":"xaythany",
  "saiwan":"sai wan","saiyingpun":"sai ying pun",
  "sala":"sale","salis latvia":"salacgriva",
  "saltlake":"salt lake","salurn":"salorno",
  "samalout":"samalut","sampanthawong":"samphanthawong",
  "samutprakan":"samut prakan","samutsakhon":"samut sakhon",
  "santana":"saint ana","santiasco":"santiago",
  "saraburee":"saraburi","sarausa":"syracuse",
  "saravan":"salavan","saspe":"zaspa",
  "sathorn":"sathon","satpaev":"satpayev",
  "savski venatz":"savski venac","sawahloento":"sawahlunto",
  "sayyida zeinab":"sayeda zeinab","scala patmos":"skala",
  "schaarbeek":"schaerbeek","schidlitz":"siedlce",
  "schimitz":"zidenice","schlanders":"silandro",
  "schwanthalerhoehe":"schwanthalerhohe","sebata":"sebeta",
  "sebha":"sabha","secondee":"sekondi",
  "sectorul 1":"sector 1","sectorul 2":"sector 2",
  "sectorul 3":"sector 3","sectorul 4":"sector 4",
  "sectorul 5":"sector 5","sectorul 6":"sector 6",
  "seepunt":"sea pt","segisvar":"sighisoara",
  "semarangselatan":"semarang south","semarangtengah":"semarang central",
  "semarangtimur":"semarang east","semarangutara":"semarang north",
  "semenovka primorsky":"arsenyev","semlin":"zemun",
  "semouha":"smouha","sergeliysky":"sergeli",
  "serrekunda":"serekunda","setia budi":"setiabudi",
  "sexten":"sesto","sg besi":"sungai besi",
  "sg buloh":"sungai buloh","sg chua":"sungai chua",
  "sg congkak":"sungai congkak","sg gabai":"sungai gabai",
  "sg highway":"sarkhej gandhinagar highway","sg jernih":"sungai jernih",
  "sg long":"sungai long","sg lui":"sungai lui",
  "sg merab":"sungai merab","sg petani":"sungai petani",
  "sg pusu":"sungai pusu","sg ramal":"sungai ramal",
  "sg sekamat":"sungai sekamat","sg serai":"sungai serai",
  "sg tekali":"sungai tekali","sg tua":"sungai tua",
  "shagamu":"sagamu","shahaniyah":"ash shahaniyah",
  "shahbagh":"shahbag","shahjahanabad":"old delhi",
  "shahokou":"shahekou","shamar":"shaamar",
  "shamkhah":"ash shamkhah","shamoli":"shyamoli",
  "shangchieh":"shangjie","shangho":"shanghe",
  "shapingpa":"shapingba","sharm":"sharm el sheikh",
  "shaukiwan":"shau kei wan","shayibak":"shayibake",
  "shaykhantaur":"shaykhantahur","sheet ka":"sitka",
  "shekkipmei":"shek kip mei","shekmun":"shek mun",
  "shenho":"shenhe","shevchenkovsky kyiv":"shevchenkivskyi",
  "shibirghan":"sheberghan","shihchingshan":"shijingshan",
  "shihkang":"shigang","shihpei":"shibei",
  "shihting":"shiding","shinkobe":"shin kobe",
  "shinyokohama":"shin yokohama","shinyurigaoka":"shin yurigaoka",
  "shirbin":"sherbin","shkup":"skopje",
  "shokhmansur":"shohmansur","sholoshohor":"sholoshahar",
  "shoubra":"shubra","shughnan":"shughnon",
  "shunlee":"shun lee","shutka":"suto orizari",
  "si ahl":"seattle",
  "sicca":"le kef","sicciole":"secovlje",
  "sijilmasa":"rissani","sikhotabong":"sikhottabong",
  "silicon oasis dubai":"dubai silicon oasis","sillamaggi":"sillamae",
  "simokitazawa":"shimokitazawa","simonstad":"simons",
  "sinjuku":"shinjuku","sisatanak":"sisattanak",
  "sitakundo":"sitakunda","siteia":"sitia",
  "sitifis":"setif","siusaiwan":"siu sai wan",
  "siwah":"siwa","skaerpnaeck":"skarpnack",
  "skatudden":"katajanokka","smichow":"smichov",
  "snieckus":"visaginas","snipiszki":"snipiskes",
  "sockenbacka":"pitajanmaki","soedermalm":"sodermalm",
  "soervagur":"sorvagur","sokkwuwan":"sok kwu wan",
  "sokwunwat":"so kwun wat","soloki":"salakas",
  "solomensky":"solomianskyi","somolu":"shomolu",
  "somyon":"seomyeon","songbuk":"seongbuk",
  "songdong":"seongdong","songinokhairkhan":"songino khairkhan",
  "songsan jeju":"seongsan","songsu":"seongsu",
  "sorman":"surman","soroki":"soroca",
  "sotaemun":"seodaemun","souk al juma":"souk el juma",
  "souk el arba":"jendouba","south amsterdam":"amsterdam south",
  "south blackburn":"blackburn south","south box hill":"box hill south",
  "south cranbourne":"cranbourne south","south frankston":"frankston south",
  "south henley beach":"henley beach south","south pascoe vale":"pascoe vale south",
  "south praga":"praga south","south rochedale":"rochedale south",
  "south springvale":"springvale south","south western townships":"soweto",
  "southokkalapa":"south okkalapa","soutrivier":"salt river",
  "speter slovenov":"saint pietro al natisone","spn":"saipan",
  "srednje friuli":"stregna","srihartamas":"sri hartamas",
  "steinbruch budapest":"kobanya","sterzing":"vipiteno",
  "stgo":"santiago","stokey":"stoke newington",
  "straschnitz":"strasnice","strischkow":"strizkov",
  "strugnano":"strunjan","student city sofia":"studentski grad",
  "stumptown":"portland","suchan":"partizansk",
  "suchiatun":"sujiatun","sufetula":"sbeitla",
  "suhbaatar ulaanbaatar":"sukhbaatar","sujong":"sujeong",
  "suknah":"sokna","sukotai":"sukhothai",
  "sulaibiya":"as sulaibiya","sulayyil":"as sulayyil",
  "sulyukta":"suluktu","sumag":"sum ag",
  "sungming":"songming","suratthani":"surat thani",
  "surchin":"surcin","susah tunisia":"sousse",
  "suyong":"suyeong","svyatoshin":"sviatoshyn",
  "svyatoshinsky":"sviatoshynskyi","syx":"sanya",
  "szamosfalva":"someseni","szaszfenes":"floresti",
  "szb":"subang","szeszkinie":"seskine",
  "sztalinvaros":"dunaujvaros","szv":"suzhou",
  "szx":"shenzhen","t nagar":"thyagaraya nagar",
  "ta keo":"takeo","tabreez":"tabriz",
  "tacape":"gabes","taejong":"daejeong",
  "tafelberg":"table mountain","tafilalet":"tafilalt",
  "tahsi":"daxi","taichiang":"taijiang",
  "taikoktsui":"tai kok tsui","tailam":"tai lam",
  "taima":"tayma","taitam":"tai tam",
  "taitsang":"taicang","taiwai":"tai wai",
  "takze":"dagze","talseo":"dalseo",
  "talsong":"dalseong","taluqan":"taloqan",
  "tamhlacht":"tallaght","tampenis":"tampines",
  "tanahabang":"tanah abang","tandjoeng priok":"tanjung priok",
  "tanei":"danei","tangerangselatan":"south tangerang",
  "tanjavur":"thanjavur","tanjong aru":"tanjung aru",
  "tanjong bungah":"tanjung bungah","tantan":"tan tan",
  "tanwon":"danwon","taoli":"daoli",
  "tarin kot":"tarinkot","taroudannt":"taroudant",
  "tarrafal saint nicolau cabo verde":"tarrafal de saint nicolau","tasikmalaja":"tasikmalaya",
  "tathari":"sassari","taungyi":"taunggyi",
  "tavau":"davos","taweelah":"at taweelah",
  "taya":"daya","tayho":"west ho",
  "tbong khmum":"tboung khmum","tecom":"barsha heights",
  "tehranpars":"tehran pars","tejgao":"tejgaon",
  "telok bahang":"teluk bahang","telok kumbar":"teluk kumbar",
  "tembisa":"thembisa","temeschburg":"timisoara",
  "tempiu":"tempio pausania","tengfeng":"dengfeng",
  "tennozi":"tennoji","terranoa":"olbia",
  "tetova":"tetovo","tetyukhe":"dalnegorsk",
  "tewynn pleustri":"newquay","tfu":"chengdu",
  "tgg":"kuala terengganu","thabraca":"tabarka",
  "thaenae":"thyna","thagaste":"souk ahras",
  "thainguyen":"thai nguyen","thakhaek":"thakhek",
  "the gabba":"woolloongabba","the mount":"mount maunganui",
  "the six":"toronto","theben slovakia":"devin",
  "thelepte":"feriana","theveste":"tebessa",
  "thingan gyun":"thingangyun","thuduc":"thu duc",
  "thumama":"ath thumama","thysdrus":"el jem",
  "tienho":"tianhe","tillabery":"tillaberi",
  "tinbouctou":"timbuktu","tineghir":"tinghir",
  "tingkau":"ting kau","tinwan":"tin wan",
  "tiongbahru":"tiong bahru","tipasa":"tipaza",
  "tiq":"tinian","tiruchi":"tiruchirappalli",
  "tissa":"tissamaharama","titawin":"tetouan",
  "tiukengleng":"tiu keng leng","tjanggu":"canggu",
  "tjempaka poetih":"cempaka putih","tjengkareng":"cengkareng",
  "tjepoe":"cepu","tjianjur":"cianjur",
  "tjibeunjing kidoel":"cibeunying kidul","tjilandak":"cilandak",
  "tjilatjap":"cilacap","tjiledoeg":"ciledug",
  "tjilintjing":"cilincing","tjimanggis":"cimanggis",
  "tjipajoeng":"cipayung","tjiratjas":"ciracas",
  "tjitjendo":"cicendo","tlacapan":"tlaquepaque",
  "toapayoh":"toa payoh","tobar mhoire":"tobermory",
  "tobong":"dobong","toeloengagoeng":"tulungagung",
  "togyang":"deogyang","tolmein":"tolmin",
  "tonallan":"tonala","tongnae":"dongnae",
  "tongres":"tongeren","torda romania":"turda",
  "torzburg":"bran","tosa de mar":"tossa de mar",
  "toul kork":"tuol kouk","toutunho":"toutunhe",
  "tpe":"taipei","tramin":"termeno",
  "trefynwy":"monmouth","triadica":"triaditsa",
  "trianta":"ialysos","trifail":"trbovlje",
  "trinco":"trincomalee","tripolis libya":"tripoli",
  "troeschina":"troieshchyna","trst":"trieste",
  "truru":"truro","trynopol":"trinapolis",
  "tsaitien":"caidian","tschernowitz brno":"cernovice",
  "tschimice":"cimice","tselino grad":"astana",
  "tsi":"thursday","tso tun":"jordan",
  "ttdi":"taman tun drive ismail","tuchtlan":"tuxtla gutierrez",
  "tuckum":"tukums","tukiji":"tsukiji",
  "tungcheng":"dongcheng","tungchou":"tongzhou",
  "tunsan":"dunsan","tuo":"taupo",
  "turah":"tora","turksibsky":"turksib",
  "turnau":"turnov","turramurra north":"north turramurra",
  "tursunzade":"tursunzoda","tusnadfurdo":"baile tusnad",
  "tusuros":"tozeur","tuytepa":"toy tepa",
  "twantay":"twante","twt":"bongao",
  "tyn":"taiyuan","tzapopantli":"zapopan",
  "uah":"vaipaee","uap":"hakahau",
  "uch tepa":"uchtepa","udonthani":"udon thani",
  "ukhiya":"ukhia","ukkel":"uccle",
  "ulangom":"ulaangom","ulgii":"olgii",
  "uln":"ulaanbaatar","ulqin":"ulcinj",
  "ulrikasborg":"ullanlinna","unayzah":"unaizah",
  "unjarga":"nesseby","unpyong":"eunpyeong",
  "upper fern tree gully":"upper ferntree gully","upper pakenham":"pakenham upper",
  "uratube":"istaravshan","urc":"urumqi",
  "uskub":"skopje","utayqah":"al utayqah",
  "uteiqah":"al utayqah","uttora":"uttara",
  "uus":"yuzhno sakhalinsk","vaellingby":"vallingby",
  "vaga":"beja","valladolid michoacan":"morelia",
  "valley brisbane":"fortitude valley","vallgard":"vallila",
  "vanloese":"vanlose","vasantkunj":"vasant kunj",
  "vasilkov":"vasylkiv","vekony":"vrakuna",
  "veliko turnovo":"veliko tarnovo","vescera":"biskra",
  "victor harbour":"victor harbor","victoria park east":"east victoria park",
  "victoria pt":"kawthaung","vila salazar":"ndalatando",
  "vila trigo de morais":"chokwe","vilanculo":"vilanculos",
  "villa pereira de eca":"ondjiva","villa sanjurjo":"al hoceima",
  "villacarlos":"es castell","ville marie":"montreal",
  "vimannagar":"viman nagar","vinogradar":"vynohradar",
  "vishoek":"fish hoek","vladaia":"vladaya",
  "vladivostock":"vladivostok","vli":"pt vila",
  "vorst brussels":"forest","vozdovatz":"vozdovac",
  "vrachar":"vracar","vuzrazhdane":"vazrazhdane",
  "vvo":"vladivostok","vydubichi":"vydubychi",
  "waddan":"weddan","wadi dawasir":"wadi ad dawasir",
  "wafangtien":"wafangdian","wafra":"al wafra",
  "wahran algeria":"oran","waitan":"the bund",
  "wajh":"al wajh","waka trocka":"traku voke",
  "wanchai":"wan chai","wanchou":"wanzhou",
  "wangsamaju":"wangsa maju","wasserstadt budapest":"vizivaros",
  "waterloo texas":"austin","watermaal bosvoorde":"watermael boitsfort",
  "wathbah":"al wathbah","weinberge prague":"vinohrady",
  "weinern":"vajnory","wellawatta":"wellawatte",
  "wenden latvia":"cesis","werki":"verkiai",
  "werschowitz":"vrsovice","west amager":"amager west",
  "west brunswick":"brunswick west","west hamilton":"hamilton west",
  "west heidelberg":"heidelberg west","west holland park":"holland park west",
  "west lane cove":"lane cove west","west novi zagreb":"novi zagreb west",
  "west saint kilda":"saint kilda west","west woodville":"woodville west",
  "westmannaeyjar":"vestmannaeyjar","whitsuntide vanuatu":"pentecost",
  "wilampole":"vilijampole","wildenschwert":"usti nad orlici",
  "windisch graz":"slovenj gradec","wissotschan":"vysocany",
  "wju":"wonju","wka":"wanaka",
  "wnp":"naga","wnr":"windorah",
  "wolkenstein":"selva di val gardena","wolokumpie":"valakampiai",
  "wolvegea":"wolvega","wolz":"wiltz",
  "wongtaisin":"wong tai sin","wuching":"wuqing",
  "wuh":"wuhan","wujda":"oujda",
  "wukair":"al wukair","wukaisha":"wu kai sha",
  "wulung":"wulong","wwk":"wewak",
  "xallapan":"xalapa","xauen":"chefchaouen",
  "xberg":"kreuzberg","xiy":"xian",
  "xmn":"xiamen","xsp":"seletar",
  "y fenni":"abergavenny","y gelli gandryll":"hay on wye",
  "yaakw daat":"yakutat","yakhchi abad":"yakhchiabad",
  "yakhshid":"yaqshid","yakkasaray":"yakkasaroy",
  "yaloveny":"ialoveni","yangchon":"yangcheon",
  "yangier":"yangiyer","yaumatei":"yau ma tei",
  "yavan":"yovon","yefren":"yafran",
  "yehud":"yehud monosson","yenchao":"yanchao",
  "yenipazar":"novi pazar","yenshou":"yanshou",
  "yermasoyia":"germasogeia","yeroskipou":"geroskipou",
  "yongdo":"yeongdo","yonje":"yeonje",
  "yonsu":"yeonsu","youido":"yeouido",
  "yr eglwys newydd":"whitchurch","yuching":"yujing",
  "yuehlu":"yuelu","yungshuewan":"yung shue wan",
  "yunusabad":"yunusobod","yunyen":"yunyan",
  "yupei":"yubei","yurakuchou":"yurakucho",
  "yurmala":"jurmala","yusef abad":"yousef abad",
  "yusong":"yuseong","yuzhnosakhalinsk":"yuzhno sakhalinsk",
  "zabelsdorf":"niebuszewo","zaci":"valladolid",
  "zalengei":"zalingei","zarzecze":"uzupis",
  "zhana uzen":"zhanaozen","zheleznica":"zheleznitsa",
  "zhetysai":"zhetysay","zhulyany":"zhuliany",
  "zimpel":"sepolno","ziqua":"zaghouan",
  "zizkow":"zizkov","zlitin":"zliten",
  "zuerich":"zurich","zulfi":"az zulfi",
  "zunmod":"zuunmod","zuwwarah":"zuwara",
  "zwierzyniec vilnius":"zverynas","zyrmuny":"zirmunai",
  /* 第7輪（2026-12-21）：地理寫法再補細，UTC+14→-12 逐帶，
     區／鄰里／村落／二三級行政區／歷史原住民羅馬字／無歧義機場碼；
     同名歧義、泛用值（cape/spanish/florida…）、城市→國名州名不收。 */
  /* UTC+14~+8 (334) */
  "abasiri":"abashiri","aidu wakamatu":"aizu wakamatsu",
  "air keroh":"ayer keroh","anting":"anding",
  "anzyo":"anjo","asibetu":"ashibetsu",
  "asiya":"ashiya","atugi":"atsugi",
  "bandar sri begawan":"bandar seri begawan","betupu":"beppu",
  "birobidjan":"birobidzhan","burramatta":"parramatta",
  "cagayan de misamis":"cagayan de oro","changchih":"changzhi",
  "changhung":"jangheung","changnyong":"changnyeong",
  "changpin":"changbin","changsong":"jangseong",
  "chaochou":"chaozhou","chiahsien":"jiaxian",
  "chiali":"jiali","chiatung":"jiadong",
  "chiehting":"qieding","chienchen":"qianzhen",
  "chienshih":"jianshi","chihshang":"chishang",
  "chiku":"qigu","chinchew":"quanzhou",
  "chinchon":"jincheon","chinhu":"jinhu",
  "chinning":"jinning","chinsha":"jinsha",
  "chishan":"qishan","chiuju":"jiuru",
  "chiunglin":"qionglin","chongsong":"cheongsong",
  "chuangwei":"zhuangwei","chuchi":"zhuqi",
  "chukuang":"juguang","chungliao":"zhongliao",
  "chungnang":"jungnang","chungpu":"zhongpu",
  "chuolan":"zhuolan","chushan":"zhushan",
  "chutang":"zhutang","chutien":"zhutian",
  "cju":"jeju","daitotei":"datong",
  "danshui":"tamsui","dihua":"urumqi",
  "dilao":"paco","djokjakarta":"yogyakarta",
  "dps":"denpasar","ehrlin":"erlin",
  "ehrlun":"erlun","fuhsing":"fuxing",
  "gotou":"goto","gusinoozersk":"gusinoozyorsk",
  "haituan":"haiduan","hampyong":"hampyeong",
  "hatimantai":"hachimantai","hatinohe":"hachinohe",
  "hkg":"hong kong","hoping":"heping",
  "houlung":"houlong","houpi":"houbi",
  "hozan":"fengshan","hsiaying":"xiaying",
  "hsichou":"xizhou","hsihu":"xihu",
  "hsikang":"xigang","hsiluo":"xiluo",
  "hsinhua":"xinhua","hsinshih":"xinshi",
  "hsiushui":"xiushui","hsiyu":"xiyu",
  "hsuehchia":"xuejia","huhsi":"huxi",
  "hukagawa":"fukagawa","hukutu":"fukutsu",
  "hussa":"fussa","huzimi":"fujimi",
  "hyuuga":"hyuga","iakutsk":"yakutsk",
  "ichu":"yizhu","irong irong":"iloilo",
  "isigaki":"ishigaki","isikari":"ishikari",
  "itikikusikino":"ichikikushikino","itinohe":"ichinohe",
  "itinoseki":"ichinoseki","itosima":"itoshima",
  "jenai":"renai","juzhno sachalinsk":"yuzhno sakhalinsk",
  "kafagway":"baguio","kamaisi":"kamaishi",
  "kamberri":"canberra","kampung admiralty":"kampong admiralty",
  "kampung bahru":"kampong bahru","kampung ubi":"kampong ubi",
  "kandavu":"kadavu","kangdong":"gangdong",
  "kangso":"gangseo","kaoshu":"gaoshu",
  "karatu":"karatsu","kasima":"kashima",
  "kawanisi":"kawanishi","kharbin":"harbin",
  "kiakhta":"kyakhta","kidugawa":"kizugawa",
  "kiirun":"keelung","kikuti":"kikuchi",
  "kituki":"kitsuki","kobdo":"khovd",
  "koksong":"gokseong","kokubunzi":"kokubunji",
  "koukourarata":"pt levy","kounan":"konan",
  "kouriyama":"koriyama","kousi":"koshi",
  "kuangfu":"guangfu","kuanhsi":"guanxi",
  "kuanmiao":"guanmiao","kuanshan":"guanshan",
  "kuanyin":"guanyin","kueijen":"guiren",
  "kukeng":"gukeng","kul":"kuala lumpur",
  "kumarangk":"hindmarsh","kumezima":"kumejima",
  "kungkuan":"gongguan","kungliao":"gongliao",
  "kunie":"isle of pines","kunitati":"kunitachi",
  "kuohsing":"guoxing","kurye":"gurye",
  "kusatu":"kusatsu","kushan":"gushan",
  "kusima":"kushima","kuzi":"kuji",
  "kweihwa":"hohhot","kwuntong":"kwun tong",
  "kyeryong":"gyeryong","kyoutanabe":"kyotanabe",
  "laichikok":"lai chi kok","lauru":"choiseul",
  "liehyu":"lieyu","likang":"ligang",
  "linlo":"linluo","linpien":"linbian",
  "liukuei":"liugui","loyaute":"loyalty",
  "luchou":"luzhou","luchu":"luzhu",
  "luku":"lugu","lungchi":"longqi",
  "lunpei":"lunbei","lutsao":"lucao",
  "maj":"majuro","makira":"saint cristobal",
  "mamanutha":"mamanuca","matakitaki a kupe":"cape palliser",
  "matusaka":"matsusaka","matuura":"matsuura",
  "mingchien":"mingjian","miyakonozyou":"miyakonojo",
  "miyakozima":"miyakojima","moiyen":"meizhou",
  "monbetu":"monbetsu","mount dore":"mont dore",
  "mudurup":"cottesloe","mukou":"muko",
  "mungyong":"mungyeong","muren":"moron",
  "musasino":"musashino","mutu":"mutsu",
  "nagaokakyou":"nagaokakyo","nahodka":"nakhodka",
  "nankan":"nangan","nanyou":"nanyo",
  "nanzyo":"nanjo","neriungri":"neryungri",
  "ngau":"gau","nihonmatu":"nihonmatsu",
  "nikolayevsk na amure":"nikolaevsk na amure","nisihara":"nishihara",
  "nisinoomote":"nishinoomote","nitinan":"nichinan",
  "nueva vergara":"davao","oimiakon":"oymyakon",
  "oodate":"odate","oofunato":"ofunato",
  "oogaki":"ogaki","oogimi":"ogimi",
  "ooita":"oita","ookawa":"okawa",
  "oomura":"omura","oonozyo":"onojo",
  "ootu":"otsu","oumihachiman":"omihachiman",
  "ousyu":"oshu","paiho":"baihe",
  "paisha":"baisha","paoan":"baoan",
  "paochung":"baozhong","peikan":"beigan",
  "peinan":"beinan","peipu":"beipu",
  "pek":"beijing","pelabuhan klang":"pt klang",
  "pengchau":"peng chau","provideniia":"provideniya",
  "puhsin":"puxin","pusanjin":"busanjin",
  "putz":"puzi","pyeongyang":"pyongyang",
  "raichikhinsk":"raychikhinsk","rittou":"ritto",
  "sanchih":"sanzhi","sanhsing":"sanxing",
  "satumasendai":"satsumasendai","sawangan":"legazpi",
  "seanggangga":"seaqaqa","severobaikalsk":"severobaykalsk",
  "shamshuipo":"sham shui po","shengkang":"shengang",
  "sheungwan":"sheung wan","shihmen":"shimen",
  "shihtan":"shitan","shihtzu":"shizi",
  "shuanghsi":"shuangxi","shueili":"shuili",
  "shueilin":"shuilin","shueishang":"shuishang",
  "sibusi":"shibushi","sidukuisi":"shizukuishi",
  "sima":"shima","simabara":"shimabara",
  "sincheng":"xincheng","sining":"xining",
  "sinkang":"xingang","sinpu":"xinpu",
  "sinshe":"xinshe","sinsing":"xinxing",
  "sinyi":"xinyi","sinyuan":"xinyuan",
  "sirakawa":"shirakawa","souma":"soma",
  "sovetskaia gavan":"sovetskaya gavan","spassk dalniy":"spassk dalny",
  "suduka":"suzuka","svobodnyi":"svobodny",
  "szuhu":"sihu","taan":"daan",
  "taihsi":"taixi","taipao":"taibao",
  "tajen":"daren","takaraduka":"takarazuka",
  "takasima":"takashima","taliao":"daliao",
  "talin":"dalin","tanjung katong":"tanjong katong",
  "tanyang":"danyang","tarntanya":"adelaide",
  "tarumidu":"tarumizu","tashe":"dashe",
  "tashu":"dashu","tawu":"dawu",
  "tayuan":"dayuan","tazimi":"tajimi",
  "tbu":"nuku alofa","tchita":"chita",
  "te papaioea":"palmerston north","teluk ayer":"telok ayer",
  "tendou":"tendo","tienchung":"tianzhong",
  "tienliao":"tianliao","tigasaki":"chigasaki",
  "tikugo":"chikugo","tikusino":"chikushino",
  "tokasiki":"tokashiki","tongduchon":"dongducheon",
  "tonghae":"donghae","tongjak":"dongjak",
  "toono":"tono","touen":"taoyuan",
  "touwada":"towada","trw":"tarawa",
  "tsaochiao":"zaoqiao","tsengcheng":"zengcheng",
  "tsimshatsui":"tsim sha tsui","tsingyi":"tsing yi",
  "tsochen":"zuozhen","tsunghua":"conghua",
  "tukumi":"tsukumi","tungho":"donghe",
  "tungsiao":"tongxiao","tungyin":"dongyin",
  "turumi":"tsurumi","tusima":"tsushima",
  "tuzuki":"tsuzuki","tymovskoe":"tymovskoye",
  "tyohu":"chofu","tzukuan":"ziguan",
  "tzutung":"citong","uiryong":"uiryeong",
  "uresino":"ureshino","ussuriisk":"ussuriysk",
  "utasinai":"utashinai","verhoiansk":"verkhoyansk",
  "viliuisk":"vilyuysk","waichow":"huizhou",
  "wairewa":"little river","whampoa":"huangpu",
  "wongchukhang":"wong chuk hang","wuchi":"wuqi",
  "wuchieh":"wujie","wujih":"wuri",
  "wuku":"wugu","yahata":"yawata",
  "yatusiro":"yatsushiro","yenpu":"yanpu",
  "yenshui":"yanshui","yks":"yakutsk",
  "yokkaiti":"yokkaichi","yongdong":"yeongdong",
  "yuchih":"yuchi","yungan":"yongan",
  "yungching":"yongjing","yuri honzyou":"yuri honjo",
  "yuubari":"yubari","ziyugaoka":"jiyugaoka",
  "zusi":"zushi","zyouyou":"joyo",
  /* UTC+7~+5 (199) */
  "angamali":"angamaly","angthong":"ang thong",
  "aonang":"ao nang","ayuthaya":"ayutthaya",
  "badinh":"ba dinh","ban lung":"banlung",
  "baneshwar":"baneshwor","bangkoknoi":"bangkok noi",
  "bangplat":"bang phlat","bangrak":"bang rak",
  "bangsue":"bang sue","banjar masin":"banjarmasin",
  "banmaw":"bhamo","baoloc":"bao loc",
  "basundhara":"bashundhara","bbi":"bhubaneswar",
  "bdj":"banjarmasin","benthanh":"ben thanh",
  "besi sahar":"besisahar","binhchanh":"binh chanh",
  "binhthanh":"binh thanh","birendra nagar":"birendranagar",
  "boeung keng kang":"boeng keng kang","borivli":"borivali",
  "brahman baria":"brahmanbaria","bwa":"siddharthanagar",
  "bzl":"barishal","ccu":"kolkata",
  "cgp":"chattogram","chaiyapoom":"chaiyaphum",
  "chaktomuk":"phnom penh","chattagram":"chattogram",
  "chaudoc":"chau doc","cherrapunji":"sohra",
  "chingleput":"chengalpattu","cnx":"chiang mai",
  "colpetty":"kollupitiya","conjeevaram":"kanchipuram",
  "cuchi":"cu chi","dac":"dhaka",
  "davangere":"davanagere","dbn":"dalbandin",
  "dea":"dera ghazi khan","dhan mondi":"dhanmondi",
  "dhi":"dhangadhi","dienbienphu":"dien bien phu",
  "dindaeng":"din daeng","dli":"da lat",
  "dmu":"dimapur","dongda":"dong da",
  "dongxoai":"dong xoai","einsein":"insein",
  "gacchibowli":"gachibowli","gto":"gorontalo",
  "gwd":"gwadar","haiduong":"hai duong",
  "hkt":"phuket","hoian":"hoi an",
  "houei sai":"houayxay","hpaan":"hpa an",
  "hri":"hambantota","huaikwang":"huai khwang",
  "isb":"islamabad","ixc":"chandigarh",
  "jdh":"jodhpur","jhenaidaha":"jhenaidah",
  "jlr":"jabalpur","jrh":"jorhat",
  "kaeb":"kep","kaw ka reik":"kawkareik",
  "kawthoung":"kawthaung","kazhakuttam":"kazhakkoottam",
  "kbv":"krabi","kdi":"kendari",
  "kdu":"skardu","keamari":"kemari",
  "khemarak phoumin":"koh kong","khi":"karachi",
  "kloengkoeng":"klungkung","kota mobagu":"kotamobagu",
  "koteshwar":"koteshwor","kritipur":"kirtipur",
  "ktm":"kathmandu","laboean badjo":"labuan bajo",
  "labuanbajo":"labuan bajo","lbj":"labuan bajo",
  "lhe":"lahore","lomanthang":"lo manthang",
  "longbien":"long bien","longxuyen":"long xuyen",
  "louang namtha":"luang namtha","luang phrabang":"luang prabang",
  "maha chai":"samut sakhon","mahasthan garh":"mahasthangarh",
  "mailapore":"mylapore","makasar":"makassar",
  "malleswaram":"malleshwaram","mamudju":"mamuju",
  "masulipatnam":"machilipatnam","mdl":"mandalay",
  "meanchey":"mean chey","mercara":"madikeri",
  "mgz":"myeik","mohammad pur":"mohammadpur",
  "monywar":"monywa","mrauk oo":"mrauk u",
  "mrohaung":"mrauk u","myit kyina":"myitkyina",
  "myq":"mysuru","narathivas":"narathiwat",
  "narayanghat":"narayangarh","naungcho":"nawnghkio",
  "nhabe":"nha be","nong khiau":"nong khiaw",
  "nongkaem":"nong khaem","nowrangpur":"nabarangpur",
  "nyaung oo":"nyaung u","nyt":"naypyidaw",
  "oedjoeng pandang":"makassar","oht":"kohat",
  "padangbai":"padang bai","pahar ganj":"paharganj",
  "paksan":"pakxan","panchagar":"panchagarh",
  "pangkalan boen":"pangkalan bun","pasikuda":"pasikudah",
  "payao":"phayao","phanthiet":"phan thiet",
  "phongsali":"phongsaly","phonsavanh":"phonsavan",
  "phumyhung":"phu my hung","phunhuan":"phu nhuan",
  "phyathai":"phaya thai","pkr":"pokhara",
  "plei ku":"pleiku","pnh":"phnom penh",
  "pnq":"pune","poeroek tjahoe":"puruk cahu",
  "posat":"pursat","poulo condore":"con dao",
  "prakhanong":"phra khanong","preak pnov":"prek pnov",
  "pxu":"pleiku","pyinoolwin":"pyin oo lwin",
  "quilandy":"koyilandy","ratburi":"ratchaburi",
  "rgn":"yangon","rjh":"rajshahi",
  "sadec":"sa dec","sakhu":"sankhu",
  "sakon nakorn":"sakon nakhon","samneua":"sam neua",
  "samutprakarn":"samut prakan","sanoer":"sanur",
  "sensok":"sen sok","sgn":"ho chi minh",
  "shonargaon":"sonargaon","shwe pyi tha":"shwepyitha",
  "singburi":"sing buri","siraj gonj":"sirajganj",
  "skz":"sukkur","soctrang":"soc trang",
  "soembawa besar":"sumbawa besar","songkla":"songkhla",
  "srirampur":"serampore","stoeng treng":"stung treng",
  "suphanburi":"suphan buri","svayrieng":"svay rieng",
  "takhmau":"ta khmau","talingchan":"taling chan",
  "tanah gerogot":"tanah grogot","tej gaon":"tejgaon",
  "tha khaek":"thakhek","thanhhoa":"thanh hoa",
  "thanhxuan":"thanh xuan","thibaw":"hsipaw",
  "thin gan gyun":"thingangyun","thonglor":"thong lo",
  "thripunithura":"tripunithura","tiruvottiyur":"thiruvottiyur",
  "toliganj":"tollygunge","tonle basak":"tonle bassac",
  "trinkomalee":"trincomalee","trv":"thiruvananthapuram",
  "tughlaqabad":"tughlakabad","tvy":"dawei",
  "udumalaipettai":"udumalpet","upg":"makassar",
  "vangvieng":"vang vieng","vdh":"dong hoi",
  "vns":"varanasi","vte":"vientiane",
  "vtz":"visakhapatnam","wagah":"wahga",
  "wgp":"waingapu","wiang chan":"vientiane",
  "wns":"nawabshah","yannawa":"yan nawa",
  "yerwada":"yerawada",
  /* UTC+5~+3 (200) */
  "abovian":"abovyan","abu rummaneh":"abu rummana",
  "ad dasma":"dasma","adh dhaher":"dhaher",
  "adh dhayd":"dhaid","akademicheskiy":"akademichesky",
  "al adailiya":"adailiya","al adliyah":"adliya",
  "al andalus":"andalous","al athaiba":"azaiba",
  "al awabi":"awabi","al awir":"aweer",
  "al baha":"al bahah","al budayya":"budaiya",
  "al fallujah":"fallujah","al faw":"faw",
  "al ghaydah":"ghaydah","al hamriyah":"hamriyah",
  "al hufuf":"hofuf","al khaburah":"khaburah",
  "al khuwair":"khuwair","al mansour":"mansour",
  "al mazzeh":"mazzeh","al mushrif":"mushrif",
  "al mutla":"mutlaa","al muwaiji":"muwaiji",
  "al qibla":"qibla","al qudaybiyah":"gudaibiya",
  "al qusais":"qusais","al ulayya":"olaya",
  "al warqa":"warqa","al wathba":"wathba",
  "antiphellos":"kas","ar rabiyah":"rabia",
  "ar raffa":"raffa","ar rifa":"riffa",
  "ar rolla":"rolla","ar rumaithiya":"rumaithiya",
  "ar rutba":"rutba","arbid":"irbid",
  "as sabahiya":"sabahiya","as sahlah":"sehla",
  "as satwa":"satwa","as subiyah":"subiya",
  "as suwayq":"suwaiq","asb":"ashgabat",
  "asela":"asella","ash shamiya":"shamiya",
  "asosa":"assosa","awz":"ahvaz",
  "ayt":"antalya","balakhany":"balakhani",
  "balcad":"balad","bani yas":"baniyas",
  "basargechar":"vardenis","berdzor":"lachin",
  "berezovskiy":"berezovsky","bgw":"baghdad",
  "bhk":"bukhara","binagady":"binagadi",
  "bjb":"bojnord","bogatoye":"bogatoe",
  "borzhomi":"borjomi","bukhoro":"bukhara",
  "buulo burte":"bulo burto","buz":"bushehr",
  "cadale":"adale","candahar":"kandahar",
  "chaikovsky":"chaykovsky","chapayevsk":"chapaevsk",
  "charjew":"turkmenabat","crz":"turkmenabat",
  "dashhovuz":"dashoguz","deir az zur":"deir ez zor",
  "deraa":"daraa","dersim":"tunceli",
  "desie":"dessie","deynile":"daynile",
  "dhuusamarreeb":"dhusamareb","dilizhan":"dilijan",
  "dmb":"taraz","doh":"doha",
  "dxb":"dubai","dyu":"dushanbe",
  "dzhabrail":"jabrayil","ebl":"erbil",
  "ekb":"yekaterinburg","enotayevka":"enotaevka",
  "esb":"ankara","etkul":"yetkul",
  "evlakh":"yevlakh","fizuli":"fuzuli",
  "fjr":"fujairah","garbahaarey":"garbaharey",
  "geokchay":"goychay","gsm":"qeshm",
  "guriceel":"guriel","guw":"atyrau",
  "gyd":"baku","gzw":"qazvin",
  "hamah":"hama","hawally":"hawalli",
  "hea":"herat","hirath":"herat",
  "hoktemberyan":"armavir","huriwaa":"heliwa",
  "hvalynsk":"khvalynsk","ikryanoye":"ikryanoe",
  "jaleeb":"jleeb al shuyoukh","jubeiha":"jubaiha",
  "kaahda":"kahda","kadikeuy":"kadikoy",
  "kamishli":"qamishli","kastamuni":"kastamonu",
  "kgf":"karaganda","kharput":"harput",
  "khd":"khorramabad","khokand":"kokand",
  "khowst":"khost","khyrdalan":"khirdalan",
  "kirk kilise":"kirklareli","kondoz":"kunduz",
  "kopeisk":"kopeysk","kuf":"samara",
  "kumayri":"gyumri","kutais":"kutaisi",
  "kya":"konya","kyurdamir":"kurdamir",
  "kzn":"kazan","lwn":"gyumri",
  "mahut":"mahout","manbidj":"manbij",
  "mardakyany":"mardakan","marj al hamam":"marj al hammam",
  "mct":"muscat","medine":"medina",
  "mehtar lam":"mihtarlam","mhd":"mashhad",
  "mocha":"mokha","mousul":"mosul",
  "moutsamoudou":"mutsamudu","muwaileh":"muwailih",
  "naj":"nakhchivan","nishabur":"nishapur",
  "njc":"nizhnevartovsk","njf":"najaf",
  "nma":"namangan","novosergeevka":"novosergievka",
  "novospasskoye":"novospasskoe","nqz":"astana",
  "nux":"novy urengoy","ohs":"sohar",
  "omh":"urmia","osb":"mosul",
  "pagman":"paghman","pirshaghi":"pirshagi",
  "pyt yakh":"pytyakh","qalali":"galali",
  "qostanai":"kostanay","qurtuba":"qortuba",
  "ras al ain":"ras al ayn","rawanduz":"rawandiz",
  "riy":"mukalla","ruh":"riyadh",
  "sadah":"saada","sadeghiyeh":"sadeghieh",
  "salala":"salalah","salehard":"salekhard",
  "salyany":"salyan","sarobi":"surobi",
  "selymbria":"silivri","sengilei":"sengiley",
  "shayxontohur":"shaykhantahur","stavropol na volge":"tolyatti",
  "sweifieh":"sweifiyeh","syz":"shiraz",
  "tadjurah":"tadjoura","taldyqorgan":"taldykorgan",
  "telav":"telavi","tesseney":"teseney",
  "tjm":"tyumen","tju":"kulob",
  "tmj":"termez","trapezus":"trabzon",
  "tsakhkadzor":"tsaghkadzor","tselinnoye":"tselinnoe",
  "tshinvali":"tskhinvali","tzx":"trabzon",
  "ukk":"oskemen","ulv":"ulyanovsk",
  "vog":"volgograd","volzhskiy":"volzhsky",
  "vourla":"urla","waaberi":"waberi",
  "waliso":"woliso","wani":"ouani",
  "yekibastuz":"ekibastuz","yelabuga":"elabuga",
  "zahidan":"zahedan","zengan":"zanjan",
  /* UTC+2~0 Europe (380) */
  "a bhruaich":"fraserburgh","a guarda":"la guardia",
  "a illa de arousa":"isla de arosa","a pobra de trives":"puebla de trives",
  "a pobra south caraminal":"puebla south caraminal","a pontenova":"puente nuevo",
  "aat":"ath","aia":"aya",
  "alisgiani":"ghisonaccia","allamhagh":"alloa",
  "allt bhroc":"broxburn","alzira":"alcira",
  "amorebieta etxano":"amorebieta echano","an baile meanach":"ballymena",
  "an chorr chriochach":"cookstown","an neidin":"kenmare",
  "an pointe":"warrenpoint","an taonach":"nenagh",
  "an tinbhear mhor":"arklow","an toban":"oban",
  "anar":"inari","aramaio":"aramayona",
  "ard mhic nasca":"holywood","ard ruighe":"airdrie",
  "arrasate":"mondragon","arviesjavrrie":"arvidsjaur",
  "atarrabia":"villava","ath dara":"adare",
  "aurenga":"orange","backas":"pakkala",
  "baggbole":"pakila","bahcavuotna":"batsfjord",
  "bahccavuotna":"balsfjord","baile chloichridh":"pitlochry",
  "baile dhunleibhe":"livingston","baile eilidh":"helensburgh",
  "baile na heaglais":"kirkwall","balak":"ballangen",
  "baltischport":"paldiski","banyeres de mariola":"baneres",
  "barakaldo":"baracaldo","baratfalu":"monchhof",
  "bartreng":"bertrange","bastvik":"saunalahti",
  "bazargic":"dobrich","beardu":"bardu",
  "becs":"vienna","bellenz":"bellinzona",
  "belovar":"bjelovar","bergara":"vergara",
  "betowo":"bytow","biddamassargia":"villamassargia",
  "biissen":"bissen","birze":"birzai",
  "biskopicy":"bischofswerda","bistritz":"bistrita",
  "blaia":"blaye","blar ghobharaidh":"blairgowrie",
  "bolchen":"boulay moselle","bolwa":"balvi",
  "borgworm":"waremme","bortre tolo":"taka toolo",
  "breanek":"saint agnes","brura":"brora",
  "brux":"most","bun an phobail":"moville",
  "bun cranncha":"buncrana","caiseal an bharraigh":"castlebar",
  "caladh na creige":"stonehaven","calp":"calpe",
  "camas lang":"cambuslang","cangas d onis":"cangas de onis",
  "carraig na siuire":"carrick on suir","castiglione d aosta":"chatillon",
  "castras":"castres","cathair luaith":"carluke",
  "cathair saidhbhin":"cahersiveen","ceann fhail":"boness",
  "cerdanyola south valles":"sardanyola","cervinia":"breuil cervinia",
  "citta beland":"zejtun","cluainin":"manorhamilton",
  "coille an easbaig":"bishopbriggs","coriza":"korce",
  "croia":"kruje","cuartu":"quartu saint elena",
  "davvesiida":"lebesby","deba":"deva",
  "debrecin":"debrecen","deutsch piekar":"piekary slaskie",
  "diakovar":"djakovo","dielddanuorri":"tjeldsund",
  "diemrich":"deva","dikrech":"diekirch",
  "din tagell":"tintagel","dinh":"digne les bains",
  "dolina":"saint dorligo della valle","doneztebe":"santesteban",
  "draguinhan":"draguignan","drjezdzany":"dresden",
  "druskieniki":"druskinin kai","duinkerke":"dunkirk",
  "dulcigno":"ulcinj","dun bhlathain":"dunblane",
  "dun chailleann":"dunkeld","eadan doire":"edenderry",
  "eanodat":"enontekio","edingen":"enghien",
  "edintsy":"edinet","eglosvelyan":"mullion",
  "eilginn":"elgin","engolesme":"angouleme",
  "errenteria":"renteria","erriberri":"olite",
  "esch uelzecht":"esch south alzette","essa":"saltash",
  "etxarri aranatz":"echarri aranaz","fantsby":"vanttila",
  "farfar":"forfar","feanwalden":"veenwouden",
  "floreshty":"floresti","fowydh":"fowey",
  "freiburg im uechtland":"fribourg","fulelli":"folelli",
  "galdakao":"galdacano","gamlakarleby":"kokkola",
  "gares":"puente la reina","gargazon":"gargazzone",
  "gaubea":"valdegovia","geldenaken":"jodoigne",
  "georgenburg":"jurbarkas","gerdauen":"zheleznodorozhny",
  "getxo":"guecho","girkonjarga":"kirkenes",
  "glaris":"glarus","gloet":"kluuvi",
  "goritia":"gorizia","grodk":"spremberg",
  "grosskanizsa":"nagykanizsa","gwig":"gweek",
  "habmer":"hamaroy","had dingli":"dingli",
  "hammerfeasta":"hammerfest","hannuit":"hannut",
  "hasenpoth":"aizpute","hazparne":"hasparren",
  "hermoupoli":"ermoupoli","hogfors":"karkkila",
  "ignalino":"ignalina","ijo":"ii",
  "illmic":"illmitz","imtarfa":"mtarfa",
  "inbhir pheofharain":"dingwall","inga":"inkoo",
  "inis corthaidh":"enniscorthy","irunea":"pamplona",
  "ivggu":"skjervoy","janina":"ioannina",
  "jiellevarre":"gallivare","kaitans":"kaitaa",
  "kalkandelen":"tetovo","kamjenica":"chemnitz",
  "karjaa":"karis","kasko":"kaskinen",
  "kastelbell tschars":"castelbello ciardes","kaustby":"kaustinen",
  "kazlowa ruda":"kazlu ruda","kelliwik":"callington",
  "kielen":"kehlen","kione droghad":"onchan",
  "kocani":"kochani","koklax":"kauklahti",
  "komen":"comines","komorn":"komarno",
  "komrat":"comrat","konstanza":"constanta",
  "kopcseny":"kittsee","kotovsk":"hincesti",
  "kottby":"kapyla","kupiszki":"kupiskis",
  "kvevlax":"koivulahti","la rochela":"la rochelle",
  "la seu d urgell":"seo de urgel","la vila joiosa":"villajoyosa",
  "labiau":"polessk","ladubacka":"latokaski",
  "lamheyek":"mevagissey","landsberg an der warthe":"gorzow wielkopolski",
  "lasdehnen":"krasnoznamensk","lauis":"lugano",
  "laurahutte":"siemianowice slaskie","lauterburg":"lauterbourg",
  "leifear":"lifford","leim an bhradain":"leixlip",
  "lekeitio":"lequeitio","lekunberri":"lecumberri",
  "lentgen":"lintgen","lesaka":"lesaca",
  "leutschau":"levoca","lios tuathail":"listowel",
  "liptau saint nikolaus":"liptovsky mikulas","llangreu":"langreo",
  "loabak":"lavangen","lodsch":"lodz",
  "loslau":"wodzislaw slaski","lostwydhyel":"lostwithiel",
  "lublau":"stara lubovna","lubnjow":"luebbenau",
  "lulynn":"newlyn","luttich":"liege",
  "mainistir fhear mai":"fermoy","mainistir na buille":"boyle",
  "mala":"mallow","mals":"malles venosta",
  "manosca":"manosque","marghas yow":"marazion",
  "marienburgh":"aluksne","marling":"marlengo",
  "maryampol":"marijampole","maule":"mauleon licharre",
  "maxmo":"maksamaa","menen":"menin",
  "mikloshalma":"nickelsdorf","milhau":"millau",
  "miskovec":"miskolc","mointeach milic":"mountmellick",
  "monadh rois":"montrose","monnerech":"mondercange",
  "morfou":"morphou","munksnas":"munkkiniemi",
  "muoskavuotna":"masoy","muxia":"mugia",
  "na cealla beaga":"killybegs","nabrezina":"aurisina",
  "navuona":"kvanangen","neuhausel":"nove zamky",
  "neukuhren":"pionersky","neumarkt am mieresch":"targu mures",
  "neustadt an der waag":"nove mesto nad vahom","nezsider":"neusiedl am see",
  "nidderaanwen":"niederanven","niederbronn":"niederbronn les bains",
  "nijvel":"nivelles","niza":"nice",
  "noia":"noya","o grove":"el grove",
  "oiartzun":"oyarzun","okondo":"oquendo",
  "olars":"olari","omasvuotna":"storfjord",
  "onati":"onate","orany":"varena",
  "oravais":"oravainen","orkoien":"orcoyen",
  "palmnicken":"yantarny","pasaia":"pasajes",
  "paue":"pau","peiteng":"petange",
  "pennrynn":"penryn","petalax":"petolahti",
  "petrinia":"petrinja","pliberk":"bleiburg",
  "poio":"poyo","pollseath":"polzeath",
  "ponteareas":"puenteareas","pontedeume":"puentedeume",
  "porth ia":"saint ives","porth kovrek":"coverack",
  "porthysek":"pt isaac","porto south son":"pt south son",
  "poswol":"pasvalys","prad am stilfserjoch":"prato allo stelvio",
  "prely":"preili","preny":"prienai",
  "proveis":"proves","rah al gdid":"paola",
  "rappoltsweiler":"ribeauville","reimech":"remich",
  "repentabor":"monrupino","rhisga":"risca",
  "ribesella":"ribadesella","ripen":"ribe",
  "roeselare":"roulers","ros cre":"roscrea",
  "ros treabhair":"rostrevor","royen":"roja",
  "rysrudh":"redruth","saint boi de llobregat":"saint baudilio de llobregat",
  "saint cugat south valles":"saint cucufate south valles","saint didel":"saint die des vosges",
  "saint flur":"saint flour","saint fulgenci":"saint fulgencio",
  "saint joan d alacant":"saint juan de alicante","saint joan despi":"saint juan despi",
  "saint leonardo in passiria":"saint leonhard in passeier","saint lucija":"saint lucia",
  "saint martino in passiria":"saint martin in passeier","saint nyk":"saint nicolaasga",
  "saint sperau":"saint sperate","saint vicent south raspeig":"saint vicente south raspeig",
  "saint vid ob glini":"saint veit an der glan","salat":"saltdal",
  "salvaterra de mino":"salvatierra de mino","sara":"sare",
  "sassmacken":"valdemarpils","scheffleng":"schifflange",
  "schenna":"scena","schluderns":"sluderno",
  "schwitz":"schwyz","seisbierrum":"sexbierum",
  "sen austel":"saint austell","serajevo":"sarajevo",
  "shkodra":"shkoder","siders":"sierre",
  "sjoskog":"seutula","skanit":"skanland",
  "soadegilli":"sodankyla","sohrau":"zory",
  "soko":"soukka","soleczniki":"salcinin kai",
  "solnograd":"salzburg","sosnowitz":"sosnowiec",
  "south gravenbrakel":"braine le comte","soutomaior":"sotomayor",
  "spital ob dravi":"spittal an der drau","srath aibhne":"strathaven",
  "stajerski gradec":"graz","stanislaviv":"ivano frankivsk",
  "stinsel":"steinsel","stolpsk":"slupsk",
  "suessem":"sanem","sveaborg":"suomenlinna",
  "szepesbela":"spisska bela","taps":"tapa",
  "tenin":"knin","terrassa":"tarrasa",
  "thorenburg":"turda","tineu":"tineo",
  "tolo":"toolo","traskanda":"jarvenpaa",
  "tref y clawdd":"knighton","trentschin":"trencin",
  "tschakathurn":"cakovec","uciana":"utena",
  "uesca":"huesca","uharte arakil":"huarte araquil",
  "ulapul":"ullapool","ulten":"ultimo",
  "unsere liebe frau im walde saint felix":"senale saint felice","veroia":"veria",
  "vescuvatu":"vescovato","viana south bolo":"viana south bollo",
  "vicebsk":"vitebsk","viege":"visp",
  "vilafranca south penedes":"villafranca south panades","vilalba":"villalba",
  "vilanova i la geltru":"villanueva y geltru","vlora":"vlore",
  "wasselnheim":"wasselonne","waver":"wavre",
  "wejerowo":"wejherowo","werschitz":"vrsac",
  "weszprim":"veszprem","wetosow":"vetschau",
  "wetschau":"vetschau","wezet":"vise",
  "wieselburg":"mosonmagyarovar","wojerce":"hoyerswerda",
  "wollan":"velenje","wytmarsum":"witmarsum",
  "zabeln":"sabile","zarautz":"zarauz",
  "zestoa":"cestona","zillenmarkt":"zalau",
  "zinnik":"soignies","zitawa":"zittau",
  "zizur nagusia":"zizur mayor","zoug":"zug",
  "zumaia":"zumaya","zwikaw":"zwickau",
  /* UTC+2~0 Africa/Atlantic (334) */
  "abeshr":"abeche","abj":"abidjan",
  "aboukir":"abu qir","abu al matamir":"abu el matamir",
  "abu hummus":"abu humus","abv":"abuja",
  "acc":"accra","ad dakhila":"dekheila",
  "ad dilinj":"dilling","ad duayn":"el daein",
  "ad duqqi":"dokki","ae gams":"windhoek",
  "aga":"agadir","ait ben haddou":"ait benhaddou",
  "ajase":"pt novo","ajn":"anjouan",
  "akuapem akropong":"akropong","akyem oda":"oda",
  "al alamayn":"el alamein","al amiriyah":"amriya",
  "al anfoushi":"anfoushi","al asafrah":"asafra",
  "al azaritah":"azarita","al bardo":"le bardo",
  "al bayad":"el bayadh","al giza":"giza",
  "al hajib":"el hajeb","al ibrahimiyah":"ibrahimia",
  "al iskandariya":"alexandria","al jazaer":"algiers",
  "al jazair":"algiers","al jilfah":"djelfa",
  "al kaf":"le kef","al kufrah":"kufra",
  "al labban":"el labban","al maadi":"maadi",
  "al madiyah":"medea","al manar":"el manar",
  "al mania":"el menia","al manzah":"el menzah",
  "al matariyah":"matareya","al meghaier":"el meghaier",
  "al msilah":"msila","al mughayyir":"el meghaier",
  "al muhammadiyah":"mohammedia","al muhandisin":"mohandessin",
  "al muntazah":"montaza","al suways":"suez",
  "alamayn":"el alamein","alcazarquivir":"ksar el kebir",
  "alg":"algiers","alhucemas":"al hoceima",
  "amboim":"pt amboim","an nazur":"nador",
  "andoany":"hell ville","anse source dargent":"anse source d argent",
  "arquipelago dos bijagos":"bijagos","as samara":"smara",
  "asante bekwai":"bekwai","asante mampong":"mampong",
  "asi":"georgetown","asouan":"aswan",
  "ayt ibn haddu":"ait benhaddou","az zaqaziq":"zagazig",
  "badala bougou":"badalabougou","bajah":"beja",
  "bakos":"bacos","banningville":"bandundu",
  "barberton":"umjindi","belombre":"bel ombre",
  "bengasi":"benghazi","bhayi":"gqeberha",
  "bilbalogo":"bilbalogho","bilbays":"belbeis",
  "bin arus":"ben arous","bir bouragba":"bir bouregba",
  "bisikra":"biskra","bizerta":"bizerte",
  "bjl":"banjul","bko":"bamako",
  "bloem fontein":"bloemfontein","bobo djoulasso":"bobo dioulasso",
  "boumalne":"boumalne dades","bouna":"annaba",
  "bour said":"pt said","britstown":"brits",
  "bu izakarn":"bouizakarne","bujdur":"boujdour",
  "bulaq":"boulaq","bumaln dads":"boumalne dades",
  "bur safaga":"safaga","burj al arab":"borg el arab",
  "bushbuck ridge":"bushbuckridge","bvc":"sal rei",
  "bzv":"brazzaville","cai":"cairo",
  "casabranca":"casablanca","cidade do maio":"vila do maio",
  "cky":"conakry","cmn":"casablanca",
  "colomb bechar":"bechar","constantina":"constantine",
  "coomassie":"kumasi","cote dor":"cote d or",
  "damiette":"damietta","daoudiat":"daoudiate",
  "dar al bayda":"casablanca","dassasgo":"dassasgho",
  "dcheira el jihadia":"dcheira","die bougou":"diebougou",
  "disuq":"desouk","djemaa el fna":"jamaa el fna",
  "dla":"douala","dogon doutchi":"dogondoutchi",
  "dss":"dakar","dur":"durban",
  "dza":"mamoudzou","dzivaresekwa":"dzivarasekwa",
  "ed daein":"el daein","edinburgh seven seas":"edinburgh of the seven seas",
  "edubiase":"new edubiase","el agami":"agami",
  "el araiche":"larache","el cairo":"cairo",
  "el dilling":"dilling","el geneina":"geneina",
  "el giza":"giza","el haouaria":"haouaria",
  "el kelaa des sraghna":"kelaa sraghna","el kelaa mgouna":"kelaat mgouna",
  "el maamoura":"maamoura","el mansoura":"mansoura",
  "el montaza":"montaza","el qantara":"qantara",
  "el quseir":"quseir","el shatby":"shatby",
  "ellisras":"lephalale","etang sale":"l etang sale",
  "fasher":"el fasher","fayyum":"fayoum",
  "fenerive east":"fenoarivo atsinanana","fez el bali":"fes el bali",
  "fez el jedid":"fes el jedid","fih":"kinshasa",
  "fore cariah":"forecariah","fransch hoek":"franschhoek",
  "fuwah":"fuwwah","gbe":"gaborone",
  "geliz":"gueliz","ghalizan":"relizane",
  "ghardaqa":"hurghada","ghardayah":"ghardaia",
  "gharian":"gharyan","gizeh":"giza",
  "glaud":"pt glaud","glenhazel":"glen hazel",
  "groot brakrivier":"great brak river","guiza":"giza",
  "halfa al jadida":"new halfa","hammam al anf":"hammam lif",
  "hazy view":"hazyview","hellbourg":"hell bourg",
  "hippone":"annaba","hle":"jamestown",
  "hlohlolwane":"clocolan","hosh essa":"hawsh isa",
  "hre":"harare","hrg":"hurghada",
  "hurgada":"hurghada","idku":"edku",
  "ifni":"saint ifni","ile du north":"north island",
  "ilha do cabo":"ilha de luanda","ilha mocambique":"island of mozambique",
  "inbaba":"imbaba","ismailiya":"ismailia",
  "itay el barud":"itay al barud","jandubah":"jendouba",
  "janjanbureh":"janjangbureh","jarjis":"zarzis",
  "jeffreysbaai":"jeffreys bay","jemaa el fnaa":"jamaa el fna",
  "jijil":"jijel","jirbah":"djerba",
  "jnb":"johannesburg","kalaat mgouna":"kelaat mgouna",
  "kalum":"kaloum","kanikeli":"kani keli",
  "karmuz":"karmooz","kelaat sraghna":"kelaa sraghna",
  "kissi dougou":"kissidougou","klein brakrivier":"little brak river",
  "kom hamada":"kom hamadah","komasi":"kumasi",
  "kouli koro":"koulikoro","kulmim":"guelmim",
  "kulmima":"goulmima","kyebi":"kibi",
  "layoune":"laayoune","lbv":"libreville",
  "le caire":"cairo","louqsor":"luxor",
  "louxor":"luxor","lun":"lusaka",
  "luqsor":"luxor","luuga":"louga",
  "machadodorp":"entokozweni","makene":"makeni",
  "malakaal":"malakal","mansurah":"mansoura",
  "maritzburg":"pietermaritzburg","marzuqa":"merzouga",
  "mathurin":"pt mathurin","mbanza congo":"mbanza kongo",
  "mersa matruh":"marsa matruh","mfoa":"brazzaville",
  "mhamid":"mhamid el ghizlane","michelet":"ain el hammam",
  "misr al jadida":"heliopolis","misurata":"misrata",
  "mizdah":"mizda","mmo":"vila do maio",
  "moanda":"muanda","mocimboa praia":"mocimboa da praia",
  "moharram bey":"moharam bey","monti":"east london",
  "mossamedes":"namibe","mpm":"maputo",
  "mru":"pt louis","msu":"maseru",
  "muaskar":"mascara","murrakush":"marrakech",
  "naboomspruit":"mokgophong","nabul":"nabeul",
  "ndj":"ndjamena","ndjindji":"pt noire",
  "ndzuani":"anjouan","niyala":"nyala",
  "nkc":"nouakchott","nkuna":"brazzaville",
  "northeast pt":"north east pt","nuwadhibu":"nouadhibou",
  "nuwakshut":"nouakchott","nylstroom":"modimolle",
  "obeid":"el obeid","oduponkpehe":"kasoa",
  "oua":"ouagadougou","ouaga dougou":"ouagadougou",
  "paul pietersburg":"edumbe","paulpietersburg":"edumbe",
  "phc":"pt harcourt","philippeville":"skikda",
  "piet retief":"emkhondo","pieter maritzburg":"pietermaritzburg",
  "pilgrim rest":"pilgrims rest","plettenberg baai":"plettenberg bay",
  "pnr":"pt noire","porto luis":"pt louis",
  "pri":"praslin","pt clarence":"malabo",
  "pt luis":"pt louis","pt lyautey":"kenitra",
  "pt safaga":"safaga","qaitbay":"qaitbey",
  "qibili":"kebili","ras at tin":"ras el tin",
  "rba":"rabat","ribeira grande de santiago":"cidade velha",
  "rrg":"pt mathurin","saint comba":"waku kungo",
  "salt pond":"saltpond","samanud":"samannud",
  "sanstefano":"saint stefano","satif":"setif",
  "schuckmannsburg":"luhonono","shabanie":"zvishavane",
  "sharm el shaykh":"sharm el sheikh","sheikh zuweid":"sheikh zuwayd",
  "shepstone":"pt shepstone","shubrakhit":"shubra khit",
  "sidibelabbes":"saint bel abbes","sidibernoussi":"saint bernoussi",
  "sidibishr":"saint bishr","sidibouzid":"saint bouzid",
  "sidigaber":"saint gaber","sidimaarouf":"saint maarouf",
  "sigincoor":"ziguinchor","sikikda":"skikda",
  "ssh":"sharm el sheikh","stellen bosch":"stellenbosch",
  "stif":"setif","still bay":"stilbaai",
  "storm river":"storms river","sues":"suez",
  "surt":"sirte","swakopmunt":"swakopmund",
  "syene":"aswan","tamba kunda":"tambacounda",
  "tangiers":"tangier","tarrafal saint nicolau":"tarrafal de saint nicolau",
  "teixeira de sousa":"luau","tenguej":"rufisque",
  "teunguedj":"rufisque","thekwini":"durban",
  "tihert":"tiaret","tinbuktu":"timbuktu",
  "tizi wezzu":"tizi ouzou","tms":"saint tome",
  "tng":"tangier","tnr":"antananarivo",
  "tobruch":"tobruk","tolagnaro":"taolagnaro",
  "tombuctu":"timbuktu","tremecen":"tlemcen",
  "tunes":"tunis","turfloop":"mankweng",
  "um al aranib":"umm al aranib","um kadada":"umm kadada",
  "ungoggo":"ungogo","uxda":"oujda",
  "vila nova sintra":"nova sintra","wadd madani":"wad madani",
  "waenhuiskrans":"arniston","walfischbucht":"walvis bay",
  "wanaheda":"wanahenda","warqla":"ouargla",
  "waterval boven":"emgwenya","wdh":"windhoek",
  "witrivier":"white river","xaixai":"xai xai",
  "xweda":"ouidah","zifta":"zefta",
  "zse":"saint pierre","zuwila":"zuwaylah",
  /* UTC-1~-5 (325) */
  "abraham erbs mill":"waterloo","adawe":"ottawa",
  "aep":"buenos aires","agt":"ciudad south east",
  "agvituk":"hopedale","ainil":"valdivia",
  "ajos":"coronel oviedo","aldeia de saint pedro":"saint pedro da aldeia",
  "amoskeag":"manchester","anf":"antofagasta",
  "angmassalik":"tasiilaq","aqueduct":"welland",
  "armacao de buzios":"armacao dos buzios","arraial do tejuco":"diamantina",
  "asu":"asuncion","aukpaque":"fredericton",
  "barra do rio negro":"manaus","beverwijck":"albany",
  "billyburg":"williamsburg","birdtown":"simcoe",
  "black metropolis":"bronzeville","boriken":"puerto rico",
  "bourlamaque":"val dor","brc":"saint carlos de bariloche",
  "caiena":"cayenne","cap francais":"cap haitien",
  "capilla nueva de las viboras":"mercedes","capital ecologica":"curitiba",
  "cataraqui":"kingston","cbb":"cochabamba",
  "ccp":"concepcion","cgh":"saint paulo",
  "charcas":"sucre","chaurakawin":"osorno",
  "chebucto":"halifax","chevychase":"chevy chase",
  "chuquiago":"la paz","chuquisaca":"sucre",
  "cidade da bahia":"salvador","cidade da praia":"praia",
  "cidade das acacias":"joao pessoa","cidade das mangueiras":"belem",
  "cidade dos reis magos":"natal","cidade maravilhosa":"rio de janeiro",
  "cidade morena":"campo grande","cidna":"cedar isles dean",
  "ciudad de la paz de ayacucho":"la paz","ciudad de las columnas":"havana",
  "ciudad de las diagonales":"la plata","ciudad de los anillos":"saint cruz de la sierra",
  "ciudad de los crepusculos":"barquisimeto","ciudad de saint felipe y santiago de montevideo":"montevideo",
  "ciudad de todos los saint de la nueva rioja":"la rioja","ciudad primada":"baracoa",
  "ciudad senorial":"ponce","ciudad south cafe":"yauco",
  "ciudad south fin south mundo":"ushuaia","ciudad trujillo":"saint domingo",
  "coihaique":"coyhaique","colonia do sacramento":"colonia south sacramento",
  "comeau bay":"baie comeau","confluencia":"neuquen",
  "congonhas do campo":"congonhas","coritiba":"curitiba",
  "corsou":"curacao","cuna de la bandera":"rosario",
  "curral south rei":"belo horizonte","cushnoc":"augusta",
  "cuyaba":"cuiaba","desterro":"florianopolis",
  "ench":"hinche","epkwitk":"prince edward",
  "fernandina de jagua":"cienfuegos","fidi":"financial",
  "fiskenaesset":"qeqertarsuatsiaat","fln":"florianopolis",
  "flw":"saint cruz das flores","fort chimo":"kuujjuaq",
  "fort orange":"albany","fortaleza protectora argentina":"bahia blanca",
  "forty mile creek":"grimsby","fpo":"freeport",
  "fraserville":"riviere du loup","frogtown":"thomas dale",
  "fuerte independencia":"tandil","gateway to the north":"north bay",
  "goh":"nuuk","goias velho":"goias",
  "good neighbors":"buffalo","goose bay":"happy valley goose bay",
  "governors harbor":"governors harbour","goyania":"goiania",
  "gran gwav":"grand goave","gravelly bay":"pt colborne",
  "great whale river":"kuujjuarapik","gyn":"goiania",
  "harricana":"amos","hatties cove":"gander",
  "hav":"havana","head of the lake":"hamilton",
  "heart of the commonwealth":"worcester","hens and chickens harbour":"collingwood",
  "hochelaga":"montreal","hor":"horta",
  "hungry hollow":"georgetown","hyatts mills":"sherbrooke",
  "ile jesus":"laval","ilha da magia":"florianopolis",
  "insurance capital":"hartford","jampa":"joao pessoa",
  "jardin de la republica":"saint miguel de tucuman","jav":"ilulissat",
  "jhs":"sisimiut","jju":"qaqortoq",
  "kaaguasu":"caaguazu","kangerdlugssuaq":"kangerlussuaq",
  "kempenfeldt":"barrie","kenduskeag":"bangor",
  "kin":"kingston","kipukkak":"postville",
  "koartak":"quaqtaq","koyayke":"coyhaique",
  "la feliz":"mar south plata","la hoyada":"la paz",
  "la isla south encanto":"puerto rico","la novia south atlantico":"pt plata",
  "la perla south north":"antofagasta","la perla south south":"ponce",
  "la sultana south west":"mayaguez","la tacita south plata":"montevideo",
  "la tierra south sol amada":"maracaibo","la villa south capitan correa":"arecibo",
  "lakehead":"thunder bay","leaf bay":"tasiujaq",
  "leger corner":"dieppe","leyogan":"leogane",
  "lga":"new york","lic":"long island",
  "little odessa":"brighton beach","little thames":"stratford",
  "llajta":"cochabamba","llave south golfo":"havana",
  "lpb":"el alto","macayo":"maceio",
  "machells corners":"aurora","machigonne":"portland",
  "mackenzie":"linden","manaos":"manaus",
  "marim dos caetes":"olinda","marsh harbor":"marsh harbour",
  "martins tavern":"milton","mass avenue":"massachusetts avenue",
  "mauritsstad":"recife","mbj":"montego bay",
  "mdq":"mar south plata","melipulli":"pt montt",
  "menahkwesk":"saint john","menessetung":"goderich",
  "merrittsville":"welland","metropole da amazonia":"belem",
  "meyers creek":"belleville","mibale":"mirebalais",
  "minas de lavalleja":"minas","mooniyang":"montreal",
  "mundys bay":"midland","narssaq":"narsaq",
  "narssarssuaq":"narsarsuaq","nas":"nassau",
  "new thule":"qaanaaq","nickel capital":"sudbury",
  "normanton":"pt elgin","north station":"station north",
  "nossa senhora da luz dos pinhais":"curitiba","nossa senhora do desterro":"florianopolis",
  "nova colonia do sacramento":"colonia south sacramento","nto":"porto novo",
  "nuestra senora de la asuncion":"asuncion","nuestra senora de la asuncion de baracoa":"baracoa",
  "nuestra senora de la encarnacion de itapua":"encarnacion","nuestra senora de los milagros de caacupe":"caacupe",
  "nuestra senora de los remedios de rocha":"rocha","nuestra senora south pilar":"pilar",
  "nueva valencia south rey":"valencia","okay":"les cayes",
  "old harbor":"old harbour","paris dos tropicos":"manaus",
  "pauliceia":"saint paulo","payne bay":"kangirsuk",
  "pdl":"ponta delgada","penacook":"concord",
  "penetang":"penetanguishene","penetangore":"kincardine",
  "petit sault":"edmundston","pit":"pittsburgh",
  "plg":"prospect lefferts gardens","pmc":"pt montt",
  "podpe":"pt de paix","porto dos casais":"porto alegre",
  "poste de la baleine":"kuujjuarapik","povungnituk":"puvirnituq",
  "pt harrison":"inukjuak","pt la joie":"charlottetown",
  "pt madero":"puerto madero","pt principe":"camaguey",
  "pt sarnia":"sarnia","puerto aisen":"puerto aysen",
  "puerto bahia":"cobija","puerto presidente stroessner":"ciudad south east",
  "puq":"punta arenas","putuqsi":"potosi",
  "quchapampa":"cochabamba","quinnipiac":"new haven",
  "quisqueya":"hispaniola","rai":"praia",
  "rdu":"raleigh","ric":"richmond",
  "ros":"rosario","saint agustin de talca":"talca",
  "saint anne des pins":"sudbury","saint annes pt":"fredericton",
  "saint antoine de longueuil":"longueuil","saint antonio south salto":"salto",
  "saint bartolome de chillan":"chillan","saint bartolome de la serena":"la serena",
  "saint carlos de ancud":"ancud","saint catherines":"saint catharines",
  "saint cristobal de la habana":"havana","saint cruz de triana":"rancagua",
  "saint eugenio south cuareim":"artigas","saint fe de la vera cruz":"saint fe",
  "saint felipe de lerma":"salta","saint fernando de maldonado":"maldonado",
  "saint francisco de la selva de copiapo":"copiapo","saint fructuoso":"tacuarembo",
  "saint georges de l oyapock":"saint georges","saint germain de rimouski":"rimouski",
  "saint isabel de paso de los toros":"paso de los toros","saint jose de macapa":"macapa",
  "saint juan bautista de las misiones":"saint juan bautista","saint juan de los remedios":"remedios",
  "saint juan de vera de las siete corrientes":"corrientes","saint laurent maroni":"saint laurent du maroni",
  "saint maria de belem do grao para":"belem","saint maria de los angeles":"los angeles",
  "saint mateo de osorno":"osorno","saint pedro south durazno":"durazno",
  "saint sebastiao do rio de janeiro":"rio de janeiro","saint spiritus":"sancti spiritus",
  "saint tiago de castro":"castro","saint tiago de cuba":"santiago de cuba",
  "salta la linda":"salta","salvaleon de higuey":"higuey",
  "santi spiritus":"sancti spiritus","santiago de la nueva extremadura":"santiago",
  "santisima trinidad":"trinidad","saugeen":"southampton",
  "sbc":"saint bernardo do campo","scs":"saint caetano do south",
  "scu":"santiago de cuba","sdu":"rio de janeiro",
  "sfj":"kangerlussuaq","sfl":"saint filipe",
  "shawmut":"boston","sla":"salta",
  "sma":"vila do porto","smiths creek":"pt hope",
  "soteropolis":"salvador","south philly":"south philadelphia",
  "ssa":"salvador","sugluk":"salluit",
  "tacita de plata":"saint salvador de jujuy","taronto":"toronto",
  "temuko":"temuco","terra da garoa":"saint paulo",
  "terra da luz":"fortaleza","the big apple":"new york",
  "the hammer":"hamilton","the nati":"cincinnati",
  "the soo":"sault saint marie","therezina":"teresina",
  "three rivers":"trois rivieres","ti gwav":"petit goave",
  "tilsonburg":"tillsonburg","tiohtiake":"montreal",
  "tkaronto":"toronto","tosa":"wauwatosa",
  "tpa":"tampa","trimountaine":"boston",
  "uak":"narsarsuaq","umanak":"uummannaq",
  "unama ki":"cape breton","ush":"ushuaia",
  "valpo":"valparaiso","vcp":"campinas",
  "veneza brasileira":"recife","victoria de las tunas":"las tunas",
  "vil okap":"cap haitien","vila boa de goias":"goias",
  "vila nova do espirito saint":"vitoria","vila nova do poti":"teresina",
  "vila rica":"ouro preto","vila rica de ouro preto":"ouro preto",
  "villa de la bajada":"parana","villa de la concepcion de las minas":"minas",
  "villa de la plata":"sucre","villa de los treinta y tres":"treinta y tres",
  "villa de oropesa":"cochabamba","villa de saint bernardo de la frontera de tarija":"tarija",
  "villa de saint felipe de austria":"oruro","villa imperial de potosi":"potosi",
  "villa independencia de fray bentos":"fray bentos","villa real de la concepcion":"concepcion",
  "villa rica south espiritu saint":"villarrica","village des hurons":"wendake",
  "volta da empreza":"rio branco","vvi":"saint cruz de la sierra",
  "vxe":"mindelo","wakeham bay":"kangiqsujuaq",
  "west philly":"west philadelphia","wissanoming":"wissinoming",
  "wormtown":"worcester","yfc":"fredericton",
  "yhz":"halifax","yow":"ottawa",
  "yqm":"moncton",
  /* UTC-6~-12 (330) */
  "aau":"asau","abi":"abilene",
  "aca":"acapulco","acv":"arcata",
  "adz":"saint andres","agu":"aguascalientes",
  "agunalaksh":"unalaska","ahualizapan":"orizaba",
  "aiu":"atiu","akatokamanava":"mauke",
  "akn":"king salmon","alta lake":"whistler",
  "ama":"amarillo","amisk sakahikan":"lac la biche",
  "ammalapashkuua":"billings","ani":"aniak",
  "anse au sable":"kelowna","apc":"napa",
  "apk":"apataki","aqp":"arequipa",
  "araura":"aitutaki","argenta":"north little rock",
  "aspinwall":"colon","athapaskaw":"athabasca",
  "atw":"appleton","aua":"arutua",
  "ayp":"ayacucho","bacata":"bogota",
  "baghdad by the bay":"saint francisco","baq":"barranquilla",
  "beaver hills house":"edmonton","bga":"bucaramanga",
  "bke":"baker","boc":"bocas south toro",
  "brw":"utqiagvik","bunibonibee":"oxford house",
  "cajeme":"ciudad obregon","camchin":"lytton",
  "ccr":"concord","cdb":"cold bay",
  "cdv":"cordova","chekwelp":"gibsons",
  "chicaquicha":"zipaquira","chx":"changuinola",
  "cid":"cedar rapids","cimauca":"kitimat",
  "ciudad bonita":"bucaramanga","cix":"chiclayo",
  "clq":"colima","cme":"ciudad south carmen",
  "colvile":"nanaimo","cos":"colorado springs",
  "cuc":"cucuta","cuk son":"tucson",
  "cul":"culiacan","curramba":"barranquilla",
  "cvj":"cuernavaca","dakwakada":"haines junction",
  "dbq":"dubuque","deh gah gotie":"fort providence",
  "deislin":"teslin","deninu kue":"fort resolution",
  "dgo":"durango","dlg":"dillingham",
  "dtla":"downtown los angeles","dut":"dutch harbour",
  "echaot l koe":"fort liard","ena":"kenai",
  "enuamanu":"atiu","esm":"esmeraldas",
  "fav":"fakarava","fgi":"apia",
  "flg":"flagstaff","fort calgary":"calgary",
  "fort edmonton":"edmonton","fort george":"prince george",
  "fort kamloops":"kamloops","fort nashborough":"nashville",
  "fort utah":"provo","frs":"flores",
  "gaw tlagee":"masset","german samoa":"samoa",
  "git anmaaks":"hazelton","gmr":"mangareva",
  "gps":"baltra","gpt":"gulfport",
  "gri":"grand island","gst":"gustavus",
  "gtf":"great falls","guapondelig":"cuenca",
  "guts i tsu":"calgary","gwasalis":"pt hardy",
  "gye":"guayaquil","havaii":"raiatea",
  "hayden ferry":"tempe","hnh":"hoonah",
  "hns":"haines","hom":"homer",
  "htown":"houston","hunza":"tunja",
  "ikahuak":"sachs harbour","ikaluktutiak":"cambridge bay",
  "iqt":"iquitos","jhm":"kapalua",
  "jln":"joplin","kahbamitue":"colville lake",
  "kemkemelay":"vancouver","kinigin":"wales",
  "kinosao sipi":"norway house","kinosoo":"cold lake",
  "kistapinanihk":"prince albert","kitu":"quito",
  "kkr":"kaukura","knik anchorage":"anchorage",
  "kou":"honolulu","kuinerraq":"quinhagak",
  "kwanlin":"whitehorse","kwomoks":"comox",
  "last chance gulch":"helena","lce":"la ceiba",
  "lch":"lake charles","lele":"lahaina",
  "les marquises":"marquesas","liidlii kue":"fort simpson",
  "little london":"colorado springs","lmt":"klamath falls",
  "lny":"lanai","lodo":"lower downtown",
  "loh":"loja","lse":"la crosse",
  "lws":"lewiston","lzc":"lazaro cardenas",
  "manto sipi":"gods lake narrows","mau":"maupiti",
  "mde":"medellin","mec":"manta",
  "medallo":"medellin","mfr":"medford",
  "mgm":"montgomery","mgs":"mangaia",
  "mhi":"manihi","mhk":"manhattan",
  "minwaking":"milwaukee","mlm":"morelia",
  "mry":"monterey","mtr":"monteria",
  "mxs":"savaii","naachiks":"tofino",
  "naataase heeni":"carcross","nahadehe":"nahanni butte",
  "nanizhoozhi":"gallup","new nantucket":"baker",
  "nhv":"nuku hiva","nistawiyaw":"fort mcmurray",
  "nkmaplqs":"vernon","nkmip":"osoyoos",
  "nld":"nuevo laredo","north yakima":"yakima",
  "nouvelle orleans":"new orleans","nuk":"nukutavake",
  "nukuroa":"mitiaro","oaktown":"oakland",
  "ogden hole":"ogden","ohkotok":"okotoks",
  "olm":"olympia","ome":"nome",
  "opawikoscikan":"pelican narrows","otz":"kotzebue",
  "oyster harbour":"ladysmith","pae":"everett",
  "pain court":"saint louis","paz":"poza rica",
  "pbc":"puebla","pcl":"pucallpa",
  "pedzeh ki":"wrigley","pike creek":"kenosha",
  "pill hill":"first hill","pimicikamak":"cross lake",
  "pir":"pierre","pisaq":"pisac",
  "piu":"piura","ponokahkitapi":"ponoka",
  "prc":"prescott","psc":"pasco",
  "psg":"petersburg","pso":"pasto",
  "pt brabant":"tuktoyaktuk","pueblo de los angeles":"los angeles",
  "puk":"pukapuka","pxm":"puerto escondido",
  "pye":"penrhyn","qikiqtaq":"kotzebue",
  "quwutsun":"cowichan","radeli ko":"fort good hope",
  "rdd":"redding","rdm":"redmond",
  "rfd":"rockford","rgi":"rangiroa",
  "rimaq":"lima","rino":"river north",
  "rka":"aratika","rocky pt":"puerto penasco",
  "rur":"rurutu","rvv":"raivavae",
  "sactown":"sacramento","saf":"saint fe",
  "sagitawa":"peace river","sbp":"saint luis obispo",
  "scc":"deadhorse","schitsuumsh":"coeur d alene",
  "sck":"stockton","scy":"saint cristobal",
  "sdp":"sand pt","sexqeltqin":"salmon arm",
  "sgu":"saint george","sgy":"skagway",
  "sheldon pt":"nunam iqua","ship creek":"anchorage",
  "shishalh":"sechelt","siahl":"seattle",
  "sikohkotok":"lethbridge","sivunga":"gambell",
  "skwikw":"whistler","sle":"salem",
  "sln":"salina","slw":"saltillo",
  "smr":"saint marta","snare lakes":"wekweeti",
  "snkmip":"nelson","snpintktn":"penticton",
  "sns":"salinas","spaxomin":"merritt",
  "spokane falls":"spokane","stc":"saint cloud",
  "sts":"saint rosa","stzuminus":"chemainus",
  "sugamuxi":"sogamoso","sxq":"soldotna",
  "tallasi":"tulsa","tataskweyak":"split lake",
  "tcq":"tacna","teejop":"madison",
  "teetlit zheh":"fort mcpherson","tegus":"tegucigalpa",
  "texelc":"williams lake","the jaw":"moose jaw",
  "tih":"tikehau","tikigaq":"pt hope",
  "tikirarjuaq":"whale cove","tk emlups":"kamloops",
  "tkp":"takapoto","tkr":"takaroa",
  "tlaal":"tlell","tomebamba":"cuenca",
  "tpq":"tepic","trondek":"dawson",
  "tru":"trujillo","tsaadzeh":"fort saint john",
  "tsawlnjik":"pelly crossing","tsil kaz koh":"burns lake",
  "tsouke":"sooke","tthetsehdla":"jean marie river",
  "tu lidini":"ross river","tulsey":"tulsa",
  "tundama":"duitama","uib":"quibdo",
  "ulgunik":"wainwright","ulukou":"howland",
  "unalaqliq":"unalakleet","upn":"uruapan",
  "van tat":"old crow","vdz":"valdez",
  "villa hermosa":"villahermosa","vvc":"villavicencio",
  "waglisla":"bella bella","wascana":"regina",
  "waskasoo":"red deer","weho":"west hollywood",
  "wichispa oyade":"calgary","widzin kwah":"smithers",
  "witaskiwinihk":"wetaskiwin","wrg":"wrangell",
  "xatlodehchee":"hay river","xelaju":"quetzaltenango",
  "xkwxwum":"qualicum beach","yalis":"alert bay",
  "yampah":"glenwood springs","ybl":"campbell river",
  "ybr":"brandon","ycb":"cambridge bay",
  "ycd":"nanaimo","ycg":"castlegar",
  "yco":"kugluktuk","ydl":"dease lake",
  "yev":"inuvik","yfs":"fort simpson",
  "yhk":"gjoa haven","yka":"kamloops",
  "ykm":"yakima","yll":"lloydminster",
  "yma":"yuma","ymj":"moose jaw",
  "yoj":"high level","ypa":"prince albert",
  "ype":"peace river","ypr":"prince rupert",
  "ypw":"powell river","yqd":"the pas",
  "yqf":"red deer","yqq":"comox",
  "yqu":"grande prairie","yqz":"quesnel",
  "yrt":"rankin inlet","yth":"thompson",
  "yuutuilthat":"ucluelet","yvq":"norman wells",
  "ywl":"williams lake","yxc":"cranbrook",
  "yxh":"medicine hat","yxj":"fort saint john",
  "yxt":"terrace","yyd":"smithers",
  "yye":"fort nelson","yzp":"sandspit",
  "yzt":"pt hardy","yzz":"trail",
  "zam":"zamora","zcl":"zacatecas",
  "zlo":"manzanillo","zmt":"masset",
  /* 第8輪 🇰🇮 吉里巴斯 Gilbert/Phoenix/Line 群島、村落、歷史名、機場碼（178 筆） */
  "aak":"aranuka","aba riringa":"abariringa",
  "abf":"abaiang","acea":"christmas island",
  "aea":"abemama","ais":"arorae",
  "ananuka":"aranuka","anteren":"antereen",
  "aono raina":"line","aonoanne":"buakoni kai",
  "aontena":"aontenaa","aororae":"arorae",
  "apaiang":"abaiang","apiaia":"abaiang",
  "arorai":"arorae","arore":"arorae",
  "arunuka":"aranuka","arurai":"arorae",
  "autokia":"autukia","babcut":"abariringa",
  "baeriti":"paris","bainuna":"bwainuna",
  "balcott":"abariringa","bbg":"butaritari",
  "besio":"betio","beso":"betio",
  "bez":"beru","bikati":"bikaati",
  "bikerman":"bikeman","boran":"poland",
  "bwanaba":"ocean island","ciribeas":"kiribati",
  "cis":"abariringa","coral queen":"starbuck",
  "cxi":"christmas island","ederbury":"enderbury",
  "eutan tarawa":"north tarawa","gilbertinseln":"gilbert",
  "girubato":"gilbert","henderville":"aranuka",
  "ile christmas":"christmas island","ile des tortues":"christmas island",
  "iles de la ligne":"line","kabanaki":"kabangaki",
  "kaitara":"kaaitara","kauamwmwe":"kauamwemwe",
  "kemins":"nikumaroro","kilipasi":"kiribati",
  "kimins":"nikumaroro","kings mill":"gilbert",
  "kingsmill":"gilbert","kingsmills":"gilbert",
  "kiribas":"kiribati","kiribasi":"kiribati",
  "kiribass":"kiribati","kiribat":"kiribati",
  "kiribato":"kiribati","kirisimasi":"christmas island",
  "kuc":"kuria","kuma":"kuuma",
  "leavitts":"vostok","linieninseln":"line",
  "mackean":"mckean","makeitari":"mwakeitari",
  "makin south":"butaritari","manuku":"eten",
  "maraki":"marakei","mary balcout":"abariringa",
  "mary balcouts":"abariringa","mary ballcouts":"abariringa",
  "matana":"matang","mnk":"maiana",
  "mtk":"makin","mwanuku":"eten",
  "mzk":"marakei","nabari":"napari",
  "nane kai":"nani kai","nanikaai":"nani kai",
  "napali":"napari","napia":"paelau",
  "new marquesas":"washington island","ngab":"abaiang",
  "ngbr":"beru","ngkt":"kuria",
  "ngma":"maiana","ngmk":"marakei",
  "ngmn":"makin","ngnu":"nikunau",
  "ngon":"onotoa","ngta":"tarawa",
  "ngtb":"abemama","ngte":"north tabiteuea",
  "ngtm":"tamana","ngto":"nonouti",
  "ngtr":"arorae","ngts":"south tabiteuea",
  "ngtu":"butaritari","nguk":"aranuka",
  "nig":"nikunau","niku":"nikumaroro",
  "non":"nonouti","nonouki":"aranuka",
  "nonousi":"nonouti","nonuti":"nonouti",
  "nukunau":"nikunau","oneke":"oneeke",
  "onoatoa":"onotoa","onouea":"onauea",
  "ooma":"umwa","oot":"onotoa",
  "pcis":"abariringa","peroat":"beru",
  "phoenixinseln":"phoenix","plch":"christmas island",
  "plfa":"fanning","plwn":"washington island",
  "puarik":"buariki","putaritari":"butaritari",
  "quiribati":"kiribati","rawanawi":"rawannawi",
  "ronton":"london","rotcher":"tamana",
  "rural tarawa":"north tarawa","sikurere":"tikurere",
  "tab north":"north tabiteuea","tab south":"south tabiteuea",
  "tabakea":"tabwakea","tabiauea":"tebiauea",
  "tabiroa":"tabwiroa","tabiteuea maiaki":"south tabiteuea",
  "tabiteuea meang":"north tabiteuea","tabiteuea north":"north tabiteuea",
  "tabiteuea south":"south tabiteuea","tabueran":"fanning",
  "tabwewa":"tabewa","tanaa":"tanaea",
  "tanaenanga":"tanaenag","tanaiang":"tanaeang",
  "tanekore":"tangkore","tapiwa":"tabewa",
  "taputeuea":"tabiteuea","taputuea":"tabiteuea",
  "tarawa ieta":"north tarawa","tarawa north":"north tarawa",
  "tarawa south":"south tarawa","tarawa teinainano":"south tarawa",
  "taritari":"butaritari","tbf":"north tabiteuea",
  "te aonoanne":"buakoni kai","te rawa":"tarawa",
  "tebakota":"baurua","tebangaroi":"tebwangaroi",
  "tebangetua":"tebwangetua","teeraina":"washington island",
  "teinainano":"south tarawa","tekabibwi":"tekabwibwi",
  "tekaitara":"kaaitara","tekaraanga":"tekaranga",
  "temaiku":"temwaiku","temangaua":"temwangaua",
  "temwanokunuea":"temanokunuea","tenenebo":"terine",
  "tengkore":"tangkore","teoraereke":"teaoraereke",
  "tereitanano":"tereitannano","tmn":"tamana",
  "tnq":"washington island","tnv":"fanning",
  "toboiaki":"taboiaki","tsu":"south tabiteuea",
  "tukurere":"tikurere","tungaru":"gilbert",
  "ubanteman":"ubwanteman","ukianang":"ukiangang",
  "urban tarawa":"south tarawa","woodle":"kuria",
  "wostock":"vostok","wostok":"vostok",
  /* 第8輪 🇳🇿 紐西蘭南北島/Chatham/Stewart/亞南極、毛利名、區郊區、機場碼（431 筆） */
  "ahuahu":"great mercury","akarana":"auckland",
  "alr":"alexandra","amz":"ardmore",
  "ao ata te po":"cooper island","asg":"ashburton",
  "atuanui":"mount auckland","autere":"east end beach",
  "awaroa":"godley head","awarua":"bluff",
  "bhe":"blenheim","cardie":"cardrona",
  "chamberlins":"ponui","chch":"christchurch",
  "cht":"chatham","cunaris sound":"kanaris sound",
  "cyclopolis":"christchurch","dunners":"dunedin",
  "edinburgh of the south":"dunedin","gbz":"great barrier",
  "gissy":"gisborne","gizzy":"gisborne",
  "gmn":"greymouth","gtn":"glentanner",
  "haehaeata":"leaning rock","haewai":"houghton bay",
  "halfmoon bay":"oban","hamiltron":"hamilton",
  "hamutana":"hamilton","hananui":"mount anglem",
  "hangatahua":"stony river","haukapua":"torpedo bay",
  "haukawakawa":"madsen","haupapa":"tasman glacier",
  "hawke bay":"hawkes bay","hemokawa":"mount diffenbach",
  "hikaroroa":"mount watkin","hinemoatu":"howard river",
  "hinenui":"nancy sound","hkk":"hokitika",
  "hoki":"hokitika","hokonui":"greenstone river",
  "hopukiore":"mount drury","horoirangi":"drumduan",
  "horoiwi":"cone rock","horomamae":"owen",
  "huatekerekere":"little mount peel","hupenui":"greytown",
  "huria":"judea","ihutai":"avon heathcote estuary",
  "inainatu":"pile bay","invers":"invercargill",
  "ka roimata o hine hukatere":"franz josef glacier","ka tiritiri o te moana":"southern alps",
  "ka tu waewae o tu":"secretary island","kaihinaki":"moeraki boulders",
  "kaikarae":"kaikorai","kaikiekie":"bradshaw sound",
  "kaioruru":"church bay","kaitira":"east entry pt",
  "kamau taurua":"quarantine","kamuriwai":"arrowtown",
  "kapara te hau":"lake grassmere","karanema":"havelock north",
  "karewa":"gannet","kat":"kaitaia",
  "kaumira":"mount nimrod","kawhitu":"stanley",
  "kbz":"kaikoura","kirikirikatata":"mount cook range",
  "kko":"kaikohe","kohaihai":"gillespies pt",
  "kohatupapa":"ranfurly bay","kohurau":"kurow",
  "kokiraki":"the doughboy","kokowhai":"turners bay",
  "koputai":"pt chalmers","kopuwai":"old man range",
  "kotihotiho":"cave creek","kowai":"amberley",
  "kura te au":"tory channel","kuru pongi":"trio",
  "mahaanui":"mount harper","mahitahi":"bruce bay",
  "manahuna":"mackenzie pass","maniaiti":"benneydale",
  "maniniaro":"angelus peak","manuherekia":"alexandra",
  "massacre bay":"golden bay","mata au":"clutha river",
  "matahi":"lake ianthe","matakaea":"shag pt",
  "matapara":"pickersgill island","matuku takotako":"sumner",
  "matukutureia":"mclaughlins mountain","matukutururu":"wiri mountain",
  "mauikatau":"resolution island","mauinaina":"panmure",
  "mauka huka":"auckland island","maukatere":"mount grey",
  "maumaupaki":"camels back","maungaroa":"blagdon hill",
  "mawheranui":"grey river","meretoto":"ship cove",
  "mfn":"milford sound","moana whenua pouri":"edwardson sound",
  "mohua":"golden bay","motu maha":"auckland islands",
  "motu piu":"dog island","motuareronui":"adele",
  "motuhope":"star keys","motukauatiiti":"corsair bay",
  "motukauatirahi":"cass bay","motukino":"fanal",
  "motukokako":"piercy","motukorea":"browns",
  "motumanawa":"pollen","moturata":"taieri",
  "moturau":"lake manapouri","motuwhangaikirehe":"dog island",
  "mount egmont":"mount taranaki","moutere hauriri":"bounty",
  "moutere ihupuku":"campbell","moutere mahue":"antipodes",
  "mro":"masterton","murderers bay":"golden bay",
  "muriwhenua":"far north","mutukaroa":"hamlin hill",
  "mzp":"motueka","naki":"taranaki",
  "nakiwood":"taranaki","nepia":"napier",
  "nga atua tata":"kerr pt","nga kiore":"jag rocks",
  "nga motu":"sugar loaf","nga whatu kai ponu":"the brothers",
  "ngataea":"hooper pt","nieuw zeeland":"new zealand",
  "niu tireni":"new zealand","noti raureka":"browning pass",
  "nova zeelandia":"new zealand","npe":"napier",
  "npl":"new plymouth","oam":"oamaru",
  "ohinerau":"mount hobson","ohuiarangi":"pigeon mountain",
  "okaiha":"green island","okaritoiti":"lake windermere",
  "omawete":"coopers knob","onekiritea":"hobsonville",
  "onetahua":"farewell spit","onewa":"northcote pt",
  "onoua":"flower pot","oparapara":"samson bay",
  "opareira":"henderson valley","opawaho":"heathcote river",
  "oraka":"colac bay","oraumoa":"fighting bay",
  "orongomai":"cass peak","orua pouanui":"baring head",
  "oruawairua":"blumine","otaipango":"henderson bay",
  "otakaro":"avon river","otakaroro":"half moon bay",
  "otamahua":"quail","otanerua":"hatfields beach",
  "otaupiri":"ship cone","otokitoki":"gollans bay",
  "otou":"north cape","owairoa":"howick",
  "paekawakawa":"island bay","paengarehia":"twilight beach",
  "paepae o tu":"bream tail","pahatea":"durden hill",
  "pakihiwitahi":"mount mackenzie","palmie":"palmerston north",
  "palmy":"palmerston north","pamutana":"palmerston north",
  "papawhero":"mount moturoa","paraparam":"paraparaumu",
  "pariroa":"castle mount","parirua":"porirua",
  "pariwhero":"red rocks","patuatini":"jacksons reef",
  "pauakaiwawe":"mclarens bay","pcn":"picton",
  "peterehema":"bethlehem","piccy":"picton",
  "piecock":"paekakariki","pikihatiti":"pt pegasus",
  "pikikirunga":"caanan downs","pikimai":"church hill",
  "pireka":"low neck bay","piripaua":"spy glass pt",
  "piwakawaka":"methven","piwhane":"spirits bay",
  "poatiri":"mount charles","pohatu":"flea bay",
  "pokatu":"winton","pokohinu":"burgess",
  "potakere":"pt chalmers","potirepo":"pt william",
  "potiriwi":"pt levy","pourangahau":"mount robert",
  "puhiwaero":"south west cape","pukaha":"mount bruce",
  "pukaka":"marsland hill","pukatea":"whites bay",
  "pukeahurangi":"jumbo","pukeamoamo":"mitre",
  "pukeatua":"dyers pass","pukehinahina":"street pa",
  "pukekawa":"auckland domain","pukeone":"mount campbell",
  "puketeraki":"karitane","pukewiwi":"mount roskill",
  "pukorokoro":"miranda","puotewheke":"scuffle",
  "puroa":"boar hill","putauaki":"mount edgecumbe",
  "qtown":"queenstown","queenie":"queenstown",
  "rakahuri":"ashley river","rakarana":"raglan",
  "rakauroa":"torrent bay","rakituma":"preservation inlet",
  "rangiaotea":"pitt","rangimata rau":"pt chevalier",
  "raukapuka":"geraldine","raukawa moana":"cook strait",
  "rerewhakaupoko":"solomon","rikona":"lincoln",
  "riritana":"lyttelton","rot":"rotorua",
  "roto vegas":"rotorua","rotokare":"barrett lagoon",
  "rotokura":"cable bay","rotomaninitua":"lake angelus",
  "rotopohueroa":"lake constance","rotovegas":"rotorua",
  "ruakoura":"perpendicular pt","ruamaahu":"aldermen",
  "tahoro":"union bay","tai o aorere":"tasman",
  "tai poutini":"west coast","tai tokerau":"northland",
  "taiari":"taieri","taiporoporo":"charles sound",
  "taitetimu":"caswell sound","takapaukura":"tom bowling bay",
  "takapotaka":"attempt hill","takataka":"refuge",
  "takiwira":"dargaville","tamaki makau rau":"auckland",
  "tanitana":"dunedin","tapoa":"erskine pt",
  "tapuwaeharuru":"evans pass","taradise":"taranaki",
  "tarahaka whakatipu":"harris saddle","taramea":"howells pt",
  "tatapihi":"groper","tau moana":"resolution island",
  "taukihepa":"big south cape","taumata kuri":"prebbleton",
  "tauwharekakaho":"rolleston","tawhitikuri":"goat pt",
  "te ahi ka a rakataura":"mount albert","te ahu patiki":"mount herbert",
  "te ahumairangi":"tinakori hill","te akaroa":"west entry pt",
  "te akau":"black beach","te ana au":"lake te anau",
  "te ara a kiwa":"foveaux strait","te ara taumaihi":"bulls",
  "te aroaro o kupe":"steeple rock","te aumiti":"french pass",
  "te awa kairangi":"hutt river","te awa o tu":"thompson sound",
  "te awa whakatipu":"dart river","te awanui":"tauranga harbour",
  "te hapua":"sutherland sound","te hauturu":"little barrier",
  "te hauturu o toi":"little barrier","te hawera":"hawera",
  "te henga":"bethells beach","te heru o kahukura":"sugarloaf",
  "te hoiere":"pelorus sound","te houhou":"george sound",
  "te ka a maki":"jackie hill","te kakawhakaara":"watchman",
  "te kauwae a maui":"cape kidnappers","te kohanga":"shipwreck bay",
  "te kohanga moa":"inglewood","te kohurau":"kurow hill",
  "te kohuroa":"mathesons bay","te koko o kupe":"cloudy bay",
  "te konika o te matamata":"mosgiel","te kopua":"henderson",
  "te korowhakaunu":"kanaris sound","te kuri":"young nicks head",
  "te mamaku":"ruby bay","te mana o kupe":"mana",
  "te marama":"herekopare","te mata rae o mana":"kauri pt birkenhead",
  "te matau":"separation pt","te matau o maui":"hawkes bay",
  "te moana o raukawa":"tasman sea","te moana o toi":"bay of plenty",
  "te moeka o tuawe":"fox glacier","te moenga o wheke":"the tors",
  "te motu a ihengotuihe":"motuihe","te motu kairangi":"miramar peninsula",
  "te naupata":"musick pt","te onepoto":"taylors mistake",
  "te oneroa a tohe":"ninety mile beach","te onewa":"northcote pt",
  "te paepae o aotea":"volkner rocks","te pane o mataaho":"mangere mountain",
  "te parinui o whiti":"white bluffs","te paruparu":"forsyth",
  "te pataka o rakaihautu":"banks peninsula","te piaka":"adderley head",
  "te pohue":"camp bay","te pokohiwi":"boulder bank",
  "te poporo":"bulli pt","te pounui o peretu":"ponui",
  "te puaitaha":"breaksea sound","te puka hereka":"coal island",
  "te punga o te waka a maui":"stewart","te ra":"dagg sound",
  "te raki paewhenua":"north shore","te rau o te huia":"mount donald mclean",
  "te reinga":"cape reinga","te rerenga wairua":"cape reinga",
  "te rimurapa":"sinclair head","te rotorua nui a kahumatamomoe":"rotorua",
  "te tai o te poutini":"west coast","te tai rawhiti":"gisborne",
  "te tairawhiti":"gisborne","te tamaki makaurau":"auckland",
  "te tara o te ika a maui":"coromandel","te tara o te marama":"mount freeth",
  "te tatua a riukiuta":"three kings","te tau ihu o te waka":"marlborough",
  "te tauoma":"pt england","te toka tapu a kupe":"ninepin rock",
  "te umu kaha":"temuka","te unuhanga a rangitoto":"mercer bay",
  "te upoko o kuri":"witch hill","te upoko o te ika a maui":"wellington",
  "te wahi pounamu":"south island","te wai orea":"western springs",
  "te waiharakeke":"blenheim","te waihora":"lake ellesmere",
  "te waipapa":"diamond harbour","te waka a maui":"south island",
  "te waka o aoraki":"south island","te whakahewa":"the horns",
  "te wharau":"charteris bay","te wharawhara":"ulva",
  "te whatu":"berghan pt","te whitianga a kupe":"whitianga",
  "teu":"te anau","tga":"tauranga",
  "the heke":"waiheke","the naki":"taranaki",
  "the tron":"hamilton","tikapa":"hauraki gulf",
  "tikapa moana":"hauraki gulf","timmers":"timaru",
  "tiniheke":"snares","tioripatea":"haast pass",
  "tiriparepa":"scott pt","titikopuke":"mount saint john",
  "tiu":"timaru","tohoraha":"mount camel",
  "tokangawha":"split apple rock","tokarau":"doubtless bay",
  "tokomairiro":"milton","tokomaru":"mount robertson",
  "totaranui":"queen charlotte sound","tuawera":"cave rock",
  "tumuaki":"island hill","turanganui a kiwa":"poverty bay",
  "tutaekawetoweto":"lords river","tuwakamana":"cockle bay",
  "waerenga":"mission bay","wag":"whanganui",
  "wai te mata":"waitemata harbour","waiau toa":"clarence river",
  "waiberia":"waiouru","waihemo":"shag river",
  "waikawau":"hannahs bay","waikirikiri":"selwyn river",
  "waikokopu":"canister cove","waikorire":"pilot bay",
  "waikutakuta":"robin hood bay","waimihia":"pt alison",
  "waingaehe":"holdens bay","waipaparoa":"howick beach",
  "waireinga":"bridal veil falls","waitata":"little pt cooper",
  "wakatane":"whakatane","wakatiri":"lottin pt",
  "wangarei":"whangarei","wangas":"whanganui",
  "weheka":"cook river","welly":"wellington",
  "wellywood":"wellington","wgtn":"wellington",
  "whaitara":"waitara","whaka a te wera":"paterson inlet",
  "whakahau":"slipper","whakaihuwaka":"mount humphries",
  "whakaraupo":"lyttelton harbour","whakarewa":"lake browning",
  "whakatipu ka tuka":"hollyford river","whakatipu wai maori":"lake wakatipu",
  "whakatipu waitai":"lake mckerrow","whangakea":"pandora",
  "wharekahika":"hicks bay","wharekapu":"paxton pt",
  "wharekauri":"chatham","wharepapa":"arthur range",
  "whiorau":"lowry bay","whiore":"south cape",
  "whitireia":"mount couper","whk":"whakatane",
  "wre":"whangarei","wsz":"westport",
  "wtz":"whitianga",
  /* 第8輪 🇦🇺 澳洲本島/塔斯馬尼亞/Torres Strait/Cocos/Christmas/Norfolk/Lord Howe、原住民/歷史名、郊區、機場碼（524 筆） */
  "abm":"bamaga","abx":"albury",
  "adelaide north":"north adelaide","adeleide":"adelaide",
  "adereedo":"adelaide","aedeulleideu":"adelaide",
  "alh":"albany","aodaliya":"australia",
  "arm":"armidale","au":"australia",
  "aus":"australia","australia do south":"south australia",
  "australia meridional":"south australia","australia ocidental":"western australia",
  "australie du south":"south australia","australie occidentale":"western australia",
  "australija":"australia","auu":"aurukun",
  "avstraliya":"australia","avustralya":"australia",
  "awaba":"lake macquarie","ayers rock":"uluru",
  "baaka":"darling river","badger plains":"ulverstone",
  "badhulgaw":"badu","ball pyramid":"balls pyramid",
  "ballaarat":"ballarat","balmain east":"east balmain",
  "banana land":"queensland","baranguba":"montague",
  "basso":"bassendean","batmania":"melbourne",
  "baulko":"baulkham hills","bearbrass":"melbourne",
  "bedanug":"possession island","bei lingdi":"northern territory",
  "belco":"belconnen","bello":"bellingen",
  "benders":"bendigo","berrin":"mount gambier",
  "beuriseubeon":"brisbane","bhundoo":"clyde river",
  "birrarung":"yarra river","bkq":"blackall",
  "blackmans flat":"orange","blumberg":"birdwood",
  "bme":"broome","bnk":"ballina",
  "bondi north":"north bondi","boondi":"bondi",
  "bqb":"busselton","brandy creek":"beaconsfield",
  "brisbane south":"south brisbane","brisneyland":"brisbane",
  "brissie":"brisbane","brissy":"brisbane",
  "brizzie":"brisbane","broadie":"broadbeach",
  "broady":"broadmeadows","brookie":"brookvale",
  "bsj":"bairnsdale","bulisiben":"brisbane",
  "bullina":"ballina","bundo":"bundeena",
  "bundy":"bundaberg","bungle bungles":"purnululu",
  "bungumba":"mud island","bunno":"bunbury",
  "burisuben":"brisbane","burrungkuy":"nourlangie",
  "bush capital":"canberra","busso":"busselton",
  "bwgcolman":"great palm","bwt":"burnie",
  "bwu":"bankstown","bxg":"bendigo",
  "cabbage tree hill":"beaconsfield",
  "canaipa":"russell island","cck":"cocos keeling",
  "ced":"ceduna","cfs":"coffs harbour",
  "chaddy":"chadstone","charny":"charnwood",
  "chatswood west":"west chatswood","chatty":"chatswood",
  "cherry tree opening":"pawleena","choorechillum":"mount bartle frere",
  "cma":"cunnamulla","cnc":"coconut",
  "cnj":"cloncurry","coochie":"coochiemudlo",
  "cookville":"adventure bay","cooly":"coolangatta",
  "copper alley bay":"lymington","coquun":"hunter river",
  "cott":"cottesloe","cpd":"coober pedy",
  "cranny":"cranbourne","daawin":"darwin",
  "dabuukji":"green island","daerwen":"darwin",
  "dandy":"dandenong","darlo":"darlinghurst",
  "dawin":"darwin","deerubbin":"hawkesbury river",
  "denny":"deniliquin","derbarl yerrigan":"swan river",
  "dge":"mudgee","din din":"barron falls",
  "djalang":"geelong","djarlgarra":"canning river",
  "dnl":"deniliquin","dubs":"dubbo",
  "dumbleton":"beverly hills","dutigalla":"melbourne",
  "dya":"dysart","elc":"elcho island",
  "engelsburg":"kalbar","epr":"esperance",
  "erko":"erskineville","eumilli":"fantome",
  "flooding creek":"sale","fls":"flinders island",
  "fnq":"far north queensland","foots cray":"footscray",
  "franga":"frankston","frb":"forbes",
  "frederickstown":"albany","fredo":"frederickton",
  "fremantle north":"north fremantle","friedrichswalde":"tarnma",
  "gabba":"woolloongabba","garrmalang":"darwin",
  "gbr":"great barrier reef","germanton":"holbrook",
  "gero":"geraldton","gerro":"geraldton",
  "get":"geraldton","gex":"geelong",
  "gfn":"grafton","gkl":"great keppel",
  "gladdy":"gladstone","glenelg east":"east glenelg",
  "glenelg north":"north glenelg","glenelg south":"south glenelg",
  "glenny":"glen waverley","glt":"gladstone",
  "goldy":"gold coast","goolboddi":"orpheus",
  "gov":"nhulunbuy","greensy":"greensborough",
  "grunthal":"verdun","gulumerrdgen":"darwin",
  "gulumoerrgin":"darwin","gundy":"goondiwindi",
  "guruk":"pt macquarie","hammie hill":"hamilton hill",
  "hapsburg":"kowbi","hid":"horn",
  "hobart west":"west hobart","hobateu":"hobart",
  "hoju":"australia","hoobato":"hobart",
  "hsm":"horsham","hti":"hamilton island",
  "hummock hill":"whyalla","humpybong":"redcliffe",
  "huobate":"hobart","hvb":"hervey bay",
  "ieramugadu":"roebourne","ikara":"wilpena pound",
  "ikuntji":"haasts bluff","indro":"indooroopilly",
  "irg":"lockhart river","isa":"mount isa",
  "iwantja":"indulkana","jencoomercha":"macleay island",
  "jiigurru":"lizard","jinkalmu":"mossman gorge",
  "kabultur":"caboolture","kadhego":"saibai",
  "kaenbeora":"canberra","kal":"kalgoorlie",
  "kalare":"lachlan river","kaltjiti":"fregon",
  "kaltukatjara":"docker river","kamay":"botany bay",
  "kamberra":"canberra","kanpeila":"canberra",
  "karlu karlu":"devils marbles","karrawirra pari":"river torrens",
  "karta pintingga":"kangaroo","katherine gorge":"nitmiluk",
  "kedumba":"katoomba","kella":"kellerberrin",
  "kelmy":"kelmscott","kepulauan cocos":"cocos keeling",
  "keriri":"hammond","kgc":"kingscote",
  "kings canyon":"watarrka","kns":"king island",
  "knx":"kununurra","koba":"fitzroy island",
  "koindrim":"the doughboys","konewongener":"mount horror",
  "koojay":"coogee","kps":"kempsey",
  "ktr":"katherine","kuinzurando":"queensland",
  "kunshilan":"queensland","kupa piti":"coober pedy",
  "kurdnatta":"pt augusta","kyanbera":"canberra",
  "lake evella":"gapuwiyak","lavo":"laverton",
  "ldh":"lord howe","lea":"learmonth",
  "ler":"leinster","lhg":"lightning ridge",
  "limestone station":"ipswich","livo":"liverpool",
  "lno":"leonora","lonnie":"launceston",
  "lre":"longreach","lst":"launceston",
  "lsy":"lismore","ltyentye apurte":"saint teresa",
  "lunawanna allonnah":"bruny","lvo":"laverton",
  "mabuaig":"mabuiag","mabuyag":"mabuiag",
  "mabuygiw":"mabuiag","maggie":"magnetic",
  "maiwar":"brisbane river","malu kiwai":"boigu",
  "malu kiyay":"boigu","mandjoogoordap":"mandurah",
  "manjie":"manjimup","manly north":"north manly",
  "margs":"margaret river","maroochy":"maroochydore",
  "matto":"matraville","mayday hills":"beechworth",
  "mbw":"moorabbin","mcy":"sunshine coast",
  "me mel":"goat island","meb":"essendon",
  "meeanjin":"brisbane","meeka":"meekatharra",
  "mel":"melbourne","melbeon":"melbourne",
  "melbourne east":"east melbourne","melbourne north":"north melbourne",
  "melbourne south":"south melbourne","melbourne west":"west melbourne",
  "melbs":"melbourne","menang kort":"king george sound",
  "meruborun":"melbourne","mgb":"mount gambier",
  "mido":"midland","millewa":"murray river",
  "mim":"merimbula","mkr":"meekatharra",
  "mmg":"mount magnet","mng":"maningrida",
  "mobilong":"murray bridge","moerben":"melbourne",
  "monty":"montmorency","morty":"mortdale",
  "mount cornwallis":"dauan","mount eccles":"budj bim",
  "mount kosciusko":"mount kosciuszko","mount olga":"kata tjuta",
  "mov":"moranbah","mql":"mildura",
  "mrp":"marla","mrz":"moree",
  "mtl":"maitland","mtq":"mitchell",
  "muka":"mukinbudin","munga thirri":"simpson desert",
  "muralag":"prince of wales","murujuga":"burrup peninsula",
  "mya":"moruya","naa":"narrabri",
  "nan aodaliya":"south australia","narra":"narrabeen",
  "narrm":"melbourne","narupay":"horn",
  "neusudwales":"new south wales","newie":"newcastle",
  "nga":"young","ngambri":"canberra",
  "ngarupai":"horn","ngolorup":"carnac",
  "nguduroo":"lamb island","nguiu":"wurrumiyanga",
  "ngurapai":"horn","ngurupai":"horn",
  "nieuw south wales":"new south wales","nlk":"norfolk island",
  "noogoon":"saint helena island","noordelijk territorium":"northern territory",
  "nordterritoriet":"northern territory","norfuk ailen":"norfolk island",
  "normo":"normanhurst","northwest pt":"north west pt",
  "nouvelle galles du south":"new south wales","nova gales do south":"new south wales",
  "nso":"scone","ntaria":"hermannsburg",
  "nth adelaide":"north adelaide","nth bondi":"north bondi",
  "nth hobart":"north hobart","nth manly":"north manly",
  "nth melbourne":"north melbourne","nth perth":"north perth",
  "nth ryde":"north ryde","nth strathfield":"north strathfield",
  "nth sydney":"north sydney","nueva gales south south":"new south wales",
  "nulla":"cronulla","nuna":"nunawading",
  "nungu":"west pt","nuri":"nuriootpa",
  "oag":"orange","olgas":"kata tjuta",
  "olp":"olympic dam","ons":"onslow",
  "oom":"cooma","orr":"yorketown",
  "osutoraria":"australia","oz":"australia",
  "paasu":"perth","pakky":"pakenham",
  "palilug":"goods island","pantai ikan terbang":"flying fish cove",
  "pbo":"paraburdoo","pdn":"parndana",
  "penno":"pennant hills","penriff":"penrith",
  "peoseu":"perth","per":"perth",
  "perth east":"east perth","perth north":"north perth",
  "phe":"pt hedland","pinchgut":"fort denison",
  "pirrama":"pyrmont","pke":"parkes",
  "plo":"pt lincoln","posi":"perth",
  "ppp":"proserpine","prahran south":"south prahran",
  "pt jackson":"sydney harbour","pt keats":"wadeye",
  "ptj":"portland","pug":"pt augusta",
  "pukatja":"ernabella","pulau cocos":"cocos keeling",
  "pulau krismas":"christmas island","pulau luar":"horsburgh",
  "pulau panjang":"west island","pulau selma":"home island",
  "pulau tikus":"direction island","pulu atas":"south island",
  "pulu kokos":"cocos keeling","pulu luar":"horsburgh",
  "pulu pandan":"misery island","pulu panjang":"west island",
  "pulu selma":"home island","pulu siput":"goat island",
  "pulu tikus":"direction island","pulu wak bangka":"turtle island",
  "puruma":"coconut","rcm":"richmond",
  "reddy":"redcliffe","rhl":"roy hill",
  "richmond north":"north richmond","rivo":"riverstone",
  "rmk":"renmark",
  "rotto":"rottnest","rpb":"roper bar",
  "rre":"marree","rubala mangana":"tenth island",
  "sandgroperland":"western australia","scarbs":"scarborough",
  "schoey":"schofields","seq":"south east queensland",
  "sevo":"seven hills","shengdan dao":"christmas island",
  "shep":"shepparton","shepp":"shepparton",
  "sheppardtown":"shepparton","shidonii":"sydney",
  "sideuni":"sydney","snh":"shepparton",
  "snives":"saint ives","springy":"springvale",
  "stegelitz":"woongoolba","sth bank":"south bank",
  "sth hobart":"south hobart","sth melbourne":"south melbourne",
  "sth perth":"south perth","sth strathfield":"south strathfield",
  "sth yarra":"south yarra","straddie":"north stradbroke",
  "strathfield north":"north strathfield","strathfield south":"south strathfield",
  "strattie":"strathfield","straya":"australia",
  "subi":"subiaco","surfers":"surfers paradise",
  "sutho":"sutherland","swh":"swan hill",
  "syu":"warraber","t bar":"toowoomba",
  "tallawoladah":"the rocks","talwalpin":"karragarra",
  "tar gan gil":"mount kosciuszko","tarra":"dawes pt",
  "taseumaenia":"tasmania","tasimaniya":"tasmania",
  "tasmanien":"tasmania","tassie":"tasmania",
  "tasumania":"tasmania","tca":"tennant creek",
  "teerk roo ra":"peel island","tem":"temora",
  "tempy":"templestowe","territorio da capital australiana":"australian capital territory",
  "territorio do north":"northern territory","teutoburg":"witta",
  "tgn":"traralgon","the berra":"canberra",
  "the bool":"warrnambool","the bra":"maroubra",
  "the bungles":"purnululu","the curry":"cloncurry",
  "the doo":"humpty doo","the gatha":"leongatha",
  "the go":"bendigo","the gool":"warragul",
  "the gully":"ferntree gully","the isa":"mount isa",
  "the ky":"kyabram","the lucky country":"australia",
  "the mud":"coochiemudlo","the nullarbor":"nullarbor plain",
  "the olgas":"kata tjuta","the prom":"wilsons promontory",
  "the rat":"ballarat","the riff":"penrith",
  "the roy":"collaroy","the scray":"footscray",
  "the switch":"ipswich","the tennant":"tennant creek",
  "the thag":"wonthaggi","the top end":"top end",
  "thommo":"thomastown","timtumili minanya":"derwent river",
  "titima":"trefoil island","tiwi":"tiwi islands",
  "tjoritja":"west macdonnell ranges","tmu":"tumut",
  "tmw":"tamworth","toony":"toongabbie",
  "torrens river":"river torrens","torres straits":"torres strait",
  "tpr":"tom price","trags":"traralgon",
  "tro":"taree","trouwunna":"flinders island",
  "tuggers":"tuggeranong","tulmur":"ipswich",
  "tumbalong":"darling harbour","turtle backed":"yam",
  "upper gully":"upper ferntree gully","utju":"areyonga",
  "walungurru":"kintore","wambool":"macquarie river",
  "wang":"wangaratta","waraber":"warraber",
  "wareamah":"cockatoo island","warenekomekar":"swan island",
  "warrang":"sydney","watiyawanu":"mount liebig",
  "watsy":"watsonia","waybeni":"thursday",
  "wayterkobuner":"waterhouse island","wei":"weipa",
  "west macdonnells":"west macdonnell ranges","west molle":"daydream",
  "west oz":"western australia","wga":"wagga wagga",
  "wge":"walgett","wgt":"wangaratta",
  "whaley":"whale beach","wilayah pulau krismas":"christmas island",
  "willy":"williamstown","wilsons prom":"wilsons promontory",
  "winsto":"winston hills","wmb":"warrnambool",
  "wol":"wollongong","wollumbin":"mount warning",
  "wooditchup":"margaret river","woopi":"woolgoolga",
  "wooroonooran":"mount bellenden ker","wtb":"toowoomba",
  "wukalina":"mount william","wukaluwikiwayna":"maria island",
  "wwy":"west wyalong","wya":"whyalla",
  "xch":"christmas island","xi aodaliya":"western australia",
  "xin nan weiershi":"new south wales","xini":"sydney",
  "yarra south":"south yarra","yingina":"great lake",
  "yiruk":"wilsons promontory","yurong":"mrs macquaries pt",
  "zenadth kes":"torres strait","zne":"newman",
  /* round9: JP/KR/TW place-name variants */
  "a li shan":"alishan","a lian":"alian",
  "a lien":"alian","agematu":"agematsu",
  "agj":"aguni","aisyo":"aisho",
  "aizu":"fukushima","aizuwakamatu":"aizuwakamatsu",
  "akamagaseki":"shimonoseki","akeshi":"akkeshi",
  "akisima":"akishima","akkesi":"akkeshi",
  "amami ohshima":"amami oshima","amami ooshima":"amami oshima",
  "amtaedo":"amtae","an ding":"anding",
  "an le":"anle","an nan":"annan",
  "an ping":"anping","an ting":"anding",
  "andongsi":"andong","anmyon":"anmyeon",
  "anmyon do":"anmyeon","anmyondo":"anmyeon",
  "anpin":"anping","ansansi":"ansan",
  "anseongsi":"anseong","ansongsi":"anseong",
  "anyangsi":"anyang","aogasima":"aogashima",
  "aoj":"aomori","apasiri":"abashiri",
  "asakuti":"asakuchi","asansi":"asan",
  "asikaga":"ashikaga","asikita":"ashikita",
  "asj":"amami","asyoro":"ashoro",
  "atubetu":"atsubetsu","awasimaura":"awashimaura",
  "awazi":"awaji","awazisima":"awajishima",
  "axt":"akita","ba de":"bade",
  "ba li":"bali","baengnyeongdo":"baengnyeong",
  "bai he":"baihe","bai sha":"baisha",
  "ban qiao":"banqiao","banciao":"banqiao",
  "banshu":"hyogo","baojhong":"baozhong",
  "bei gan":"beigan","bei men":"beimen",
  "bei tou":"beitou","bei tun":"beitun",
  "biau lek":"miaoli","biaulek":"miaoli",
  "bigeumdo":"bigeum","bihuka":"bifuka",
  "bijindo":"bijin","bioritsu":"miaoli",
  "bishu":"okayama","bitchu":"okayama",
  "boeungun":"boeun","bogildo":"bogil",
  "bonghwagun":"bonghwa","bonin":"ogasawara",
  "boryeongsi":"boryeong","boseonggun":"boseong",
  "botel tobago":"lanyu","buangun":"buan",
  "bucheonsi":"bucheon","bundanggu":"bundang",
  "bungo":"oita","bunkyoh":"bunkyo",
  "bunkyoo":"bunkyo","bunsan":"wenshan",
  "bupyeonggu":"bupyeong","busanjingu":"busanjin",
  "busansi":"busan","buyeogun":"buyeo",
  "byoritsu":"miaoli","chaesong":"jaesong",
  "chamsil":"jamsil","chang hua":"changhua",
  "changgi":"janggi","changhanpyong":"janghanpyeong",
  "changhunggun":"jangheung","changjhih":"changzhi",
  "changjon":"jangjeon",
  "changnam":"jangnam","changnim":"jangnim",
  "changnyeonggun":"changnyeong","changnyonggun":"changnyeong",
  "changsonggun":"jangseong","changsugun":"jangsu",
  "changsungpo":"jangseungpo","changwonsi":"changwon",
  "chaojhou":"chaozhou","chayang":"jayang",
  "che cheng":"checheng","chechonsi":"jecheon",
  "cheju do":"jeju","chejudo":"jeju",
  "chemulpo":"incheon","cheoingu":"cheoin",
  "cheonansi":"cheonan","cheongdogun":"cheongdo",
  "cheongjusi":"cheongju","cheongsando":"cheongsan",
  "cheongsonggun":"cheongsong","cheongwongu":"cheongwon",
  "cheongyanggun":"cheongyang","cheorwongun":"cheorwon",
  "chhiuna":"shulin","chi chin":"qijin",
  "chi kan":"chihkan","chi ku":"qigu",
  "chi lung":"keelung","chi mei":"qimei",
  "chi shan":"qishan","chi tu":"qidu",
  "chia hsien":"jiaxian","chia i":"chiayi",
  "chia li":"jiali","chiai":"chiayi",
  "chiang chun":"jiangjun","chiao tou":"qiaotou",
  "chien chen":"qianzhen","chien chin":"qianjin",
  "chih kan":"chihkan","chihsingtan":"qixingtan",
  "chikan":"chihkan","chilgokgun":"chilgok",
  "chimkhe":"shenkeng","chin cheng":"jincheng",
  "chin hu":"jinhu","chin men":"kinmen",
  "chin ning":"jinning","chin sha":"jinsha",
  "chin shan":"jinshan","chinchongun":"jincheon",
  "chindogun":"jindo","ching shui":"qingshui",
  "chinhae":"jinhae","chinhaegu":"jinhae",
  "chinjusi":"jinju","chiohmui":"shimen",
  "chiong hua":"changhua","chionghua":"changhua",
  "chipubetsu":"chippubetsu","chipyong":"jipyeong",
  "chirisan":"jirisan","chitu":"qidu",
  "chiu fen":"jiufen","chiufen":"jiufen",
  "chohfu":"chofu","chohshi":"choshi",
  "chohsi":"zhuoxi","chohu":"chofu",
  "choin":"cheoin","choingu":"cheoin",
  "choksong":"jeokseong","cholan":"zhuolan",
  "chollabukdo":"jeollabuk","chollanamdo":"jeollanam",
  "chomchon":"jeomchon","chomdong":"jeomdong",
  "chonansi":"cheonan","chongbuk":"cheongbuk",
  "chongdam":"cheongdam","chongdogun":"cheongdo",
  "chongfa":"changhua","chonggwan":"jeonggwan",
  "chongjusi":"cheongju","chongna":"cheongna",
  "chongnogu":"jongno","chongnyong":"cheongnyong",
  "chongok":"jeongok","chongpyong":"cheongpyeong",
  "chongsan":"cheongsan","chongsando":"cheongsan",
  "chongsonggun":"cheongsong","chongsongun":"jeongseon",
  "chongun":"cheongun","chongupsi":"jeongeup",
  "chongwon":"cheongwon","chongwongu":"cheongwon",
  "chongyanggun":"cheongyang","chonho":"cheonho",
  "chonjusi":"jeonju","chonnong":"jeonnong",
  "choofu":"chofu","chooshi":"choshi",
  "chorwongun":"cheorwon","chosi":"choshi",
  "choufu":"chofu","choushi":"choshi",
  "chu kuang":"juguang","chujado":"chuja",
  "chuksan":"juksan","chuncheonsi":"chuncheon",
  "chunchonsi":"chuncheon","chung cheng":"zhongzheng",
  "chung ho":"zhonghe","chung hsi":"zhongxi",
  "chung li":"zhongli","chung shan":"zhongshan",
  "chungbuk":"chungcheongbuk","chungbukdo":"chungcheongbuk",
  "chungcheongbuk do":"chungcheongbuk","chungcheongbukdo":"chungcheongbuk",
  "chungcheongnam do":"chungcheongnam","chungcheongnamdo":"chungcheongnam",
  "chungchongbukdo":"chungcheongbuk","chungchongnamdo":"chungcheongnam",
  "chungdong":"jungdong","chunghsi":"zhongxi",
  "chunghwa":"junghwa","chungjusi":"chungju",
  "chungliak":"zhongli","chungnam":"chungcheongnam",
  "chungnamdo":"chungcheongnam","chungnanggu":"jungnang",
  "chungpyong":"jeungpyeong","chungpyonggun":"jeungpyeong",
  "chungwongu":"jungwon","chunjih":"chunri",
  "chunrih":"chunri","churye":"jurye",
  "chuseihokudo":"chungcheongbuk","chuseinando":"chungcheongnam",
  "chuubu":"chubu","chuugoku":"chugoku",
  "chwachon":"jwagcheon","chwadong":"jwadong",
  "cianjhen":"qianzhen","cianjin":"qianjin",
  "ciaotou":"qiaotou","cidu":"qidu",
  "cigu":"qigu","cihtong":"citong",
  "cijin":"qijin","cimei":"qimei",
  "cingshuei":"qingshui","cishan":"qishan",
  "cisingtan":"qixingtan","cjj":"cheongju",
  "cmj":"qimei","cts":"sapporo",
  "cyi":"chiayi","cyonglin":"qionglin",
  "da an":"daan","da dao cheng":"dadaocheng",
  "da du":"dadu","da jia":"dajia",
  "da li":"dali","da liao":"daliao",
  "da nei":"danei","da she":"dashe",
  "da shu":"dashu","da tong":"datong",
  "da xi":"daxi","da ya":"daya",
  "da yuan":"dayuan","daecheongdo":"daecheong",
  "daecheonsi":"daecheon","daedeokgu":"daedeok",
  "daegusi":"daegu","daehanminguk":"south korea",
  "daejeonsi":"daejeon","dalseogu":"dalseo",
  "dalseonggun":"dalseong","damyanggun":"damyang",
  "dangjinsi":"dangjin","danshuei":"tamsui",
  "danwongu":"danwon","danyanggun":"danyang",
  "dasi":"daxi","dazaihu":"dazaifu",
  "deogyanggu":"deogyang","deokjeokdo":"deokjeok",
  "deokjingu":"deokjin","dobonggu":"dobong",
  "dochodo":"docho","dong sha":"dongsha",
  "dong shan":"dongshan","dong yin":"dongyin",
  "dongangu":"dongan","dongdaemungu":"dongdaemun",
  "dongducheonsi":"dongducheon","donghaesi":"donghae",
  "dongjakgu":"dongjak","dongnaegu":"dongnae",
  "dongnamgu":"dongnam","dongshih":"dongshi",
  "douliou":"douliu","doutonbori":"dotonbori",
  "dsx":"dongsha","dunan":"yonaguni",
  "east agatsuma":"higashiagatsuma","east chichibu":"higashichichibu",
  "east izu":"higashiizu","east kagawa":"higashikagawa",
  "east kagura":"higashikagura","east kawa":"higashikawa",
  "east kurume":"higashikurume","east matsushima":"higashimatsushima",
  "east matsuyama":"higashimatsuyama","east murayama":"higashimurayama",
  "east naruse":"higashinaruse","east osaka":"higashiosaka",
  "east shirakawa":"higashishirakawa","east sonogi":"higashisonogi",
  "east sumiyoshi":"higashisumiyoshi","east yamato":"higashiyamato",
  "east yodogawa":"higashiyodogawa","east yoshino":"higashiyoshino",
  "ecchu":"toyama","echigo":"nii street",
  "echu":"toyama","eiheizi":"eiheiji",
  "enbetu":"enbetsu","engho":"yonghe",
  "engko":"yingge","enshu":"shizuoka",
  "erhlin":"erlin","erhlun":"erlun",
  "erhshui":"ershui","ershuei":"ershui",
  "etazima":"etajima","etchu":"toyama",
  "etizen":"echizen","etizencho":"echizencho",
  "etizentyo":"echizencho","euiryeong":"uiryeong",
  "euiseong":"uiseong","euiwang":"uiwang",
  "euiwangsi":"uiwang","eumseonggun":"eumseong",
  "eunpyeonggu":"eunpyeong","fa lien":"hualien",
  "falien":"hualien","fan lu":"fanlu",
  "fang liao":"fangliao","fang shan":"fangshan",
  "fang yuan":"fangyuan","fen yuan":"fenyuan",
  "feng lin":"fenglin","feng shan":"fengshan",
  "feng yuan":"fengyuan","fengpin":"fengbin",
  "fks":"fukushima","fongbin":"fengbin",
  "fonglin":"fenglin","fongshan":"fengshan",
  "fongyuan":"fengyuan","formose":"taiwan",
  "fort provintia":"chihkan","fort zeelandia":"anping",
  "fsz":"shizuoka","fu hsing":"fuxing",
  "fu li":"fuli","fu xing":"fuxing",
  "fuchuu":"fuchu","fukuoca":"fukuoka",
  "fusanfu":"busan","fusing":"fuxing",
  "gaj":"yama street","gang shan":"gangshan",
  "gangbukgu":"gangbuk","gangdonggu":"gangdong",
  "ganghwado":"ganghwa","ganghwagun":"ganghwa",
  "gangjingun":"gangjin","gangnamgu":"gangnam",
  "gangneungsi":"gangneung","gangseogu":"gangseo",
  "gangwon do":"gangwon","gangwondo":"gangwon",
  "gao syong":"kaohsiung","gao xiong":"kaohsiung",
  "gaosyong":"kaohsiung","gapyeonggun":"gapyeong",
  "geochanggun":"geochang","geojedo":"geoje",
  "geojesi":"geoje","geomdandong":"geomdan",
  "geomundo":"geomun","geumcheongu":"geumcheon",
  "geumjeonggu":"geumjeong","geumsangun":"geumsan",
  "giappone":"japan","giheunggu":"giheung",
  "gijanggun":"gijang","gimcheonsi":"gimcheon",
  "gimhaesi":"gimhae","gimjesi":"gimje",
  "gimposi":"gimpo","gni":"ludao",
  "gochanggun":"gochang","goesangun":"goesan",
  "goheunggun":"goheung","goko":"wugu",
  "gokseonggun":"gokseong","gong liao":"gongliao",
  "gongjusi":"gongju","goryeonggun":"goryeong",
  "goseonggun":"goseong","goshu":"shiga",
  "gotoh":"goto","gotoo":"goto",
  "goyangsi":"goyang","gozyome":"gojome",
  "gu shan":"gushan","guan miao":"guanmiao",
  "guan tian":"guantian","guan yin":"guanyin",
  "guansi":"guanxi","gueiren":"guiren",
  "gueishan":"guishan","gui ren":"guiren",
  "gui shan":"guishan","gumisi":"gumi",
  "gumma":"gunma","gunposi":"gunpo",
  "gunsansi":"gunsan","gunwigun":"gunwi",
  "guosing":"guoxing","gurisi":"guri",
  "gurogu":"guro","guryegun":"gurye",
  "guzyo":"gujo","gwacheonsi":"gwacheon",
  "gwanakgu":"gwanak","gwangjingu":"gwangjin",
  "gwangjusi":"gwangju","gwangmyeongsi":"gwangmyeong",
  "gwangsangu":"gwangsan","gwangyangsi":"gwangyang",
  "gwonseongu":"gwonseon","gyeongbuk":"gyeongsangbuk",
  "gyeongbukdo":"gyeongsangbuk","gyeonggi do":"gyeonggi",
  "gyeonggido":"gyeonggi","gyeongjusi":"gyeongju",
  "gyeongnam":"gyeongsangnam","gyeongnamdo":"gyeongsangnam",
  "gyeongsangbuk do":"gyeongsangbuk","gyeongsangbukdo":"gyeongsangbuk",
  "gyeongsangnam do":"gyeongsangnam","gyeongsangnamdo":"gyeongsangnam",
  "gyeongsansi":"gyeongsan","gyeongseongbu":"seoul",
  "gyeryongsi":"gyeryong","gyeyanggu":"gyeyang",
  "hac":"hachijojima","hadonggun":"hadong",
  "haenamgun":"haenam","haeundaegu":"haeundae",
  "hahazima":"hahajima","hakodadi":"hakodate",
  "hamangun":"haman","hamatonbetu":"hamatonbetsu",
  "hampyeonggun":"hampyeong","hampyonggun":"hampyeong",
  "hamyanggun":"hamyang","hansando":"hansan",
  "hanseongbu":"seoul","hapcheongun":"hapcheon",
  "hapchongun":"hapcheon","hapjong":"hapjeong",
  "hasikami":"hashikami","hasima":"hashima",
  "hasimoto":"hashimoto","hatijozima":"hachijojima",
  "hatiro street":"hachiro street","hatizyozima":"hachijojima",
  "hatukaiti":"hatsukaichi","hauido":"haui",
  "hayasima":"hayashima","he ping":"heping",
  "heijokyo":"nara","heijoukyou":"nara",
  "heng chun":"hengchun","heng shan":"hengshan",
  "heuksando":"heuksan","heungdeokgu":"heungdeok",
  "higashinippori":"east nippori","higasiagatuma":"higashiagatsuma",
  "higasidori":"higashidori","higasihirosima":"higashihiroshima",
  "higasiizu":"higashiizu","higasikagawa":"higashikagawa",
  "higasikagura":"higashikagura","higasikawa":"higashikawa",
  "higasikurume":"higashikurume","higasikusira":"higashikushira",
  "higasimatusima":"higashimatsushima","higasimatuyama":"higashimatsuyama",
  "higasimiyosi":"higashimiyoshi","higasimurayama":"higashimurayama",
  "higasinada":"higashinada","higasinari":"higashinari",
  "higasinaruse":"higashinaruse","higasine":"higashine",
  "higasiomi":"higashiomi","higasisirakawa":"higashishirakawa",
  "higasisonogi":"higashisonogi","higasisumiyosi":"higashisumiyoshi",
  "higasititibu":"higashichichibu","higasiura":"higashiura",
  "higasiyamato":"higashiyamato","higasiyosino":"higashiyoshino",
  "higo":"kumamoto","himesima":"himeshima",
  "hin":"sacheon","hiratuka":"hiratsuka",
  "hiroh":"hiroo","hiroschima":"hiroshima",
  "hirou":"hiroo","hiroxima":"hiroshima",
  "hitati":"hitachi","hitatinaka":"hitachinaka",
  "hitatiomiya":"hitachiomiya","hitiso":"hichiso",
  "hitoyosi":"hitoyoshi","hna":"hanamaki",
  "ho ping":"heping","hoa lian":"hualien",
  "hoalian":"hualien","hodatusimizu":"hodatsushimizu",
  "hoechon":"hoecheon","hoengseonggun":"hoengseong",
  "hoengsonggun":"hoengseong","hohuanshan":"hehuanshan",
  "hokaido":"hokkaido","hokkaidoh":"hokkaido",
  "hokkaidoo":"hokkaido","hokuto":"beitou",
  "hombetsu":"honbetsu","honbetu":"honbetsu",
  "hongcheongun":"hongcheon","hongchongun":"hongcheon",
  "hongseonggun":"hongseong","hongsonggun":"hongseong",
  "hongtouyu":"lanyu","honshuu":"honshu",
  "honsyu":"honshu","honsyuu":"honshu",
  "honzyo":"honjo","hou bi":"houbi",
  "hou li":"houli","hou pi":"houbi",
  "hsg":"saga","hsi chih":"xizhi",
  "hsi kang":"xigang","hsi men ting":"ximending",
  "hsi tun":"xitun","hsi yu":"xiyu",
  "hsia ying":"xiaying","hsiang shan":"xiangshan",
  "hsiangshan":"xiangshan","hsiao chin men":"lieyu",
  "hsiao kang":"xiaogang","hsiao liu chiu":"liuqiu",
  "hsiaochinmen":"lieyu","hsiaoliuchiu":"liuqiu",
  "hsienhsi":"xianxi","hsikou":"xikou",
  "hsin chu":"hsinchu","hsin chuang":"xinzhuang",
  "hsin hsing":"xinxing","hsin hua":"xinhua",
  "hsin i":"xinyi","hsin pei":"new taipei",
  "hsin she":"xinshe","hsin shih":"xinshi",
  "hsin tien":"xindian","hsin wu":"xinwu",
  "hsin ying":"xinying","hsincheng":"xincheng",
  "hsinfeng":"xinfeng","hsini":"xinyi",
  "hsinkang":"xingang","hsinpei":"new taipei",
  "hsinpi":"xinpi","hsinpu":"xinpu",
  "hsinshe":"xinshe","hsinyuan":"xinyuan",
  "hsiulin":"xiulin","hsueh chia":"xuejia",
  "hsuehshan":"xueshan","hsz":"hsinchu",
  "htr":"hateruma","hu hsi":"huxi",
  "hu kou":"hukou","hu nei":"hunei",
  "hu wei":"huwei","hu xi":"huxi",
  "hua lian":"hualien","hua lien":"hualien",
  "hua tan":"huatan","hualian":"hualien",
  "huchu":"fuchu","hudai":"fudai",
  "huehuki":"fuefuki","hukaya":"fukaya",
  "huksan":"heuksan","huksando":"heuksan",
  "huksok":"heukseok","hukuroi":"fukuroi",
  "hukusaki":"fukusaki","hukuti":"fukuchi",
  "hukutiyama":"fukuchiyama","hun":"hualien",
  "huna street":"funa street","hunahasi":"funahashi",
  "hungchon":"heungcheon","hungdok":"heungdeok",
  "hungdokgu":"heungdeok","hurano":"furano",
  "hurubira":"furubira","hurudono":"furudono",
  "husi":"huxi","hutaba":"futaba",
  "huttu":"futtsu","hutyu":"fuchu",
  "hutyuu":"fuchu","huzieda":"fujieda",
  "huziidera":"fujiidera","huzikawa":"fujikawa",
  "huzikawagutiko":"fujikawaguchiko","huzimino":"fujimino",
  "huzioka":"fujioka","huzisato":"fujisato",
  "huziyosida":"fujiyoshida","hwacheongun":"hwacheon",
  "hwachongun":"hwacheon","hwahyon":"hwahyeon",
  "hwamyong":"hwamyeong","hwaseongsi":"hwaseong",
  "hwasongsi":"hwaseong","hwasungun":"hwasun",
  "hyohgo":"hyogo","hyonpung":"hyeonpung",
  "hyoogo":"hyogo","icheonsi":"icheon",
  "ichon":"icheon","ichonsi":"icheon",
  "iej":"iejima","iizima":"iijima",
  "iksansi":"iksan","ikutizima":"ikuchijima",
  "ilha formosa":"taiwan","ilsandonggu":"ilsandong",
  "ilsanseogu":"ilsanseo","ilsanso":"ilsanseo",
  "ilsansogu":"ilsanseo","imjado":"imja",
  "imsilgun":"imsil","inaba":"tottori",
  "inasiki":"inashiki","inawasiro":"inawashiro",
  "incheonsi":"incheon","injegun":"inje",
  "iocoama":"yokohama","isinomaki":"ishinomaki",
  "isioka":"ishioka","isla formosa":"taiwan",
  "itaewondong":"itaewon","itikawamisato":"ichikawamisato",
  "itu aba":"taiping","ituaba":"taiping",
  "itukusima":"itsukushima","iwashiro":"fukushima",
  "iwatuki":"iwatsuki","iwk":"iwakuni",
  "izo":"izumo","izumiotu":"izumiotsu",
  "jaeundo":"jaeun","jangangu":"jangan",
  "jangheunggun":"jangheung","jangseonggun":"jangseong",
  "jangsugun":"jangsu","japao":"japan",
  "jecheonsi":"jecheon","jedo":"tokyo",
  "jeju do":"jeju","jejudo":"jeju",
  "jejusi":"jeju","jemulpo":"incheon",
  "jen ai":"renai","jen te":"rende",
  "jen wu":"renwu","jeollabuk do":"jeollabuk",
  "jeollabukdo":"jeollabuk","jeollanam do":"jeollanam",
  "jeollanamdo":"jeollanam","jeomchonsi":"jeomchon",
  "jeonbuk":"jeollabuk","jeonbukdo":"jeollabuk",
  "jeongeupsi":"jeongeup","jeongseongun":"jeongseon",
  "jeonjusi":"jeonju","jeonnam":"jeollanam",
  "jeonnamdo":"jeollanam","jeungpyeonggun":"jeungpyeong",
  "jhanghua":"changhua","jhonghe":"zhonghe",
  "jhongjheng":"zhongzheng","jhongliao":"zhongliao",
  "jhongpu":"zhongpu","jhongshan":"zhongshan",
  "jhongsi":"zhongxi","jhuangwei":"zhuangwei",
  "jhubei":"zhubei","jhuci":"zhuqi",
  "jhudong":"zhudong","jhunan":"zhunan",
  "jhushan":"zhushan","jhutang":"zhutang",
  "jhutian":"zhutian","ji long":"keelung",
  "jia li":"jiali","jia yi":"chiayi",
  "jiang jun":"jiangjun","jiangjyun":"jiangjun",
  "jianshih":"jianshi","jiaosi":"jiaoxi",
  "jiasian":"jiaxian","jihyuehtan":"sun moon lake",
  "jin cheng":"jincheng","jin hu":"jinhu",
  "jin men":"kinmen","jin ning":"jinning",
  "jin sha":"jinsha","jin shan":"jinshan",
  "jincheongun":"jincheon","jindodo":"jindo",
  "jindogun":"jindo","jinfong":"jinfeng",
  "jinhaegu":"jinhae","jinhaesi":"jinhae",
  "jinjusi":"jinju","jioufen":"jiufen",
  "jiouru":"jiuru","jiu fen":"jiufen",
  "joetu":"joetsu","johetsu":"joetsu",
  "johsoh":"joso","jokohama":"yokohama",
  "jongnogu":"jongno","jooetsu":"joetsu",
  "joonan":"jonan","joosoo":"joso",
  "jootoo":"joto","jooyoo":"joyo",
  "joshu":"gunma","jouetsu":"joetsu",
  "jounan":"jonan","joushuu":"gunma",
  "jousou":"joso","joutou":"joto",
  "jouyou":"joyo","ju guang":"juguang",
  "juei fang":"ruifang","jueifang":"ruifang",
  "jueisuei":"ruisui","jungnanggu":"jungnang",
  "jungwongu":"jungwon","juusoh":"juso",
  "juusou":"juso","jyuguang":"juguang",
  "ka gi":"chiayi","ka ngi":"chiayi",
  "kaebong":"gaebong","kaegun":"gaegun",
  "kaehwa":"gaehwa","kaepo":"gaepo",
  "kagamiisi":"kagamiishi","kalhyon":"galhyeon",
  "kami furano":"kamifurano","kami kitayama":"kamikitayama",
  "kami shihoro":"kamishihoro","kamigyoo":"kamigyo",
  "kamigyou":"kamigyo","kamihurano":"kamifurano",
  "kamiiti":"kamiichi","kamikatu":"kamikatsu",
  "kamikosiki":"kamikoshiki","kamisihoro":"kamishihoro",
  "kamizima":"kamijima","kamjon":"gamjeon",
  "kanam":"ganam","kang shan":"gangshan",
  "kangbukgu":"gangbuk","kangchon":"gangcheon",
  "kangdonggu":"gangdong","kanghwado":"ganghwa",
  "kanghwagun":"ganghwa","kangi":"chiayi",
  "kangjingun":"gangjin","kangnamgu":"gangnam",
  "kangneung":"gangneung","kangnungsi":"gangneung",
  "kangsogu":"gangseo","kangwon do":"gangwon",
  "kangwondo":"gangwon","kanonzi":"kanonji",
  "kanting":"kanding","kantoh":"kanto",
  "kantoo":"kanto","kantou":"kanto",
  "kao hsiung":"kaohsiung","kapyonggun":"gapyeong",
  "kasamatu":"kasamatsu",
  "kasihara":"kashihara","kasiwara":"kashiwara",
  "kasiwazaki":"kashiwazaki","katasina":"katashina",
  "katuragi":"katsuragi","katurao":"katsurao",
  "katuura":"katsuura","katuyama":"katsuyama",
  "kawati":"kawachi","kawatinagano":"kawachinagano",
  "kawauti":"kawauchi","kawazima":"kawajima",
  "kayang":"gayang","kayasan":"gayasan",
  "kazusa":"chiba","ke lang":"keelung",
  "kee lung":"keelung","keikido":"gyeonggi",
  "keishohokudo":"gyeongsangbuk","keishonando":"gyeongsangnam",
  "ken ding":"kenting","ken ting":"kenting",
  "kenbuti":"kenbuchi","kending":"kenting",
  "keryong":"gyeryong","keryongsan":"gyeryongsan",
  "keryongsi":"gyeryong","khh":"kaohsiung",
  "kibityuo":"kibichuo","kihunggu":"giheung",
  "kijanggun":"gijang","kildong":"gildong",
  "kim mng":"kinmen","kimchonsi":"gimcheon",
  "kimhaesi":"gimhae","kimitu":"kimitsu",
  "kimjesi":"gimje","kimmng":"kinmen",
  "kimmun":"kinmen","kimobetu":"kimobetsu",
  "kimotuki":"kimotsuki","kimposi":"gimpo",
  "kimsan":"jinshan","kin men":"kinmen",
  "kinmon":"kinmen","kiongliau":"gongliao",
  "kirisima":"kirishima","kishu":"wakayama",
  "kishuu":"wakayama","kisiwada":"kishiwada",
  "kitahirosima":"kitahiroshima","kitakyushuu":"kitakyushu",
  "kitakyuushuu":"kitakyushu","kitasiobara":"kitashiobara",
  "kitazima":"kitajima","kix":"osaka",
  "kjp":"zamami","kkj":"kitakyushu",
  "kmq":"komatsu","knh":"kinmen",
  "ko hiong":"kaohsiung","kobayasi":"kobayashi",
  "kochok":"gocheok",
  "koesangun":"goesan","kogendo":"gangwon",
  "kohbe":"kobe","kohchi":"kochi",
  "kohfu":"kofu","kohiong":"kaohsiung",
  "kohiung":"kaohsiung","kohsai":"kosai",
  "kohshu":"koshu","kohtoh":"koto",
  "kohunggun":"goheung","kojedo":"geoje",
  "kojesi":"geoje","koksonggun":"gokseong",
  "kokura north":"kokurakita","kokura south":"kokuraminami",
  "komatu":"komatsu","komatusima":"komatsushima",
  "komdan":"geomdan","komun":"geomun",
  "komundo":"geomun","kongdo":"gongdo",
  "konghang":"gonghang","kongjusi":"gongju",
  "kongnung":"gongneung","konsi":"guanxi",
  "konyim":"guanyin","koochi":"kochi",
  "koofu":"kofu","koohbe":"kobe",
  "koohoku":"kohoku","koosai":"kosai",
  "kooshu":"koshu","kootoo":"koto",
  "koryonggun":"goryeong","kosikizima":"koshikijima",
  "kosimizu":"koshimizu","kosyu":"koshu",
  "koufu":"kofu","kouhoku":"kohoku",
  "kouhu":"kofu","kousai":"kosai",
  "koushu":"koshu","kouti":"kochi",
  "koyangsi":"goyang","koyo":"geoyeo",
  "kozuke":"gunma","kozusima":"kozushima",
  "kpo":"pohang","ku shan":"gushan",
  "kuan miao":"guanmiao","kuan tien":"guantian",
  "kuan yin":"guanyin","kucchan":"kutchan",
  "kuchan":"kutchan","kudamatu":"kudamatsu",
  "kuei jen":"guiren","kuei shan":"guishan",
  "kuisan":"guishan","kumchongu":"geumcheon",
  "kumgok":"geumgok","kumgwang":"geumgwang",
  "kumisi":"gumi","kumjonggu":"geumjeong",
  "kumsa":"geumsa","kumsangun":"geumsan",
  "kuneppu":"kunneppu","kung liao":"gongliao",
  "kunnam":"gunnam","kunposi":"gunpo",
  "kunsansi":"gunsan","kunwigun":"gunwi",
  "kupo":"gupo","kurae":"gurae",
  "kurayosi":"kurayoshi","kuri":"guri",
  "kurisi":"guri","kuro":"guro",
  "kurogu":"guro","kuroisi":"kuroishi",
  "kuromatunai":"kuromatsunai","kurosima":"kuroshima",
  "kurosio":"kuroshio","kuryegun":"gurye",
  "kusimoto":"kushimoto","kuso":"guseo",
  "kusur":"kushiro","kutinoerabu":"kuchinoerabu",
  "kuttyan":"kutchan","kuui":"guui",
  "kwachonsi":"gwacheon","kwaejong":"gwaejeong",
  "kwahae":"gwahae","kwanakgu":"gwanak",
  "kwangalli":"gwangalli","kwangbok":"gwangbok",
  "kwanggyo":"gwanggyo","kwangjang":"gwangjang",
  "kwangjingu":"gwangjin","kwangjok":"gwangjeok",
  "kwangjusi":"gwangju","kwangmyongsi":"gwangmyeong",
  "kwangsangu":"gwangsan","kwangtan":"gwangtan",
  "kwangyangsi":"gwangyang","kwanin":"gwanin",
  "kwansai":"kansai","kwonsongu":"gwonseon",
  "kyd":"lanyu","kyeyanggu":"gyeyang",
  "kyohto":"kyoto","kyonggi do":"gyeonggi",
  "kyonggido":"gyeonggi","kyongjusi":"gyeongju",
  "kyongsangbukdo":"gyeongsangbuk","kyongsangnamdo":"gyeongsangnam",
  "kyongsansi":"gyeongsan","kyoogoku":"kyogoku",
  "kyooto":"kyoto","kyougoku":"kyogoku",
  "kyoutou":"kyoto","kyushuu":"kyushu",
  "kyusyu":"kyushu","kyuushuu":"kyushu",
  "kyuusyu":"kyushu","la la shan":"lalashan",
  "laii":"laiyi","laio":"neihu",
  "lam tau":"nantou","lamay":"liuqiu",
  "lamkang":"nangang","lamtau":"nantou",
  "lan hsu":"lanyu","lan yu":"lanyu",
  "lanhsu":"lanyu","lian jiang":"lienchiang",
  "liancourt rocks":"dokdo","lianjiang":"lienchiang",
  "lie yu":"lieyu","lieh yu":"lieyu",
  "lien chiang":"lienchiang","lien kang":"lienchiang",
  "lienkang":"lienchiang","lin kou":"linkou",
  "lin nei":"linnei","lin yuan":"linyuan",
  "ling ya":"lingya","liouciou":"liuqiu",
  "liouguei":"liugui","lioujia":"liujia",
  "lioujiao":"liujiao","liouying":"liuying",
  "little kinmen":"lieyu","liu chia":"liujia",
  "liu chiu":"liuqiu","liu gui":"liugui",
  "liu jia":"liujia","liu kuei":"liugui",
  "liu qiu":"liuqiu","liu tao":"ludao",
  "liu ying":"liuying","liuchiao":"liujiao",
  "liuchiu":"liuqiu","liungtham":"longtan",
  "liutao":"ludao","lo tung":"luodong",
  "lochiu":"luzhou","long jing":"longjing",
  "long qi":"longqi","long tan":"longtan",
  "longci":"longqi","lu chou":"luzhou",
  "lu chu":"luzhu","lu dao":"ludao",
  "lu gang":"lukang","lu kang":"lukang",
  "lu tao":"ludao","lu zhu":"luzhu",
  "lujhou":"luzhou","lujhu":"luzhu",
  "lung chi":"longqi","lung ching":"longjing",
  "lung tan":"longtan","luo dong":"luodong",
  "lutao":"ludao","luyeh":"luye",
  "lyudao":"ludao","lzn":"nangan",
  "ma dou":"madou","ma gong":"magong",
  "ma kung":"magong","ma tou":"madou",
  "ma tsu":"lienchiang","machia":"majia",
  "mai liao":"mailiao","mako":"magong",
  "makong":"magong","makubetu":"makubetsu",
  "manangu":"manan","manchou":"manzhou",
  "manjhou":"manzhou","mao kong":"maokong",
  "mao kung":"maokong","mao lin":"maolin",
  "maokung":"maokong","mapogu":"mapo",
  "masanhappogu":"masanhappo","masanhoewongu":"masanhoewon",
  "masansi":"masan","masike":"mashike",
  "masiki":"mashiki","masiko":"mashiko",
  "matubara":"matsubara","matubusi":"matsubushi",
  "matuda":"matsuda","matukawa":"matsukawa",
  "matumoto":"matsumoto","matuno":"matsuno",
  "matusige":"matsushige","matusima":"matsushima",
  "matuzaki":"matsuzaki","mei nong":"meinong",
  "mei nung":"meinong","mei shan":"meishan",
  "meitoo":"meito","meitou":"meito",
  "meuli":"miaoli","mfk":"beigan",
  "mi to":"mituo","mi tuo":"mituo",
  "miao li":"miaoli","michuholgu":"michuhol",
  "mihune":"mifune","mikawa":"aichi",
  "mikurazima":"mikurajima","minamiasigara":"minamiashigara",
  "minamietizen":"minamiechizen","minamihurano":"minamifurano",
  "minamikyusyu":"minamikyushu","minamisatuma":"minamisatsuma",
  "minamisenju":"south senju","minamisimabara":"minamishimabara",
  "minamitita":"minamichita","minamiyamasiro":"minamiyamashiro",
  "minsyong":"minxiong","miryangsi":"miryang",
  "mituke":"mitsuke","miyakezima":"miyakejima",
  "miyakonozyo":"miyakonojo","miyazima":"miyajima",
  "miyosi":"miyoshi","mmj":"matsumoto",
  "mmy":"miyakojima","mohyon":"mohyeon",
  "mokposi":"mokpo","moktong":"mokdong",
  "moriguti":"moriguchi","morotuka":"morotsuka",
  "moseusi":"moseushi","msj":"misawa",
  "muangun":"muan","mudungsan":"mudeungsan",
  "mujugun":"muju","mullae":"munrae",
  "mungyeongsi":"mungyeong","mungyongsi":"mungyeong",
  "munjong":"munjeong","musashi murayama":"musashimurayama",
  "musashikoganei":"musashi koganei","musashikosugi":"musashi kosugi",
  "musashinakahara":"musashi nakahara","musashishinjo":"musashi shinjo",
  "musasimurayama":"musashimurayama","mutan":"mudan",
  "mutuzawa":"mutsuzawa","mwx":"muan",
  "myongdong":"myeongdong","myongil":"myeongil",
  "myongnyun":"myeongnyun","myonmok":"myeonmok",
  "mzg":"magong","na ma hsia":"namaxia",
  "na ma xia":"namaxia","naafa":"naha",
  "nagasacki":"nagasaki","nagasima":"nagashima",
  "najusi":"naju","naka furano":"nakafurano",
  "naka satsunai":"nakasatsunai","naka shibetsu":"nakashibetsu",
  "nakagyoo":"nakagyo","nakagyou":"nakagyo",
  "nakahurano":"nakafurano","nakanozyo":"nakanojo",
  "nakasatunai":"nakasatsunai","nakasibetu":"nakashibetsu",
  "nakatonbetu":"nakatonbetsu","nakatu":"nakatsu",
  "nakatugawa":"nakatsugawa","nakhau":"linkou",
  "nakizin":"nakijin","namahsia":"namaxia",
  "namasia":"namaxia","namdonggu":"namdong",
  "namhaedo":"namhae","namhaegun":"namhae",
  "namporo":"nanporo","namtheu":"nantou",
  "namwonsi":"namwon","namyangjusi":"namyangju",
  "nan ao":"nanao","nan gan":"nangan",
  "nan gang":"nangang","nan hsi":"nanxi",
  "nan hua":"nanhua","nan kan":"nangan",
  "nan kang":"nangang","nan tou":"nantou",
  "nan tun":"nantun","nan tzu":"nanzi",
  "nan xi":"nanxi","nan zi":"nanzi",
  "nanba":"namba","nanchou":"nanzhou",
  "nanchuang":"nanzhuang","nanhsi":"nanxi",
  "nanjhou":"nanzhou","nanjhuang":"nanzhuang",
  "nanshu":"kagoshima","nansi":"nanxi",
  "nanzih":"nanzi","naosima":"naoshima",
  "narasino":"narashino","nasusiobara":"nasushiobara",
  "natikatuura":"nachikatsuura","nei hu":"neihu",
  "nei men":"neimen","nei pu":"neipu",
  "ngilan":"yilan","ngo":"nagoya",
  "ngs":"nagasaki","niao song":"niaosong",
  "niao sung":"niaosong","nihon":"japan",
  "niizima":"niijima","ninosima":"ninoshima",
  "nippon":"japan","nishikyou":"nishikyo",
  "nishinippori":"west nippori","nishiogikubo":"west ogikubo",
  "nisiaizu":"nishiaizu","nisigo":"nishigo",
  "nisiizu":"nishiizu","nisikatura":"nishikatsura",
  "nisikyo":"nishikyo","nisikyou":"nishikyo",
  "nisimera":"nishimera","nisinosima":"nishinoshima",
  "nisio":"nishio","nisiokoppe":"nishiokoppe",
  "nisitokyo":"nishitokyo","nisiwaga":"nishiwaga",
  "nisiwaki":"nishiwaki","nissin":"nisshin",
  "nonhyon":"nonhyeon","nonsansi":"nonsan",
  "north akita":"kitaakita","north ibaraki":"kitaibaraki",
  "north katsuragi":"kitakatsuragi","north kyushu":"kitakyushu",
  "north shiobara":"kitashiobara","nowongu":"nowon",
  "nuan nuan":"nuannuan","nungso":"neungseo",
  "obo":"obihiro","ogn":"yonaguni",
  "ogum":"ogeum","oguti":"oguchi",
  "oharai":"oarai","ohbu":"obu",
  "ohgaki":"ogaki","ohiso":"oiso",
  "ohita":"oita","ohmura":"omura",
  "ohsaka":"osaka","ohshuu":"oshu",
  "ohtawara":"otawara","ohtsu":"otsu",
  "ohtsuki":"otsuki","ohunato":"ofunato",
  "ohzora":"ozora","oisida":"oishida",
  "oit":"oita","ojeonggu":"ojeong",
  "ojong":"ojeong","ojonggu":"ojeong",
  "okcheongun":"okcheon","okchongun":"okcheon",
  "oke":"okinoerabu","okinosima":"okinoshima",
  "okj":"okayama","omati":"omachi",
  "omei":"emei","omgung":"eomgung",
  "omihatiman":"omihachiman","omisima":"omishima",
  "onchon":"oncheon","ongjingun":"ongjin",
  "onomiti":"onomichi","onzyuku":"onjuku",
  "ooarai":"oarai","ooiso":"oiso",
  "oonojo":"onojo","oonojoo":"onojo",
  "ooshuu":"oshu","ootawara":"otawara",
  "ootsu":"otsu","ootsuki":"otsuki",
  "oozora":"ozora","operperkep":"obihiro",
  "osakikamizima":"osakikamijima","osansi":"osan",
  "osino":"oshino","osumi":"kagoshima",
  "osyamambe":"oshamambe","osyu":"oshu",
  "otohuke":"otofuke","otoinepu":"otoineppu",
  "otuki":"otsuki","otuti":"otsuchi",
  "ouarai":"oarai","oubu":"obu",
  "ougaki":"ogaki","ouiso":"oiso",
  "ouita":"oita","oumura":"omura",
  "ounojo":"onojo","ounojou":"onojo",
  "ousaka":"osaka","oushu":"oshu",
  "oushuu":"oshu","outawara":"otawara",
  "outsu":"otsu","outuki":"otsuki",
  "ouzora":"ozora","owari":"aichi",
  "ozaka":"osaka","oziya":"ojiya",
  "pa li":"bali","pa te":"bade",
  "paegam":"baekam","paekhak":"baekhak",
  "paeksok":"baekseok","paengnyong":"baengnyeong",
  "paengnyongdo":"baengnyeong","paengsong":"paengseong",
  "pai ho":"baihe","pai sha":"baisha",
  "pajusi":"paju","paktau":"beitou",
  "paldalgu":"paldal","palsan":"balsan",
  "pan chiao":"banqiao","pangbae":"bangbae",
  "panghak":"banghak","panghwa":"banghwa",
  "pangkio":"banqiao","pangyodong":"pangyo",
  "panpo":"banpo","pansong":"bansong",
  "panyeo":"banyeo","patli":"bali",
  "pei kan":"beigan","pei men":"beimen",
  "pei tun":"beitun","peng hu":"penghu",
  "pengkhe":"pingxi","pengna":"pinglin",
  "phang ou":"penghu","phangfu":"penghu",
  "phangou":"penghu","phinchin":"pingzhen",
  "phintung":"pingtung","pi tou":"pitou",
  "pin tong":"pingtung","ping chen":"pingzhen",
  "ping dong":"pingtung","ping hsi":"pingxi",
  "ping lin":"pinglin","ping tung":"pingtung",
  "ping xi":"pingxi","ping zhen":"pingzhen",
  "pingdong":"pingtung","pingsi":"pingxi",
  "pintong":"pingtung","pobwon":"beobwon",
  "pocheonsi":"pocheon","pochonsi":"pocheon",
  "pogae":"bogae","pohangsi":"pohang",
  "pokchon":"bokcheon","pomchon":"beomcheon",
  "pomil":"beomil","pomo":"beomeo",
  "pondong":"beondong","pongchon":"bongcheon",
  "ponghu":"penghu","ponghwagun":"bonghwa",
  "pongso":"lanyu","poryongsi":"boryeong",
  "posonggun":"boseong","posung":"poseung",
  "poun":"boeun","poungun":"boeun",
  "pousan":"busan","pratas":"dongsha",
  "provintia":"chihkan","pu li":"puli",
  "puangun":"buan","puchonsi":"bucheon",
  "pugok":"bugok","pukhansan":"bukhansan",
  "pulgwang":"bulgwang","pundanggu":"bundang",
  "pungnae":"buknae","pupyonggu":"bupyeong",
  "pus":"busan","pusanjingu":"busanjin",
  "pusin":"puxin","puyen":"puyan",
  "puzih":"puzi","pyeongchanggun":"pyeongchang",
  "pyeongtaeksi":"pyeongtaek","pyongchanggun":"pyeongchang",
  "pyongtaeksi":"pyeongtaek","qi du":"qidu",
  "qi jin":"qijin","qi mei":"qimei",
  "qi shan":"qishan","qian jin":"qianjin",
  "qian zhen":"qianzhen","qiao tou":"qiaotou",
  "qing shui":"qingshui","rankosi":"rankoshi",
  "rato":"luodong","ren ai":"renai",
  "ren de":"rende","ren wu":"renwu",
  "republic of korea":"south korea","rihu":"rifu",
  "rikubetu":"rikubetsu","rikuchu":"iwate",
  "rikuzen":"miyagi","risiri":"rishiri",
  "riyuetan":"sun moon lake","rnj":"yoron",
  "rokkasyo":"rokkasho","rueifang":"ruifang",
  "rueisui":"ruisui","rui fang":"ruifang",
  "rusutu":"rusutsu","ryukyuu":"ryukyu",
  "ryuugasaki":"ryugasaki","ryuukyu":"ryukyu",
  "ryuukyuu":"ryukyu","saccam":"tainan",
  "sacheonsi":"sacheon","sachonsi":"sacheon",
  "sagami":"kanagawa","sagun":"sageun",
  "sahagu":"saha","saizyo":"saijo",
  "sakyoo":"sakyo","sakyou":"sakyo",
  "sambongi":"sanbongi","samcheoksi":"samcheok",
  "samcheonposi":"samcheonpo","samchoksi":"samcheok",
  "samchonpo":"samcheonpo","samjon":"samjeon",
  "samkap":"sanxia","sanagoti":"sanagochi",
  "sanasai":"ludao","sancheonggun":"sancheong",
  "sanchonggun":"sancheong","sangdanggu":"sangdang",
  "sangjusi":"sangju","sangkhe":"shuangxi",
  "sangnokgu":"sangnok","sangsan":"songshan",
  "sanhsientai":"sanxiantai","sani":"sanyi",
  "sanjhih":"sanzhi","sanshu":"aichi",
  "sansia":"sanxia","sansiantai":"sanxiantai",
  "sansing":"sanxing","santimen":"sandimen",
  "sanzyo":"sanjo","saporo":"sapporo",
  "sarabetu":"sarabetsu","saruhutu":"sarufutsu",
  "saryangdo":"saryang","sasanggu":"sasang",
  "satosyo":"satosho","satporopet":"sapporo",
  "sdj":"sendai","sejongcity":"sejong",
  "sejongsi":"sejong","sekchi":"xizhi",
  "sel":"seoul","semboku":"senboku",
  "senshu":"osaka","sensyuu":"osaka",
  "seobukgu":"seobuk","seocheongun":"seocheon",
  "seochogu":"seocho","seodaemungu":"seodaemun",
  "seogwiposi":"seogwipo","seomyeondong":"seomyeon",
  "seongbukgu":"seongbuk","seongdonggu":"seongdong",
  "seongjugun":"seongju","seongnamsi":"seongnam",
  "seongsangu":"seongsan","seosansi":"seosan",
  "seoulsi":"seoul","seowongu":"seowon",
  "sha lu":"shalu","shan hua":"shanhua",
  "shan lin":"shanlin","shan shang":"shanshang",
  "shb":"nakashibetsu","she tou":"shetou",
  "shen gang":"shengang","shen kang":"shengang",
  "shen keng":"shenkeng","shenkang":"shengang",
  "shi ding":"shiding","shi fen":"shifen",
  "shi gang":"shigang","shi lin":"shilin",
  "shi men":"shimen","shih fen":"shifen",
  "shih kang":"shigang","shih lin":"shilin",
  "shih men":"shimen","shih ting":"shiding",
  "shihding":"shiding","shihfen":"shifen",
  "shihgang":"shigang","shihzih":"shizi",
  "shimo kitayama":"shimokitayama","shimogyoo":"shimogyo",
  "shimogyou":"shimogyo","shimukapu":"shimukappu",
  "shinanyo":"shinnanyo","shinbashi":"shimbashi",
  "shinkawasaki":"shin kawasaki","shinkoenji":"shin koenji",
  "shinkoiwa":"shin koiwa","shinmatsudo":"shin matsudo",
  "shinnarashino":"shin narashino","shinokubo":"shin okubo",
  "shinosaka":"shin osaka","shinpei":"new taipei",
  "shinsaibasi":"shinsaibashi","shinshu":"nagano",
  "shinshuu":"nagano","shinurayasu":"shin urayasu",
  "shirin":"shilin","shm":"shirahama",
  "shodosima":"shodoshima","shosanbetu":"shosanbetsu",
  "shou feng":"shoufeng","shoubara":"shobara",
  "shoudoshima":"shodoshima","shoufong":"shoufeng",
  "shouka":"changhua","shounai":"shonai",
  "shu lin":"shulin","shuang hsi":"shuangxi",
  "shuang xi":"shuangxi","shuangsi":"shuangxi",
  "shui li":"shuili","shui lin":"shuilin",
  "shui shang":"shuishang","shunsen":"chuncheon",
  "shuunan":"shunan","shuuri":"shuri",
  "siangshan":"xiangshan","siansi":"xianxi",
  "siaogang":"xiaogang","siaying":"xiaying",
  "sibata":"shibata","sibayama":"shibayama",
  "sibecha":"shibecha","sibetya":"shibecha",
  "sibukawa":"shibukawa","sigang":"xigang",
  "siheungsi":"siheung","sihhu":"sihu",
  "sihoro":"shihoro","sihungsi":"siheung",
  "sijhou":"xizhou","sijonawate":"shijonawate",
  "sikama":"shikama","sikaoi":"shikaoi",
  "sikinezima":"shikinejima","sikoku":"shikoku",
  "sikokuchuo":"shikokuchuo","sikokutyuo":"shikokuchuo",
  "sikotan":"shikotan","sikou":"xikou",
  "siluo":"xiluo","simada":"shimada",
  "simamoto":"shimamoto","simanto":"shimanto",
  "simending":"ximending","simogo":"shimogo",
  "simogyo":"shimogyo","simoiti":"shimoichi",
  "simokawa":"shimokawa","simokitayama":"shimokitayama",
  "simokosiki":"shimokoshiki","simonita":"shimonita",
  "simosuwa":"shimosuwa","simotuke":"shimotsuke",
  "simotuma":"shimotsuma","simukappu":"shimukappu",
  "sin jhu":"hsinchu","sin tek":"hsinchu",
  "sinangun":"sinan","sinchng":"xinzhuang",
  "sindian":"xindian","sinfong":"xinfeng",
  "singang":"xingang","singi":"xinyi",
  "singo":"shingo","sinhua":"xinhua",
  "sinjhuang":"xinzhuang","sinjo":"shinjo",
  "sinjong":"sinjeong","sinkamigoto":"shinkamigoto",
  "sinonsen":"shinonsen","sinphu":"xinpu",
  "sinpi":"xinpi","sinpyong":"sinpyeong",
  "sinsaibasi":"shinsaibashi","sinshih":"xinshi",
  "sinsiro":"shinshiro","sinso":"sinseo",
  "sinsyuu":"nagano","sintek":"hsinchu",
  "sintiam":"xindian","sintoku":"shintoku",
  "sintomi":"shintomi","sintotukawa":"shintotsukawa",
  "sinvuk":"xinwu","sinwu":"xinwu",
  "sinying":"xinying","sinzuk":"hsinchu",
  "sinzyo":"shinjo","siogama":"shiogama",
  "sioulin":"xiulin","sioushuei":"xiushui",
  "sioya":"shioya","sioziri":"shiojiri",
  "sirahama":"shirahama","sirako":"shirako",
  "siranuka":"shiranuka","siraoka":"shiraoka",
  "sirataka":"shirataka","siroi":"shiroi",
  "siroisi":"shiroishi","sirosato":"shirosato",
  "siso":"shiso","sisui":"shisui",
  "sitara":"shitara","sitigahama":"shichigahama",
  "sitikashuku":"shichikashuku","sitikasyuku":"shichikashuku",
  "sitiso":"shichiso","situn":"xitun",
  "siyu":"xiyu","sizukuisi":"shizukuishi",
  "sizyonawate":"shijonawate","sobetu":"sobetsu",
  "sobuk":"seobuk","sobukgu":"seobuk",
  "socheongdo":"socheong","sochogu":"seocho",
  "sochongun":"seocheon","sodaemungu":"seodaemun",
  "sodaesin":"seodaesin","sodong":"seodong",
  "sogwiposi":"seogwipo","sogyo":"seogyo",
  "sohka":"soka","sohma":"soma",
  "sohsa":"sosa","sohul":"soheul",
  "sojong":"seojong","sokchon":"seokchon",
  "sokchosi":"sokcho","solsong":"seolseong",
  "song shan":"songshan","songbukgu":"seongbuk",
  "songdonggu":"seongdong","songjong":"songjeong",
  "songjugun":"seongju","songnae":"seongnae",
  "songnamsi":"seongnam","songpagu":"songpa",
  "songsan":"seongsan","songsangu":"seongsan",
  "sooja":"soja","sooka":"soka",
  "sooma":"soma","soosa":"sosa",
  "soraksan":"seoraksan","sosagu":"sosa",
  "soshu":"kanagawa","souja":"soja",
  "souka":"soka","soun":"seoun",
  "sousa":"sosa","soushu":"kanagawa",
  "south aizu":"minamiaizu","south ashigara":"minamiashigara",
  "south awaji":"minamiawaji","south furano":"minamifurano",
  "south izu":"minamiizu","south kyushu":"minamikyushu",
  "south oguni":"minamioguni","south sanriku":"minamisanriku",
  "south shimabara":"minamishimabara","south soma":"minamisoma",
  "south uonuma":"minamiuonuma","south yueh tan":"sun moon lake",
  "southkorea":"south korea","souzya":"soja",
  "sowon":"seowon","sowongu":"seowon",
  "sozya":"soja","ssuhu":"sihu",
  "su ao":"suao","suedkorea":"south korea",
  "suihong":"ruifang","sujeonggu":"sujeong",
  "sujigu":"suji","sujonggu":"sujeong",
  "sulim":"shilin","sunchanggun":"sunchang",
  "suncheonsi":"suncheon","sunchonsi":"suncheon",
  "sung shan":"songshan","suseonggu":"suseong",
  "suso":"suseo","susong":"suseong",
  "susonggu":"suseong","suweon":"suwon",
  "suwonsi":"suwon","suyeonggu":"suyeong",
  "suyonggu":"suyeong","syakotan":"shakotan",
  "syari":"shari","syo":"shonai",
  "syobara":"shobara","syodosima":"shodoshima",
  "syonai":"shonai","syosanbetu":"shosanbetsu",
  "syoubara":"shobara","syoudosima":"shodoshima",
  "syounai":"shonai","syuejia":"xuejia",
  "syueshan":"xueshan","syunan":"shunan",
  "syuri":"shuri","syuunan":"shunan",
  "ta an":"daan","ta chia":"dajia",
  "ta hsi":"daxi","ta li":"dali",
  "ta liao":"daliao","ta nei":"danei",
  "ta she":"dashe","ta shu":"dashu",
  "ta tao cheng":"dadaocheng","ta tu":"dadu",
  "ta tung":"datong","ta ya":"daya",
  "ta yuan":"dayuan","tadae":"dadae",
  "tae":"daegu","taeangun":"taean",
  "taebaeksi":"taebaek","taebang":"daebang",
  "taechi":"daechi","taechon":"daecheon",
  "taechong":"daecheong","taechongdo":"daecheong",
  "taedok":"daedeok","taedokgu":"daedeok",
  "taerim":"daerim","taesin":"daesin",
  "tagazyo":"tagajo","tai an":"taian",
  "tai chung":"taichung","tai dong":"taitung",
  "tai lu ge":"taroko","tai lu ko":"taroko",
  "tai ma li":"taimali","tai nan":"tainan",
  "tai oan":"taiwan","tai pak":"taipei",
  "tai pei":"taipei","tai ping":"taiping",
  "tai ping shan":"taipingshan","tai shan":"taishan",
  "tai tang":"taitung","tai tiong":"taichung",
  "tai tung":"taitung","tai wan":"taiwan",
  "tai wu":"taiwu","tai zhong":"taichung",
  "taijhong":"taichung","tailuge":"taroko",
  "tailuko":"taroko","taioan":"taiwan",
  "taiouan":"taiwan","taipak":"taipei",
  "taisi":"taixi","taitang":"taitung",
  "taitiong":"taichung","tajima":"hyogo",
  "tak":"takamatsu","takahasi":"takahashi",
  "takaisi":"takaishi","takatiho":"takachiho",
  "takatu":"takatsu","takeshima":"dokdo",
  "takow":"kaohsiung","talso":"dalseo",
  "talsogu":"dalseo","talsonggun":"dalseong",
  "tam sui":"tamsui","tam tsui":"tamsui",
  "tamba":"tanba","tamna":"jeju",
  "tamtsui":"tamsui","tamyanggun":"damyang",
  "tan shui":"tamsui","tan tzu":"tanzi",
  "tan zi":"tanzi","tanba sasayama":"tamba sasayama",
  "tanegasima":"tanegashima","tangjinsi":"dangjin",
  "tangni":"dangni","tangsan":"dangsan",
  "tansui":"tamsui","tanwol":"danwol",
  "tanwongu":"danwon","tanyanggun":"danyang",
  "tanzih":"tanzi","tao yuan":"taoyuan",
  "tapi":"dapi","tapsimni":"dapsimni",
  "tapu":"dapu","tataocheng":"dadaocheng",
  "tatebayasi":"tatebayashi","tatikawa":"tachikawa",
  "tatsun":"dacun","tatu":"dadu",
  "tatuno":"tatsuno","taziri":"tajiri",
  "temma":"tenma","temmabashi":"tenmabashi",
  "tempaku":"tenpaku","tenjimbashi":"tenjinbashi",
  "tenjinbasi":"tenjinbashi","tennouji":"tennoji",
  "tenoji":"tennoji","tesikaga":"teshikaga",
  "tesio":"teshio","thaichung":"taichung",
  "thaihi":"daxi","thaisan":"taishan",
  "thaitung":"taitung","tho yen":"taoyuan",
  "thoi south":"tainan","thoinam":"tainan",
  "thoipet":"taipei","thosian":"tucheng",
  "thoyen":"taoyuan","tian liao":"tianliao",
  "tianjhong":"tianzhong","tien liao":"tianliao",
  "tienwei":"tianwei","tihayaakasaka":"chihayaakasaka",
  "tikuhoku":"chikuhoku","tikujo":"chikujo",
  "tikuma":"chikuma","tikusa":"chikusa",
  "tikusei":"chikusei","tikuzyo":"chikujo",
  "tiongcheng":"zhongzheng","tiongho":"zhonghe",
  "tiongsan":"zhongshan","tippubetu":"chippubetsu",
  "tiryu":"chiryu","titibu":"chichibu",
  "titizima":"chichijima","tizu":"chizu",
  "tkn":"tokunoshima","tks":"tokushima",
  "tnn":"tainan","toa tiu tia":"dadaocheng",
  "toatong":"datong","tobisima":"tobishima",
  "tobonggu":"dobong","togitu":"togitsu",
  "togok":"dogok","togyanggu":"deogyang",
  "togyewon":"toegyewon","togyusan":"deogyusan",
  "tohkyoh":"tokyo","tokamati":"tokamachi",
  "tokdo":"dokdo","tokjin":"deokjin",
  "tokjingu":"deokjin","tokjok":"deokjeok",
  "tokjokdo":"deokjeok","tokpo":"deokpo",
  "tokunosima":"tokunoshima","tokyou":"tokyo",
  "tondabayasi":"tondabayashi","tongan":"dongan",
  "tongangu":"dongan","tongdaemungu":"dongdaemun",
  "tongdaesin":"dongdaesin","tongduchonsi":"dongducheon",
  "tonghaesi":"donghae","tongjakgu":"dongjak",
  "tongnaegu":"dongnae","tongnam":"dongnam",
  "tongnamgu":"dongnam","tongsiao":"tongxiao",
  "tongtan":"dongtan","tongyeongsi":"tongyeong",
  "tongyongsi":"tongyeong","tonosyo":"tonosho",
  "toohoku":"tohoku","tookyo":"tokyo",
  "tookyoo":"tokyo","tooyako":"toyako",
  "tosasimizu":"tosashimizu","totomi":"shizuoka",
  "totori":"tottori","totuka":"totsuka",
  "totukawa":"totsukawa","tou cheng":"toucheng",
  "tou fen":"toufen","tou wu":"touwu",
  "touhoku":"tohoku","toukyo":"tokyo",
  "touyako":"toyako","tra":"tarama",
  "truku":"taroko","tsa":"taipei",
  "tso chen":"zuozhen","tso ying":"zuoying",
  "tsukushi":"fukuoka","ttj":"tottori",
  "ttt":"taitung","tu cheng":"tucheng",
  "tu ku":"tuku","tubame":"tsubame",
  "tubata":"tsubata","tubetu":"tsubetsu",
  "tuduki":"tsuzuki","tuiki":"tsuiki",
  "tuksom":"ttukseom","tukuba":"tsukuba",
  "tukusi":"fukuoka","tumagoi":"tsumagoi",
  "tunagi":"tsunagi","tunchon":"dunchon",
  "tung sha":"dongsha","tung shan":"dongshan",
  "tung shih":"dongshi","tung yin":"dongyin",
  "tungchon":"deungchon","tunghsiao":"tongxiao",
  "tunglo":"tongluo","tungsha":"dongsha",
  "tungshan":"dongshan","turuga":"tsuruga",
  "turugasima":"tsurugashima","turui":"tsurui",
  "turuoka":"tsuruoka","turuta":"tsuruta",
  "tutiura":"tsuchiura","tuwano":"tsuwano",
  "tuyama":"tsuyama","twatutia":"dadaocheng",
  "tyosei":"chosei","tyosi":"choshi",
  "tyouhu":"chofu","tyousi":"choshi",
  "tyubu":"chubu","tyugoku":"chugoku",
  "tyuubu":"chubu","tyuugoku":"chugoku",
  "tzu kuan":"ziguan","ubj":"ube",
  "uchina":"okinawa","uchinaa":"okinawa",
  "ueo":"kumejima","uichanggu":"uichang",
  "uijeongbusi":"uijeongbu","uijongbusi":"uijeongbu",
  "uiryeonggun":"uiryeong","uiryonggun":"uiryeong",
  "uiseonggun":"uiseong","uisonggun":"uiseong",
  "uiwangsi":"uiwang","ukb":"kobe",
  "ukyoo":"ukyo","ukyou":"ukyo",
  "uljingun":"uljin","uljugun":"ulju",
  "ulleung do":"ulleung","ulleunggun":"ulleung",
  "ullungdo":"ulleung","ullunggun":"ulleung",
  "ulsansi":"ulsan","umsonggun":"eumseong",
  "ungam":"eungam","ungbong":"eungbong",
  "unpyonggu":"eunpyeong","uryuu":"uryu",
  "usiku":"ushiku","usn":"ulsan",
  "utiko":"uchiko","utinada":"uchinada",
  "uwazima":"uwajima","uzitawara":"ujitawara",
  "wai pu":"waipu","wakamatu":"wakamatsu",
  "wan hua":"wanhua","wan li":"wanli",
  "wan luan":"wanluan","wandogun":"wando",
  "wang an":"wangan","wanjugun":"wanju",
  "wanjung":"wanrong","wansangu":"wansan",
  "wantan":"wandan","wazima":"wajima",
  "wen shan":"wenshan","west aizu":"nishiaizu",
  "west awakura":"nishiawakura","west izu":"nishiizu",
  "west okoppe":"nishiokoppe","west tokyo":"nishitokyo",
  "west yodogawa":"nishiyodogawa","west yoshino":"nishiyoshino",
  "wkj":"wakkanai","wonchusi":"wonju",
  "wonjusi":"wonju","wonmigu":"wonmi",
  "wot":"wangan","wu chi":"wuqi",
  "wu chiu":"wuqiu","wu feng":"wufeng",
  "wu ku":"wugu","wu lai":"wulai",
  "wu qi":"wuqi","wu qiu":"wuqiu",
  "wu south":"wuri","wu tai":"wutai",
  "wuchiu":"wuqiu","wuci":"wuqi",
  "wuciou":"wuqiu","wufong":"wufeng",
  "wurih":"wuri","xi gang":"xigang",
  "xi men ding":"ximending","xi tun":"xitun",
  "xi yu":"xiyu","xi zhi":"xizhi",
  "xia ying":"xiaying","xiang shan":"xiangshan",
  "xiao gang":"xiaogang","xiaoliuqiu":"liuqiu",
  "xin bei":"new taipei","xin dian":"xindian",
  "xin hua":"xinhua","xin she":"xinshe",
  "xin wu":"xinwu","xin xing":"xinxing",
  "xin yi":"xinyi","xin ying":"xinying",
  "xin zhu":"hsinchu","xin zhuang":"xinzhuang",
  "xue jia":"xuejia","yagisiri":"yagishiri",
  "yahata east":"yahatahigashi","yahata west":"yahatanishi",
  "yahatahigasi":"yahatahigashi","yahatanisi":"yahatanishi",
  "yakusima":"yakushima","yamashiro":"kyoto",
  "yamasina":"yamashina","yamaturi":"yamatsuri",
  "yamwakkanay":"wakkanai","yan chao":"yanchao",
  "yan cheng":"yancheng","yan shui":"yanshui",
  "yang mei":"yangmei","yang ming shan":"yangmingshan",
  "yangcheongu":"yangcheon","yangchongu":"yangcheon",
  "yanggugun":"yanggu","yangjusi":"yangju",
  "yangpyeonggun":"yangpyeong","yangpyonggun":"yangpyeong",
  "yangsansi":"yangsan","yangso":"yangseo",
  "yangsong":"yangseong","yangyanggun":"yangyang",
  "yanshuei":"yanshui","yaotu":"yaotsu",
  "yasio":"yashio","yatimata":"yachimata",
  "yatiyo":"yachiyo","ye liu":"yehliu",
  "yecheongun":"yecheon","yechongun":"yecheon",
  "yeddo":"tokyo","yedo":"tokyo",
  "yeh liu":"yehliu","yeliou":"yehliu",
  "yeliu":"yehliu","yen chao":"yanchao",
  "yen cheng":"yancheng","yen shui":"yanshui",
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
  "yesangun":"yesan","ygj":"yonago",
  "ying ge":"yingge","ying ko":"yingge",
  "yny":"yangyang","yoiti":"yoichi",
  "yojusi":"yeoju","yokaichi":"yokkaichi",
  "yokjido":"yokji","yokosibahikari":"yokoshibahikari",
  "yoksam":"yeoksam","yokuhama":"yokohama",
  "yomchang":"yeomchang","yonchongun":"yeoncheon",
  "yong an":"yongan","yong he":"yonghe",
  "yong kang":"yongkang","yongamgun":"yeongam",
  "yongbuk":"yeongbuk","yongchonsi":"yeongcheon",
  "yongdogu":"yeongdo","yongdokgun":"yeongdeok",
  "yongdonggun":"yeongdong","yongdungpogu":"yeongdeungpo",
  "yonggwanggun":"yeonggwang","yongil":"yeongil",
  "yonginsi":"yongin","yongjong":"yeongjong",
  "yongjongdo":"yeongjong","yongjung":"yeongjung",
  "yongjusi":"yeongju","yongmui":"yangmei",
  "yongsangu":"yongsan","yongtong":"yeongtong",
  "yongtonggu":"yeongtong","yongwolgun":"yeongwol",
  "yonjegu":"yeonje","yonnam":"yeonnam",
  "yonpyong":"yeonpyeong","yonpyongdo":"yeonpyeong",
  "yonsan":"yeonsan","yonsugu":"yeonsu",
  "yooichi":"yoichi","yosii":"yoshii",
  "yosika":"yoshika","yosikawa":"yoshikawa",
  "yosimi":"yoshimi","yosino":"yoshino",
  "yosinogari":"yoshinogari","yosinogawa":"yoshinogawa",
  "yositomi":"yoshitomi","yosusi":"yeosu",
  "yotukaido":"yotsukaido","youichi":"yoichi",
  "youngdeungpo":"yeongdeungpo","yu ching":"yujing",
  "yu jing":"yujing","yu li":"yuli",
  "yu shan":"yushan","yuan li":"yuanli",
  "yuan lin":"yuanlin","yuan shan":"yuanshan",
  "yuanchang":"yuanzhang","yuanjhang":"yuanzhang",
  "yubetu":"yubetsu","yue tan":"sun moon lake",
  "yuhu":"yufu","yukuhasi":"yukuhashi",
  "yun lim":"yunlin","yun lin":"yunlin",
  "yung an":"yongan","yung ho":"yonghe",
  "yung kang":"yongkang","yunlim":"yunlin",
  "yuseonggu":"yuseong","yusonggu":"yuseong",
  "yuugawara":"yugawara","zaociao":"zaoqiao",
  "zenrahokudo":"jeollabuk","zenranando":"jeollanam",
  "zentuzi":"zentsuji","zhang hua":"changhua",
  "zhanghua":"changhua","zhong he":"zhonghe",
  "zhong li":"zhongli","zhong shan":"zhongshan",
  "zhong xi":"zhongxi","zhong zheng":"zhongzheng",
  "zhuosi":"zhuoxi","zi guan":"ziguan",
  "zihguan":"ziguan","zinsekikogen":"jinsekikogen",
  "zuo ying":"zuoying","zuo zhen":"zuozhen",
  "zuojhen":"zuozhen","zyoetu":"joetsu",
  "zyonan":"jonan","zyoto":"joto",
  "zyousyuu":"gunma",
};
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
    ft:"fort",mt:"mount",ste:"saint",port:"pt",point:"pt"};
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
    .replace(/[ʻʼ`]/g,""); /* 夏威夷 ʻokina：Hawaiʻi/Oʻahu 不拆字 */
  var rawToks=normName(raw).split(" ").filter(Boolean);
  /* City/Town/Village of 前綴先剝再判斷 st 位置，否則
     City of St. Louis 的 st 不在段首會被當 street */
  if(rawToks.length>2 && /^(city|town|village)$/.test(rawToks[0])
     && rawToks[1]==="of") rawToks=rawToks.slice(2);
  var norm=rawToks.map(function(w,i){
    if(w==="st") return (i===0 && rawToks.length>1)?"saint":"street";
    return expandToken(w);
  }).join(" ");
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
    opcina:1,obcina:1,megye:1,varmegye:1,raion:1,krai:1,wilaya:1,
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
    island:1,islands:1,ile:1,iles:1,isle:1,isles:1,atoll:1,
    archipelago:1};
  /* island 前是泛用形容詞／同名歧義時不剝，否則 Big Island->big、
     White Island->white、Washington Island->washington 會誤配；
     Auckland Islands 也不剝，避免跟 Auckland 市混成同一段 */
  var keepIsland={big:1,long:1,green:1,white:1,king:1,french:1,ocean:1,
    washington:1,christmas:1,north:1,south:1,east:1,west:1,dog:1,
    centre:1,center:1,pearl:1,coal:1,anchor:1,pigeon:1,indian:1,
    cooper:1,whale:1,mayor:1,secretary:1,resolution:1,stevens:1,
    pickersgill:1,channel:1,auckland:1,great:1,new:1,old:1,round:1,
    flat:1,high:1,low:1,middle:1,inner:1,outer:1,upper:1,lower:1,
    central:1,western:1,eastern:1,northern:1,southern:1,princess:1,
    queen:1,royal:1,grand:1,little:1};
  var toks=norm.split(" ").filter(Boolean);
  /* City of Industry/Town of X/Village of X：of 前綴整組剝掉 */
  if(toks.length>2 && /^(city|town|village)$/.test(toks[0]) && toks[1]==="of")
    toks=toks.slice(2);
  while(toks.length>1 && adminSuffix[toks[toks.length-1]]){
    var lastTok=toks[toks.length-1];
    if(/^(island|islands|ile|iles|isle|isles)$/.test(lastTok)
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
  return (" "+na+" ").indexOf(" "+nb+" ")>=0 || (" "+nb+" ").indexOf(" "+na+" ")>=0;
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
function geoMatchInfo(sp,geo,info){
  info=info||spawnPlaceInfo(sp);
  var matchedKind={};
  ((geo&&geo.names)||[]).forEach(function(gn){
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
      var score=0, eligible=true, borderRescue=false, borderRescueUsed=false, borderKm=null;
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
            || (!anyMatch && hasLatinPlace && (geo.names||[]).length
               && (inPlaceBbox===false
                   || (inPlaceBbox===null && !structural0)))
            || (hasLatinPlace && inPlaceBbox===false && !anyMatch);
        }
        if(borderRescue && !anyMatch) score-=1000;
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
           && (geo.names||[]).length){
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
function reverseGeocode(coord){
  /* zoom=18 才拿得到街道／小地名／區名，同城市多筆靠這些與座標核對配對；
     同時取得小地名／城市／郡／省／大區／州／國家做全層級地名與交叉驗證 */
  var url="https://nominatim.openstreetmap.org/reverse?lat="+coord.lat+"&lon="+coord.lon+
          "&format=json&zoom=18&accept-language=en";
  var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
  var timer=ctrl?setTimeout(function(){ctrl.abort();},4500):null;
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
    return {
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
    var best=null, bestScore=-1;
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
      if(score>bestScore){ bestScore=score; best=item; }
    });
    if(!best) return null;
    var bb=(best.boundingbox||[]).map(Number);
    var point={
      lat:parseFloat(best.lat), lon:parseFloat(best.lon),
      bbox:(bb.length===4 && bb.every(function(n){return isFinite(n);}))
        ? [bb[0],bb[1],bb[2],bb[3]] : null,
      displayName:best.display_name||"",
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
  var budgetMs=opts.budgetMs!=null?opts.budgetMs:20000;
  var perRequestMs=opts.perRequestMs!=null?opts.perRequestMs:3000;
  var concurrency=opts.concurrency||4;
  var deadline=Date.now()+budgetMs;
  function remain(){ return deadline-Date.now(); }
  /* 1) 反查座標（去重＋記憶體快取；呼叫端已查好的 geo 不重查） */
  var uniq=[], seen={};
  coords.forEach(function(co){
    var key=formatCoord(co);
    if(!seen[key]){ seen[key]=co; uniq.push(co); }
  });
  /* 呼叫端可注入反查／正查 fetcher（LINE webhook 用 Redis 快取版），
     fetcher(co|query, countryCode, timeoutMs) 回傳 geo/point 或 null */
  var reverseFetcher=opts.reverseGeocode||function(co){ return reverseGeocode(co); };
  var forwardFetcher=opts.forwardGeocode||function(q,cc){ return forwardGeocode(q,cc); };
  var reverseTasks=uniq.filter(function(co){ return !co.geo; })
    .map(function(co){
      return function(){
        var key=formatCoord(co);
        if(reverseGeoCache[key]){ co.geo=reverseGeoCache[key]; return null; }
        var timeoutMs=Math.min(perRequestMs,remain());
        return geoWithTimeout(reverseFetcher(co,timeoutMs),
          timeoutMs).then(function(geo){
            co.geo=geo||null;
            if(geo) geoCacheSet(reverseGeoCache,key,geo);
          });
      };
    });
  return runGeoTasks(reverseTasks,concurrency).then(function(){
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
        if(!co || !co.geo || !(co.geo.names||[]).length) return false;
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
    return runGeoTasks(forwardTasks,concurrency);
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
function formatSpawn(sp,sig){
  var lines=[];
  if(sp.sp){
    var dex="#"+String(sp.sp.dex).padStart(4,"0");
    var head=(SHINY[sp.sp.dex]?"✨ ":"")+dex+" "+sp.form.zhName+" "+devanagari(sp.sp.en);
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
    if(sp.iv) ivLine+=" (A"+sp.iv[0]+"/D"+sp.iv[1]+"/S"+sp.iv[2]+")";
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
  if(sp.minutes!==null && sp.minutes!==undefined)
    lines.push("⏰ "+sp.minutes+" मिनट में गायब होगा");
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
function parseAll(raw,now){
  var blocks=splitSpawns(raw);
  /* 座標專用區塊（座標集中在最前／標題前）不是怪：不進 spawns，
     其座標 block=-1 靠地理段配對；其餘區塊編號對照到怪的順序，
     座標在前／中／後／交錯都不推走編號、不靠位置硬配。 */
  var blockToSpawn=[], spawns=[];
  blocks.forEach(function(b){
    if(isCoordOnlyBlock(b)){ blockToSpawn.push(-1); return; }
    blockToSpawn.push(spawns.length);
    spawns.push(parseBlock(b,spawns.length,now||Date.now()));
  });
  var coords=extractCoords(raw,blocks,blockToSpawn);
  return {spawns:spawns,coords:coords};
}

module.exports = {
  parseAll: parseAll,
  formatSpawn: formatSpawn,
  assignCoords: assignCoords,
  assignCoordsVerified: assignCoordsVerified,
  pokedexBorderRescueKm: pokedexBorderRescueKm,
  prepareCoordVerification: prepareCoordVerification,
  reconcileSpawnGeo: reconcileSpawnGeo,
  reverseGeocode: reverseGeocode,
  forwardGeocode: forwardGeocode,
  countryCentroid: COUNTRY_CENTROID,
  distKm: distKm,
  placeSegNorm: placeSegNorm,
  placeSegAlias: PLACE_SEG_ALIAS,
  roundCoord5: roundCoord5,
  formatCoord: formatCoord
};
