-- Replace the Ge'ez, Amharic and English of the liturgy entries added on
-- 2026-12-19 with text read straight from the two source PDFs (Kidase Egzi
-- and Kidase Dioscoros), on the owner's request of 2026-12-20: the base text
-- must match the PDF exactly. Rubric lines ("the deacon says...", "is read")
-- and inline speaker labels are left out of the text, as the owner asked.
-- Each row is only changed if it has not been edited since the previous
-- liturgy deploy, so a second run, or an owner's later edit, is left alone.

DO $do$
BEGIN
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = '',
         text_english_transliteration = '',
         text_english_translation = $pdf$Master, Lord God Almighty, the Father of our Lord and our God and our Savior Jesus Christ, we render Thee thanks upon everything, for everything and in everything, for Thou hast covered us and succored us, hast kept us and brought us nigh, and received us unto Thyself, and undertaken our defense, and strengthened us and brought us unto this hour.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 236 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = '',
         text_english_transliteration = '',
         text_english_translation = $pdf$And again let us beseech the Almighty Lord, the Father of the Lord our Savior Jesus Christ, on behalf of those who bring an oblation within the one holy universal church, a sacrifice, first-fruits, tithes, a thank offering, a memorial, whether much or little, in secret or openly, and of those who wish to give and have not wherewith to give, that He accept their ready mind, that He vouchsafe to them the heavenly kingdom; power over all works of blessing belongs to the Lord our God.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 237 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = '',
         text_english_transliteration = '',
         text_english_translation = $pdf$Lord our God who art Almighty, we pray Thee and beseech Thee for them that bring an oblation within the one holy universal church, a sacrifice, first-fruits, tithes, a thank offering, a memorial, whether much or little, in secret or openly, and for those who wish to give and have not wherewith to give.

Thy acceptance of their ready mind grant Thou unto every one: let the recompense of blessing be a portion to all of them: through Thy only begotten Son, through whom to Thee with Him and with the Holy Spirit be glory and dominion, both now and ever and world without end. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 238 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$መምህሬ ኢየሱስ ክርስቶስ ሆይ ከቀዳማዊ አብ ጋራ አንድ የምትሆን፣ ንጹሕ የሚሆን የአብ ቃል፣ የማሕየዊ መንፈስ ቅዱስም ቃል፣ ከሰማያት የወረድህ የሕይወት ኅብስት አንተ ነህ ስለ ዓለሙ መዳን ነውር የሌለበት መስዋዕት እንድትሆን መናገርን አስቀደምህ አሁንም ከበጎነትህ ቸርነት እንለምናለን እንማልዳለንም ሰው ወዳጅ ሆይ ያንተ በሚሆን በዚህ በመንፈሳዊ ታቦት ላይ ባኖርነው በዚህ ኅብስት ላይና በዚህ ጽዋ ላይ ፊትህን ግለፅ ይህንን ኅብስት ባርከው፣ ይህንንም ጽዋ አክብረው ሁለቱንም አንጻቸው ይህ ንጹሕ ሥጋህን ይሆን ዘንድ ለውጠው፣ በዚህ ጽዋ ውስጥ የተቀዳውም ወይን የከበረ ደምህን ይሁን ለሁላችንም ያረገ ለነፍሳችንና ለሥጋችን ለልቡናችንም ፈውስ ይሆን ዘንድ አምላካችን ክርስቶስ የሁላችን ንጉሥ አንተ ነህ፤ ከፍ ያለ ምስጋናንና ክብርን ስግደትንም ለአንተ እንልካለን ቸር ከሚሆን ከሰማያዊ አባትህ ጋራ ከአንተ ጋራ ከሚተካከል ከማሕየዊ መንፈስ ቅዱስም ጋራ ዛሬም ዘወትርም ለዘላለሙ፤አሜን$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$O my Master, Jesus Christ, co-eternal pure Word of the Father, and Word of the Holy Spirit, the life giver, Thou art the bread of life which didst come down from heaven, and didst foretell that Thou wouldest be the Lamb without Spot for the life of the world: We now pray and beseech of Thine excellent goodness, O lover of man, make Thy face to shine upon this bread, and upon this cup, which we have set upon this spiritual ark of Thine: Bless this bread, and hallow this cup, and cleanse them both.

And change this bread to become Thy pure body, and what is mingled in this cup to become Thy precious blood, let them be offered for us all for healing and for the salvation of our soul and our body and our spirit.

Thou art the King of us all, Christ our God, and to Thee we send up high praise and glory and worship, with Thy good heavenly Father and the Holy Spirit, the life giver, who is co-equal with Thee, both now and ever and world without end. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 240 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = '',
         text_english_transliteration = '',
         text_english_translation = $pdf$Master, Lord Jesus Christ, the Only-begotten Son, the Word of God the Father, who hast broken off from us all the bonds of our sins through Thy life-giving and saving sufferings, who didst breathe upon the face of Thy holy disciples and pure ministers saying to them: Receive the Holy Spirit: whatsoever man's sins ye remit they are remitted unto them, and whatsoever sins ye retain they are retained: Thou therefore, O Lord, hast now granted the priesthood to Thy pure ministers that do the priests; office at all times in Thy holy church that they may remit sin on earth, may bind and loosen all the bonds of iniquity. Now again we pray and entreat of Thy goodness, O lover of man, on behalf of these Thy servants and handmaids, my fathers and my brothers and my sisters, and also on my own behalf, on me Thy feeble servant, and on behalf of them that bow their heads before Thy holy altar: prepare for us the way of Thy mercy, break and sever all the bonds of our sins, whether we have trespassed against Thee, O Lord, wittingly or unwittingly or in deceit or in evilness of heart, whether in deed or in work or through smallness of understanding, for Thou knowest the feebleness of man. O good lover of man and Lord of all creation, grant us, O Lord, forgiveness of our sins, bless us and purify us and set us free and absolve all Thy people and fill us with the fear of Thy name, and establish us in the doing of Thy holy will. O Good, for Thou art our Lord and our God and our Savior Jesus Christ, to Thee we send glory and honor with Thy good heavenly Father, and Holy Spirit, the life-giver, who is co-equal with Thee, both now and ever and world without end. Amen.

May Thy servants who serve on this day, the priest and the deacon and the clergy and all the people, and I myself thy poor servant, be absolved and set free and cleansed out of the mouth of the holy Trinity, the Father and the Son and the Holy Spirit, and out of the mouth of the one holy apostolic church, and out of the mouths of the fifteen prophets, and out of the mouths of the twelve apostles, and out of the mouths of the seventy-two disciples the ministers, and out of the mouth of the speaker of divinity, the evangelist Mark the apostle and martyr: and out of the mouths of the honored Patriarchs St. Serverus and St. Dioscorus and St. Athanasius and St. John Chrysostom and St. Cyril and St. Gregory and St. Basil: and out of the mouths of the 318 orthodox that assembled in Nicaea to condemn Arius, and out of the mouths of the 150 that assembled in Constantinople to condemn Macedonius, and out of the mouth of the 200 that assembled in Ephesus to condemn Nestor, and out of the mouth of the honored Patriarch and the blessed Archbishop , and out of the mouth of me also the sinful and miserable and poor, O may they be absolved and set free, and out of the mouth of our Lady Holy Mary, of twofold virginity, mother of God, the new loom; for Thy holy name is blessed and full of glory, O holy Trinity, Father and Son and Holy Spirit, both now and ever and world without end. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 244 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$አንድ ስለምታደርግ ሥጋውና ደሙ እግዚአብሔር በይቅርታው አንድ ያደርገን ዘንድ ሰላምን እንማልዳለን እግዚአብሔር የሱን ሃይማኖት በንጹሕ እንድንጠብቅ ይሰጠን ዘንድ ስለ ሃይማኖታችን እንማልዳለን እስከ ፍጻሜያችን ድረስ እግዚአብሔር በመንፈስ ቅዱስ አንድነት ይጠብቀን ዘንድ ስለ አንድነታችን እንማልዳለን በመከራችን ሁሉ እግዚአብሔር የትዕግሥትን ፍጻሜ ይሰጠን ዘንድ ስለ ነፍሳችን ትዕግሥት እንማልዳለን ቅዱሳን ስለሚሆኑ ነቢያት ከሳቸው ጋራ እግዚአብሔር ይቈጥረን ዘንድ እንማልዳለን እነሱ ደስ እንዳሰኙት ደስ ልናሰኘው እግዚአብሔር (ማገልገሉን) ይሰጠን ዘንድ ዕድል ፈንታቸውንም ያድለን ዘንድ አገልጋዮች ስለሚሆኑ ሐዋርያት እንማልዳለን እግዚአብሔር ለኛ የሰማዕትነትን ሥራ ይሰጠን ዘንድ ቅዱሳን ስለሚሆኑ ሰማዕታት እንማልዳለን የቤተ ክርስቲያን አገልጋዮች እነሱ ናቸውና እግዚአብሔር እነሱን ለረጅም ወራት ይሰጠን ዘንድ ያለ ነውር በንጽሕና ሆነው በዕውቀት የሃይማኖትን ቃል ያቀኑ ዘንድ ስለ ርእሰ ሊቃነ ጳጳሳቱ ብፁዕ ስለሚሆን ስለ ሊቀ ጳጳሳችንም እንማልዳለን የክህነትን ሥልጣን ከእነሱ እግዚአብሔር እንዳያርቅ መትጋትን እሱን መፍራትንም እስከ ፍፃሜ ይሰጥልን ዘንድ ድካማቸውንም ይቀበል ዘንድ ስለ ቀሳውስት እንማልዳለን ፈጽመው ሊፋጠኑ መፋጠንን እግዚአብሔር ይሰጣቸው ዘንድ በቅድስናም ይቀርቡ ዘንድ ድካማቸውንና ፍቅራቸውንም ያስብ ዘንድ ስለ ዲያቆናት እንማልዳለን የሃይማኖታቸውን ትጋት ሊፈጽሙ እግዚአብሔር ይሰጣቸው ዘንድ ስለ ንፍቀ ዲያቆናት ስለ አንባቢዎችም ስለ መዘምራንም እንማልዳለን ልመናቸውን ይሰማቸው ዘንድ ይልቁንም የመንፈስ ቅዱስን ሀብት በልቡናቸው ያሳድርባቸው ዘንድ ድካማቸውንም ይቀበል ዘንድ ስለ ባልቴቶች ረዳትም ስለሌላቸው እንማልዳለን እግዚአብሔር የድንግልናቸውን ዋጋ (አክሊል) ይሰጣቸው ዘንድ ለእግዚአብሔርም ወንዶችም ሴቶች ልጆች ይሆኑት ዘንድ ድካማቸውንም ይቀበል ዘንድ ስለ ደናግል እንማልዳለን በመታገሣቸው ዋጋቸውን ይቀበሉ ዘንድ እግዚአብሔር እንዲሰጣቸው ስለ ሚታገሡ ሰዎች እንማልዳለን በንጽሕና ሆነው ይጠብቁ ዘንድ እግዚአብሔር ሃይማኖትን እንዲሰጣቸው ስለ ሕዝባውያንና ስለ መሃይምናን እንማልዳለን በጎውን ዕድል ኃጢአትን ለማስተሥረይ ሁለተኛ መወለድ የሚገኝበትን ሕፅበት እግዚአብሔር ይሰጣቸው ዘንድ በቅድስት ሥላሴም ማኅተም ያከብራቸው ያትማቸው ዘንድ ስለ ንኡሰ ክርስቲያን እንማልዳለን በዘመኑ ፍፁም ሰላምን እግዚአብሔር ይሰጣት ዘንድ እግዚአብሔርን ስለምትወድ ስለ አገራችን ኢትዮጵያ እንማልዳለን ዕውቀትን እሱን መፍራትንም እግዚአብሔር ይሰጣቸው ዘንድ ስለ መኳንንትና ሥልጣን ስላላቸው እንማልዳለን ስለዓለሙ ሁሉ እግዚአብሔር ማሰብን ያስቀድም ዘንድ ለእያንዳንዱም የሚያስፈልገውን ያማረውን የሚሻውንም ያስብ ዘንድ ስለ ዓለም ሁሉ እንማልዳለን እግዚአብሔር ይቅርታ ባለው ቀኝ መርቶ በፍቅርና በደኅንነት ወደ ማደሪያቸው ይመልሳቸው ዘንድ በባሕርና በደረቅ ስለሚሄዱ ሰዎች እንማልዳለን እግዚአብሔር የዕለት የዕለት ምግባቸውን ይሰጣቸው ዘንድ ስለ ተራቡና ስለ ተጠሙ ሰዎች እንማልዳለን እግዚአብሔር ፈጽሞ ያረጋጋቸው ዘንድ ስለ አዘኑና ስለ ተከዙ ሰዎች እንማልዳለን እግዚአብሔር ከእሥራታቸው ይፈታቸው ዘንድ ስለ ታሠሩ ሰዎች እንማልዳለን እግዚአብሔር በሰላም ወደ አገራቸው ይመልሳቸው ዘንድ ስለ ተማረኩ ሰዎች እንማልዳለን እግዚአብሔር ትዕግሥትን በጎ ትምህርትንም ይሰጣቸው ዘንድ የድካማቸውንም ፍፁም ዋጋ ይሰጣቸው ዘንድ ስለ ተሰደዱ ሰዎች እንማልዳለን እግዚአብሔር ፈጥኖ ያድናቸው ዘንድ ይቅርታውንና ቸርነቱንም ይልክላቸው ዘንድ ስለ ታመሙትና ስለ ድውያኑ እንማልዳለን ከቅድስት ቤተ ክርስቲያን ወገን ስለ ሞቱ ሰዎች እግዚአብሔር የዕረፍት ቦታ ይሰጣቸው ዘንድ እንማልዳለን እግዚአብሔር እንዳይቀየማቸው ከመዓትም ተመልሶ ፍጹም ዕረፍትን ይሰጣቸው ዘንድ ስለ በደሉ አባቶቻችንና ወንድሞቻችን እንማልዳለን በሚሻበት ቦታ እግዚአብሔር ዝናቡን ያዘንብ ዘንድ ስለ ዝናብ እንማልዳለን የወንዙን ውኃ ሙላልን ብለን እግዚአብሔር እነሱን እሰከ ልካቸውና እሰከ ወሰናቸው ይሞላ ዘንድ ስለ ወንዝ ውኃ እንማልዳለን ለዘርና ለመከር ሊሆን እግዚአብሔር ለምድር ፍሬዋን ይሰጣት ዘንድ ስለ ምድር ፍሬ እንማልዳለን በጸሎት የምንለምንና የምንማልድ ሁላችንንም በሰላም በመንፈስ ይጠብቀን፣ ፍቅርንም ይስጠን ዐይነልቡናችንንም ያብራልን፣ ፈቃዱም ሆኖ ጸሎታችንን ይቀበል ዘንድ ቀርበን እግዚአብሔርን እንለምነው አውቀን በሀብቱ እናድግ ዘንድ በእርሱም ስም እንመካ ዘንድ በነቢያት በሐዋርያትም መሠረት ላይ እንታነፅ ዘንድ እንግዲህ በመንፈስ ቅዱስ እንነሣ ቀርበን አምላካችን እግዚአብሔርን እንለምነው ወዶ ጸሎታችንን ይቀበል ዘንድ$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$For the peace holy things we beseech, that God may grant us peace through His Mercy For our Faith we beseech, that God may grant us to keep the faith in purity. For our congregation we beseech, that God may keep us unto the end in the communion of the Holy Spirit.

For patience of soul we beseech, that God may vouchsafe us perfect patience in all our tribulation For the holy prophets we beseech, that God may number us with them.

For the ministering Apostles we beseech, that God may grant us to be well pleasing even as they were well pleasing, apportion unto us a lot with them. For the Holy martyrs we beseech, that God may grant us to perfect the same conversation.

For our Patriarch and the blessed Archbishop we beseech, that grant them length of days to be over us, that with understanding they may rightly speak the word of faith in purity without spot for that they are the defenders of the church.

For the priests we beseech, that God may never take from them the spirit of priesthood, and may give them the grace of zeal and fear of Him unto the end and accept their labor.

For the deacons we beseech, that God may grant them to run a perfect course, and draw them high unto Him in holiness, and remember their labor and their love.

For the assistant deacons and the anagnosts and the singers we beseech, that God grant them to perfect the diligence of their faith.

For the widows and the bereaved we beseech, that God may hear their prayers and vouchsafe them abundantly in their hearts the grace of the Holy Spirit and accept their labor.

For the virgins we beseech, that God may grant them the crown of virginity, and that they may be unto God sons and daughters and that He may accept their labor.

For those who suffer patiently we beseech, that God grant them to receive their rewards through patience.

For the laity and faithful we beseech, that God may grant them complete faith which they may keep in purity.

For the catechumens we beseech, that God may grant them a good portion and the washing of regeneration for the remission of sin, and seal them with the seal of the Holy Trinity.

For our country Ethiopia we beseech, that God may give her peace forever. For the rulers and those in authority we beseech, that God may grant them of His wisdom and His fear.

For the whole world we beseech, that God should hasten His purpose and put into the mind of all and each to desire that which is good and expedient.

For them that travel by sea and by land we beseech, that God should guide them with a merciful right hand and let them enter their home in safety and peace.

For the hungry and the thirsty we beseech, that God should grant them their daily food. For the sad and the sorrowful we beseech, that God may give them perfect consolation For the prisoners we beseech, that God may loose them from their bonds. For the captives we beseech, that God may restore them to their county in peace.

For those who were sent away we beseech, that God should grant them patience and good instruction, and give them complete reward for their labor.

For the sick and the diseased we beseech, that God should heal them speedily and send upon them mercy and compassion.

For those who have fallen asleep in his holy church we beseech, that God may vouchsafe them a place to rest.

For those who have sinned, our fathers and our brothers we beseech, that God cherish not anger against them, but grant them rest and relief from His wrath.

For the rains we beseech, that God may send rain on the place that needs it. For the water of the rivers we beseech, that God should fill them unto their due measure and bounds.

For the fruits of the earth we beseech, that God may grant to the earth her fruit for sowing and for harvest.

And all of us who ask and beseech in prayer, may He cover us with the spirit of peace, and give us grace, and enlighten the eyes of our hearts. Let us draw high and ask God to accept our prayers according to His will.

Let us therefore rise in the Holy Spirit, growing in His grace, with understanding, glorying in His name and built upon the foundation of the prophets and the apostles. Let us draw high and ask Lord God to accept our prayers according to His will.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 254 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$ወንድሞቼ ይህን ዓለም አትውደዱት በዓለሙ ውስጥ ያለውንም። ዓለሙም አላፊ ነው ፈቃዱም አላፊ ነው ሁሉም አላፊ ነውና$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$O my bretheren, love not the world neither the things that are in the world. The world passeth away and the lust thereof, for all is passing$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 280 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$የእግዚአብሔር ቃል ፈጽሞ መላ። ከፍ ከፍ አለ። በቅድስት ቤተ ክርስቲያንም በዝቶ ተጨመረ ምስጋና ገንዘቡ በሚሆን በጌታችን በኢየሱስ ክርስቶስ ያመኑት ሕዝብም በዙ ለዘለዓለሙ አሜን$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$Full the great and exalted is the word of God, and it hath increased in the holy church, and many are they that believe in out Lord Jesus Christ to whom be glory, world without end. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 281 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$ዓለም ሳይፈጠር ከርሱ ጋር በነበረ የአብ አንድ ልጁ በሚሆን በአንድ ጌታ በኢየሱስ ክርስቶስም እናምናለን። ከብርሃን የተገኘ ብርሃን፥ ከእውነተኛ አምላክ የተገኘ አምላክ፥ የተወለደ እንጂ ያልተፈጠረ በባህርዩ ከአብ ጋር የሚስተካከል፤ ሁሉ በእርሱ የሆነ፤ በሰማይም በምድርም ባለው ያለ እርሱ ምንም የሆነ የለም። ስለ እኛ ስለሰዎች እኛን ለማዳን ከሰማይ ወረደ በመንፈስ ቅዱስ ግብር ከቅድስት ድንግል ማርያም ፍጹም ሰው ሆነ፤ ሰው ሆኖ በጴንጤናዊ ጲላጦስ ዘመን ስለ እኛ ተሰቀለ። መከራን ተቀበለ፥ ሞተ፥ ተቀበረም። በሦስተኛውም ቀን ከሙታን ተለይቶ ተነሣ፥ በቅዱሳት መጻሕፍት እንደተጻፈ በክብር በምስጋና ወደ ሰማይ አረገ፥ በአባቱ ቀኝ ተቀመጠ።

ዳግመኛ በምስጋና ይመለሳል። በሕያዋንና በሙታን ለመፍረድ፤ ለመንግሥቱም ፍጻሜ የለውም፤ በመንፈስ ቅዱስም እናምናለን። እርሱም ጌታ ሕይወትን የሚሰጥ ከአብ የሰረፀ ከአብና ከወልድ ጋራ በአንድነት እንሰግድለታለን፥እናመሰግነዋለን፤ እርሱም በነቢያት አድሮ የተናገረ ነው ከሁሉ በላይ ክብርት በምትሆን ሐዋርያት በሰሩዋት በአንዲት ቤተ ክርስቲያን እናምናለን፤ ኃጢአት በሚሰረይባት በአንዲት ጥምቀት እናምናለን። የሙታንንም መነሳት ተስፋ እናደርጋለን የሚመጣውንም ሕይወት ለዘለዓለሙ፤ አሜን፤$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$And we believe in one Lord Jesus Christ, the only-begotten Son of the Father who was with Him before the creation of the world: Light from light, true God from true God, begotten not made, of one essence with the Father: By whom all things were made, and without Him was not anything in heaven or earth made: Who for us men and for our salivation came down from heaven, was made man and was incarnate from the Holy Spirit and from the holy Virgin Mary.

Became man, was crucified for our sakes in the days of Pontius Pilate, suffred, died, was buried and rose from the dead on the third day as was written in the holy scriptures: Ascended in glory into heaven, sat at the right hand of His Father, and will come again in glory to judge the living and the dead; there is no end of His reign. And we believe in the Holy Spirit, the life-giving God, who proceedeth from the Father; we worship and glorify Him with the Father and the Son; who spoke by the prophets; And we believe in one holy, universal, apostolic church; And we believe in one baptism for the remission of sins, and wait for the resurrection from the dead and the life to come, world with out end. Amen!$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 282 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$እጄን ከአፍአዊ እድፍ ንጹሕ እንዳደረግሁ እንደዚሁም ከሁላችሁ ደም ንጹሕ ነኝ፤ ደፍራችሁ ወደ ክርስቶስ ሥጋና ደም ብትቀርቡ ከርሱ ለመቀበላችሁ መተላለፍ የለብኝም። ኃጢአታችሁ በራሳችሁ ይመለሳል እንጂ በንጽሕና ሆናችሁ ባትቀርቡ እኔ ከበደላችሁ ንጹሕ ነኝ።$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$As I have cleansed my hands from outward pollution, so also I am pure from the blood of you all. If you presumptuously draw nigh to the body and blood of Christ I will not be responsible for your reception thereof. I am pure of your wickedness, but your sin will return upon your head if you do not draw nigh in purity.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 287 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$ይህን የካህኑን ቃል ያቃለለ ወይም የሳቀና የተነጋገረ ወይም በቤተክርስቲያን ውስጥ በክፋት የቆመ ቢኖር ጌታችንን ኢየሱስ ክርስቶስን እንዳሳዘነው በርሱም እንደተነሳሳ ይወቅ ይረዳ፣ ስለ በረከት ፈንታ መርገምን፣ ስለ ኃጢአት ሥርየት ፈንታም ገሃነመ እሳትን ከእግዚአብሔር ዘንድ ይቀበላል$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$If there be any who disdains this word of the priest or laughs or speaks or stands in the church in an evil manner, let him know and understand that he is provoking to wrath our Lord Jesus Christ, and bringing upon himself a curse instead of a blessing, and will get from God the fire of hell instead of the remission of sin.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 288 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$በረከተ ጸጋሁ ወሀብተ ረድኤቱ የሀሉ ምስለ ጳጳስነ .. ለዓለም ዓለም አሜን$pdf$,
         text_amharic = $pdf$የጸጋው በረከት የረድኤቱም ሀብት በጳጳሳችን .... ላይ ይኑር$pdf$,
         text_english_transliteration = $pdf$Berekete tsegahu wehabte red'etu yehalu misle p'ap'asne.. le'alem alem amen$pdf$,
         text_english_translation = $pdf$The blessing of His grace and the gift of His help be with our Archbishop Abune . . . Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 289 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$በሰማይ የሀሉ ልብክሙ$pdf$,
         text_amharic = $pdf$ልቡናችሁ በሰማይ ይኑር$pdf$,
         text_english_transliteration = $pdf$Besemay yehalu libkimu$pdf$,
         text_english_translation = $pdf$Lift up your hearts unto heaven.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 290 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$በሰማይ የሀሉ ልብነ በእንተ ስምከ አጽንዐነ ወረስየነ ድልዋነ ኢየሱስ ክርስቶስ እግዚእነ ወአምላክነ$pdf$,
         text_amharic = $pdf$አዎን ልቦናችን በሰማይ ይኑር፤ ስለ ስምህ አጽናን ጌታችንና አምላካችን ኢየሱስ ክርስቶስ ሆይ የተዘጋጀንም አድርገን$pdf$,
         text_english_transliteration = $pdf$Besemay yehalu libne be'inte simke atsni'ane weresyene dilwane iyesus kirsitos igzi'ine we'amlakne$pdf$,
         text_english_translation = $pdf$Yes, our hearts are in heaven. For Thy name’s sake strengthen us, and make us worthy, Jesus Christ, our Lord and our God.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 291 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ወለእመቦ ዘተሐየሰ ምስለ ቢጹ ይኅድግ ሎቱ$pdf$,
         text_amharic = $pdf$ከወንድሙ ጋር የተጣላ ቢኖር ይተውለት$pdf$,
         text_english_transliteration = $pdf$Wele'imebo zetehayese misle bitsu yihdig lotu$pdf$,
         text_english_translation = $pdf$If there is any one who is quarelling with his neighbour, let him forgive him.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 292 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ዘሐለየ በልቡ ኑፋቄ ይትጋነይ$pdf$,
         text_amharic = $pdf$በልቡ መጠራጠርን ያሰበ ቢኖር ይመን$pdf$,
         text_english_transliteration = $pdf$Imebo zehaleye belbu nufaqe yitganey$pdf$,
         text_english_translation = $pdf$If there is any blemish in the heart of anyone let him not approach.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 293 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ነውረ ሒሊና ዘቦ ኢይቅረብ$pdf$,
         text_amharic = $pdf$የአሳብ ነውር ያለበት ቢኖር አይቅረብ$pdf$,
         text_english_transliteration = $pdf$Imebo newre hilina zebo iyqireb$pdf$,
         text_english_translation = $pdf$If there is any blemish in the heart of anyone let him not approach.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 294 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ዘወድቀ በኃጢአት ኢይርሳዕ እስመ ዘኢይትረሳዕ$pdf$,
         text_amharic = $pdf$በኃጢአት የወደቀ ቢኖር አይርሳ የማይረሳ ነውና$pdf$,
         text_english_transliteration = $pdf$Imebo zewedqe behat'i'at iyrisa'i isme ze'iytiresa'i$pdf$,
         text_english_translation = $pdf$If there is anyone who has fallen into sin, let him not forget it because it must not be forgotten.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 295 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ድውየ ሕሊና ዘቦ ኢይቅረብ$pdf$,
         text_amharic = $pdf$አሳቡ ድውይ የሆነ ቢኖር አይቅረብ$pdf$,
         text_english_transliteration = $pdf$Imebo diwye hilina zebo iyqireb$pdf$,
         text_english_translation = $pdf$If there is any one who has a diseased conscience let him not approach.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 296 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ስዑብ ወዘኢኮነ ንጹሐ ይትገኀሥ$pdf$,
         text_amharic = $pdf$ኃጢአትን የሚሠራ ንጹሕም ያልሆነ ቢኖር ይወገድ$pdf$,
         text_english_transliteration = $pdf$Imebo si'ub weze'ikone nitsuha yitgehas$pdf$,
         text_english_translation = $pdf$If there is any who is an adulterer and is impure, let him be sent out.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 297 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ነኪር እምትእዛዙ ለኢየሱስ ይትከላዕ$pdf$,
         text_amharic = $pdf$ከኢየሱስ ትእዛዝ ልዩ የሆነ ቢኖር ይከልከል$pdf$,
         text_english_transliteration = $pdf$Imebo nekir imti'izazu le'iyesus yitkela'i$pdf$,
         text_english_translation = $pdf$If there is any who is alienated from the commandments of Jesus, he shall be forbidden (to come).$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 298 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እመቦ ዘያስተሐቅር ነቢያተ ያግኅሥ ርእሶ እመዓተ ዋሕድ ወያድኅን ነፍሶ$pdf$,
         text_amharic = $pdf$ነቢያትን የሚያልል ቢኖር ከዋሕድ (ከወልድ) መዓት ራሱን ያርቅ ነፍሱንም ያድን$pdf$,
         text_english_transliteration = $pdf$Imebo zeyastehaqr nebiyate yaghis ri'iso ime'ate wahd weyadhin nefso$pdf$,
         text_english_translation = $pdf$If there is anyone who disdains the prophe, let him deliver himself from the wrath of the Only-begotten and save his soul.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 299 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$መስቀለ ኢይግፉዕ ወይጕየይ እመዓተ እግዚአብሔር እስመ ዘይሬእየነ ብነ አብ ብርሃን ምስለ ወልዱ ወመላእክቲሁ ቅዱሳን እለ ይሔውጹ ቤተ ክርስቲያን$pdf$,
         text_amharic = $pdf$መስቀልን አይበድል፤ ከእግዚአብሔርም መዓት ይራቅ፤ የሚያየን ብርሃን አብ ከልጁ ጋራ ቤተ ክርስቲያንን ከሚጐበኙ ከቅዱሳን መላእክትም ጋራ አለና$pdf$,
         text_english_transliteration = $pdf$Mesqele iygifu'i weygwiyey ime'ate igzi'abher isme zeyre'iyene bine ab birhan misle weldu wemela'iktihu qidusan ile yihewtsu bete kirsitiyan$pdf$,
         text_english_translation = $pdf$Let him not oppose the cross, but flee from the wrath of the Lord, because there are those who look upon us, namely the Father of light with his Son and His Holy Angels who visit the church.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 300 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ነጽሩ ነፍሰክሙ ወአንጹሑ ነፍስተክሙ፤ ወለቢጽክሙሂ ኢትዝክሩ አበሳሁ፤ ርእዩ ከመ መኑሂ ኢየሀሉ በመዓት ምስለ ካልኡ$pdf$,
         text_amharic = $pdf$ነፍሳችሁን ተመልከቱ ሰውነታችሁንም ንጹሕ አድርጉ፤ የባልንጀራችሁንም በደል አታስቡ፤ ማንም ከወንድሙ ጋር በቍጣ እንዳይኖር አስተውሉ$pdf$,
         text_english_transliteration = $pdf$Netsru nefsekmu we'antsuhu nefsitekmu; welebitskimuhi itzikru abesahu; ri'iyu keme menuhi iyehalu beme'at misle kal'u$pdf$,
         text_english_translation = $pdf$Examine yourselves, and cleanse yourselves and do not mention your neighbours’ sins. Be careful that no one should maintain any hatred against his neighbour.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 301 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እግዚአብሔር ይሬኢ፤ አልዕሉ አልባቢክሙ፤ ንቅረብ ለመድኃኒተ ሕይወት ወቅድሳተ በጥበበ እግዚአብሔር ንንሣእ ዘተውህበ ለነ ጸጋ$pdf$,
         text_amharic = $pdf$እግዚአብሔር ያያል፤ ልቦናችሁን ከፍ ከፍ አድርጉ። ወደ ሕይወት መድኃኒት እንቅረብ፤ ጸጋ ሁኖ የተሰጠነንም ሥጋውንና ደሙን በእግዚአብሔር ጥበብ እንቀበል$pdf$,
         text_english_transliteration = $pdf$Igzi'abher yire'i; al'ilu albabikmu; niqreb lemedhanite hiywet weqdisate bet'bebe igzi'abher ninsa'i zetewhibe lene tsega$pdf$,
         text_english_translation = $pdf$God is looking. Lift up your hearts. Let us come near the medicine of life. Let us receive the holiness which is granted unto us by grace through the wisdom of the Lord.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 302 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ቅዱስ በቅዱሳን .. (፫ተ ጊዜ)$pdf$,
         text_amharic = $pdf$በቅዱሳን ዘንድ የተመሰገነ .. (ሦስት ጊዜ)$pdf$,
         text_english_transliteration = $pdf$Qidus beqdusan.. (፫te gize)$pdf$,
         text_english_translation = $pdf$He is Holy among the holy ones … (to be repeated thrice).$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 303 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ወትረ በሰማይ ወበምድር .. (፫ተ ጊዜ)$pdf$,
         text_amharic = $pdf$ዘወትር በሰማይ በምድር .. (ሦስት ጊዜ)$pdf$,
         text_english_transliteration = $pdf$Wetre besemay webemdir.. (፫te gize)$pdf$,
         text_english_translation = $pdf$Always in heaven and on earth … (to be repeated thrice).$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 304 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ቅዱስ ቅዱስ ቅዱስ እግዚአብሔር$pdf$,
         text_amharic = $pdf$ቅዱስ ቅዱስ ቅዱስ እግዚአብሔር$pdf$,
         text_english_transliteration = $pdf$Qidus qidus qidus igzi'abher$pdf$,
         text_english_translation = $pdf$Holy, Holy, Holy God.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 305 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$አኰቴተ ቁርባን ዘእግዚእነ ወአምላክነ ወመድኃኒነ ኢየሱስ ክርስቶስ። በረከተ ሣህሉ የሀሉ ምስለ . . .$pdf$,
         text_amharic = $pdf$የጌታችን የአምላካችንና የመድኃኒታችን የኢየሱስ ክርስቶስ የቍርባን ምሥጋና። ይቅርታውና በረከቱ . . .$pdf$,
         text_english_transliteration = $pdf$Akwetete qurban ze'igzi'ine we'amlakne wemedhanine iyesus kirsitos. berekete sahlu yehalu misle...$pdf$,
         text_english_translation = $pdf$Anaphora of our Lord, God, and Saviour Jesus Christ. The blessing of His forgiveness be with our …$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 306 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ነአኵተከ አምላክ ቅዱስ ፈጻሜ ነፍስነ ወሀቤ ሕይወትነ ዘኢይማስን መዝገብ አቡሁ ለዋሕድ ወልድከ መድኃኒነ ዘይዜኑ ዘዚአከ ፈቃደ እስመ ፈቀድከ ከመ ንድኃን ብከ የአኵተከ ልብነ እግዚኦ አንተ ኀይሉ ለአብ ወጸጋ ለአሕዛብ። አእምሮ ርትዕ፤ ጥበበ ስሑታን መፈውሰ ነፍስ እበየ ትሑታን ሀገሪትነ።

አንተ ውእቱ ምርጕዘ ጻድቃን ተስፋሆሙ ለስዱዳን፤ መርሶሆሙ ለእለ ይትሀወኩ። ብርሃነ ፍጹማን፤ ወልደ አምላክ ሕያው፤ አብርህ ላዕሌነ እምዘኢይት አተት ጸጋከ፤ ትክለተ ወጽንዐተ ተአምኖ ወጥበበ ወኃይለ ሃይማኖት ዘኢይፀንን ወዘኢይትመየጥ ተስፋ አእምሮ መንፈስ ሀብ ለትሕትናነ ከመ ዘልፈ በርቱዕ ንጹሓነ ንኩን አግብርቲከ እግዚኦ። ወኵሉ ሕዝብ ኪያከ ይሴብሑ$pdf$,
         text_amharic = $pdf$ቅዱስ አምላክ ሆይ እናመሰግንሃለን፤ ነፍሳችንን ፍጽምት የምታደርግ ሕይወታችንን የምትሰጥ፤ የማያጠፋ መዝገብ ያንድ ልጅህ የመድኃኒታችን አባት፤ ያንተን ፈቃድ የሚናገር። ባንተ እንድን ዘንድ ወደሃልና።

አቤቱ ልባችን ያመሰግንሃል የአብ ኃይሉ የአሕዛብም ጸጋ አንተ ነህ ። የቅን እውቀት፤ የስሑታን ጥበብ፤ ነፍስን የምታድን፤ ለተዋረዱት ክብር አገራችን።

የጻድቃን ምርኩዝ ለተሰደዱት ተስፋቸው፤ ለሚታወኩት ጸጥታቸው አንተ ነህ። የፍጹማን ብርሃን የሕያው አምላክ ልጅ ከማይለይ ጸጋህ አብራልን፤ መከተልን መጽናትንም መታመንና ጥበብ የማይዘነብል የሃይማኖት ኃይል የማይለወጥ ተስፋንም የነፍስ ዕውቀትን፤ ለትሕትናችን ስጥ፤ አቤቱ እኛ ባሮችህ በሚገባ ዘወትር ንጹሓን እንሆን ዘንድ። ሕዝቡም ሁሉ አንተን ያመሰግናሉ$pdf$,
         text_english_transliteration = $pdf$Ne'akwiteke amlak qidus fetsame nefsine wehabe hiywetne ze'iymasn mezgeb abuhu lewahd weldike medhanine zeyzenu zezi'ake feqade isme feqedke keme nidhan bike ye'akwiteke libne igzi'o ante haylu le'ab wetsega le'ahzab. a'imro rit'i; t'ibebe sihutan mefewse nefs ibeye tihutan hageritne. ante wi'itu mirgwize tsadqan tesfahomu lesdudan; mersohomu le'ile yithaweku. birhane fitsuman; welde amlak hiyaw; abrih la'ilene imze'iyt atet tsegake; tiklete wetsni'ate te'amno wet'bebe wehayle haymanot ze'iytsenn weze'iytimeyet' tesfa a'imro menfes hab lethitnane keme zelfe bertu'i nitsuhane nikun agbirtike igzi'o. wekwilu hizb kiyake yisebhu$pdf$,
         text_english_translation = $pdf$We give You thanks, Holy God, the perfecter of our souls and giver of our life, O undefiled treasure, Father of Your only-begotten Son, our Saviour, Who declares Your will, because You have desired that we should be saved through You.

Our hearts give thanks to Thee, Lord. Thou art the strength of the Father, grace to the Gentiles, knowledge to the upright,, wisdom to the sinners, healer of the soul, exalter of the humble, our city.

Thou art the staff of the righteous, the hope of the persecuted, the refuge of the sufferers. O light of the perfect, Son of the living God, shine upon us with Thine unfailing grace granting us firmness, strength, faithfulness, wisdom, the power of faith which is immovable, and immutable hope.

Grant, Lord, to our humility spiritual insight so that we, Your servants, may be truly pure. And all the people shall glorify You.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 307 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ኪያከ እግዚኦ ነአኵት ወንሴብሐከ$pdf$,
         text_amharic = $pdf$አቤቱ አንተን እናመሰግናለን እናከብርህማለን$pdf$,
         text_english_transliteration = $pdf$Kiyake igzi'o ne'akwit wensebhake$pdf$,
         text_english_translation = $pdf$We thank You and glorify You, Lord.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 312 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ኦ ሥሉስ ቅዱስ አብ ወወልድ ወመንፈስ ቅዱስ ባርክ ዲበ ሕዝብከ ፍቁራን ክርስቶሳዊያን በበረከተ ሰማያውያን ወምድራውያን$pdf$,
         text_amharic = $pdf$ልዩ ሦስት የምትሆን አብ ወልድ መንፈስ ቅዱስ ሆይ የሚፋቀሩ የክርስቶስ ወገኖች የሚሆኑ ሕዝብህን በሰማያውያንና ምድራውያን በረከት ባርክ ......$pdf$,
         text_english_transliteration = $pdf$O silus qidus ab weweld wemenfes qidus bark dibe hizbike fiquran kirsitosawiyan beberekete semayawyan wemdirawyan$pdf$,
         text_english_translation = $pdf$O Holy Trnity, Father and Son and Holy Spirit, bless Your people, Christians beloved, with blessings heavenly and earthly…$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 313 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እወ እግዚኦ ኪያከ ነአኵት ወኪያከ ንባርከ ወዘልፈ ንስእለከ እግዚኦ አበ ልዑላን ዘይነግሥ ለመዛግብተ ብርሃን ሐወጻ ለኢየሩሳሌም እምሰማያት እግዚኦሙ ለሥልጣናት አርእስተ መላእክት ወኃይለ አጋዕዝት ወስብሐተ መናብር ትዐፀፍተ ብርሃናት ትፍሥሕተ ፍግዕ ወንጉሠ ነገሥት አብ ዘይእኅዝ ኵሎ በእድ ወይመልክ ወበምክረ ዚአከ ወልድከ ኢየሱስ ዋሕድ ዘተሰቅለ በእንተ መድኃኒትነ$pdf$,
         text_amharic = $pdf$አቤቱ እውነት ነው አንተን እናመሰግናለን አንተን እናከብራለን። የልዑላን አባት ለብርሃን መዝገቦች የምትነግሥ አቤቱ ዘወትር እንለምንሃለን በሰማያት ሆነህ ኢየሩሳሌምን ጐብኛት የመላእክት አለቆች የሚሆኑ የሥልጣናት ጌታቸው፤ የአጋእዝትም ኃይልብርሃንን የተጐናጸፉ የመናብርትም ክብራቸው፤ የደስታ ደስታ የነገሥታት ንጉሥ ሁሉን በእጅ ይዞ የሚገዛ አብ አንድ ልጅህ ኢየሱስ በአንተ ምክር እኛን ለማዳን የተሰቀለ$pdf$,
         text_english_transliteration = $pdf$Iwe igzi'o kiyake ne'akwit wekiyake nibarke wezelfe nis'ileke igzi'o abe li'ulan zeynegs lemezagbite birhan hawetsa le'iyerusalem imsemayat igzi'omu leslit'anat ar'iste mela'ikt wehayle aga'izt wesbihate menabr ti'atsefte birhanat tifsihte fig'i wenguse negest ab zey'ihz kwilo be'id weymelk webemkire zi'ake weldike iyesus wahd zeteseqle be'inte medhanitne$pdf$,
         text_english_translation = $pdf$Yea, Lord, we thank You and bless You, and always pray to You, God the Father of the exalted ones, who reigns over the treasuries of light.

Visit Jerusalem from heaven, O Lord of the authorities, the archangels, the power of the lords, the glory of the thrones, dressed in lights, the highest happiness, King of kings, Father who holds all in His hand, and reigns.

Through Thy will Thine only-begotten Son Jesus was crucified for our salvation.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 314 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ዘበቃለ ኪዳንከ ቦቱ ኵሎ ገበርከ ሠሚረከ ቦቱ$pdf$,
         text_amharic = $pdf$በቃልህ ኪዳን ወደህ ሁሉን በርሱ ያደረግህ$pdf$,
         text_english_transliteration = $pdf$Zebeqale kidanke botu kwilo geberke semireke botu$pdf$,
         text_english_translation = $pdf$Through the Word of Thy covenant, Thou did all that Thou desired.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 317 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ወፈነውኮ ውስተ ማኅጸነ ድንግል ተፀንሰ በከርሥ ሥጋ ኮነ ወልደቱ ተዐውቀ እመንፈስ ቅዱስ$pdf$,
         text_amharic = $pdf$ወደ ድንግል ማኅጸንም ሰደድከው። በማኅጸን ተፀነሰ፤ ሥጋም ሆነ፤ መወለዱም በመንፈስ ቅዱስ ታወቀ$pdf$,
         text_english_transliteration = $pdf$Wefenewko wiste mahtsene dingil tetsense bekers siga kone weldetu te'awqe imenfes qidus$pdf$,
         text_english_translation = $pdf$And Thou did send Him into the womb of a virgin. He was conceived in the womb, was made flesh, and His birth was made known by the Holy Spirit.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 318 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እምድንግል ተወሊዶ ከመ ፈቃድከ ይፈጽም ወሕዝበ ለከ ይሥራዕ ቅዱሰ$pdf$,
         text_amharic = $pdf$ከድንግል ተወልዶ ፈቃድህን ይፈጽም ዘንድ ሕዝብን ም ንጹሕ አድርጎ ያከናውንልህ ዘንድ$pdf$,
         text_english_transliteration = $pdf$Imdingil tewelido keme feqadke yifetsm wehzibe leke yisra'i qiduse$pdf$,
         text_english_translation = $pdf$being born from the Virgin, so that He might fulfill Your will, and hallow a people to You.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 319 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሰፍሐ እዴሁ ለሕማም ሐመ ከመ ሕሙማነ ያድኅን እለ ተወከሉ በላዕሌሁ$pdf$,
         text_amharic = $pdf$እጆቹን ለሕማም ዘረጋ በርሱ ያመኑ ሕሙማንን ያድን ዘንድ ታመመ$pdf$,
         text_english_transliteration = $pdf$Sefha idehu lehmam hame keme himumane yadhin ile tewekelu bela'ilehu$pdf$,
         text_english_translation = $pdf$He stretched forth His hands to suffer. He suffered to cure the sick who have trusted in Him.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 320 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ዘተውህበ በፈቃዱ ለሕማም ሐመ ከመ ሕሙማነ ያድኅን ወያጽንዖሙ ለእለ ተንተኑ። ግዱፋነ ይርከብ ወሙታነ ያሕዩ ወሞተ ይሥዐር ወማእሠረ ሰይጣን ይብትክ ፈቃደ አቡሁ ይፈጽም ወይኪድ ሲኦለ ወያርኁ አናቅጸ ሕይወት።

ለጻድቃን ያብርህ ሥርዓተ ይትክል ጽልመተ ያእትት፤ ወሕፃናተ ያልህቅ ወትንሣኤሁ ያግህድ። በይእቲ ሌሊት እንተ ባቲ አመ ያገብእዎ።$pdf$,
         text_amharic = $pdf$በፍቃዱ ለሕማም ተሰጠ፤ ሕሙማንን ያድን ዘንድ ታመመ፤ የተፍገመገሙትንም ያድናቸው ዘንድ፤ የተጣሉትን ያገኝ ዘንድ፤ የሞቱትንም ያድን ዘንድ ሞትን ም ይሽር ዘንድ የሰይጣንንም ማሠሪያ ይቈርጥ ዘንድ ያባቱን ፈቃድ ይፈጸም ዘንድ ሲኦልንም ይረግጥ የሕይወትንም ደጅ ይከፍት ዘንድ።

ለጻድቃን ያበራ ዘንድ፤ ሥርዓትንም ይከተል ዘንድ፤ ጨለማን ያርቅ ዘንድ ሕፃናትንም ያሳድግ ዘንድ ትንሣኤውንም ይገልጥ ዘንድ። እርሱን አሳልፈው በሰጡበት በዚያች ሌሊት።$pdf$,
         text_english_transliteration = $pdf$Zetewhibe befeqadu lehmam hame keme himumane yadhin weyatsni'omu le'ile tentenu. gidufane yirkeb wemutane yahyu wemote yis'ar wema'isere seyt'an yibtik feqade abuhu yifetsm weykid si'ole weyarhu anaqtse hiywet. letsadqan yabrih sir'ate yitkil tsilmete ya'itt; wehtsanate yalhiq wetnisa'ehu yaghid. bey'iti lelit inte bati ame yageb'iwo.$pdf$,
         text_english_translation = $pdf$He who has been given to suffering by His own will, suffered in order that He might heal the sick, strengthen those who were about to fall, find those who were outcast, give life to the dead, destroy death, break the bonds of Satan, fulfill His Father’s will, tread down hell, open the gates of life, enlighten the righteous, estab-lish the law, remove the darkness, cause the children to grow, and make known His resurrection. In the same night in which they betrayed Him.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 321 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ነሥአ ኅብስተ በእደዊሁ ቅዱሳት ወብፁዓት እለ አንበለ ነውር$pdf$,
         text_amharic = $pdf$ነውር በሌለባቸው ቅዱሳን ብፁዓት በሚሆኑ እጆቹ ኅብስቱን አንሥቶ ይዞ$pdf$,
         text_english_transliteration = $pdf$Nes'a hibsite be'idewihu qidusat webtsu'at ile anbele newr$pdf$,
         text_english_translation = $pdf$He took bread in his holy, blessed and spotless hands,$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 324 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$አእኰተ ባረከ ወፈተተ ወመጠወ ለአርዳኢሁ ነጊሮ እንዘ ይብል ንሥኡ ብልኡ ዝ እማሬ ኅብስት ሥጋየ ውእቱ ለዘበእን ቲአክሙ ይትፌተት ለኅድገተ ኃጢአት$pdf$,
         text_amharic = $pdf$አመሰገነ ባረከ ቈረሰ ይህ እማሬ ኅብስት ለኃጢአት ማስተሥረያ ስለ እናንተ የሚፈተት ሥጋዬ ነው፤ ንሡ ብሎ ነግሮ ለደቀ መዛሙርቱ ሰጣቸው$pdf$,
         text_english_transliteration = $pdf$A'ikwete bareke wefetete wemet'ewe le'arda'ihu negiro inze yibl nis'u bil'u z imare hibsit sigaye wi'itu lezebe'in ti'akmu yitfetet lehdigete hat'i'at$pdf$,
         text_english_translation = $pdf$gave thanks, blessed and broke and gave it to his dis-ciples saying unto them; Take, eat, this bread is My body which will be broken for you for the forgiveness of sin.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 325 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሶበ ዘንተ ትገብሩ ተዝካረ ዚአየ ግበሩ። ወከማሁ ጽዋዐ ወይን ቶሲሐከ አእኵተከ ባሪከከ ወቀዲሰከ ወሀብኮሙ። በአማን ደምከ ዝንቱ እማሬ ዘተክዕወ በእንተ ኃጢአትነ።$pdf$,
         text_amharic = $pdf$ይህን በምታደርጉበት ጊዜ የእኔን መታሰቢያ አድርጉ። እንደዚሁም የወይኑን ጽዋ ጨምረህ አመስግነህ ባርከህ አክብረህ ሰጠሃቸው። ስለ ኃጢአት በውነት የፈሰሰ ይህ እማሬ ደምህ ነው።$pdf$,
         text_english_transliteration = $pdf$Sobe zente tigebru tezkare zi'aye giberu. wekemahu tsiwa'a weyn tosihake a'ikwiteke barikeke weqediseke wehabkomu. be'aman demke zintu imare zetek'iwe be'inte hat'i'atne.$pdf$,
         text_english_translation = $pdf$When you do this, do it in remembrance of Me. And likewise also the cup, putting wine into it, giving thanks, blessing, hallowing, You gave it them. Truly this is Your blood which has been shed for our sins$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 327 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ይእዜኒ እግዚኦ እንዘ ንዜከር ሞተከ ወትንሣኤከ ንትአመነከ$pdf$,
         text_amharic = $pdf$አቤቱ አሁንም ሞትህንና ትንሣኤህን እያሰብን እናምንሃለን$pdf$,
         text_english_transliteration = $pdf$Yi'izeni igzi'o inze nizeker moteke wetnisa'eke nit'ameneke$pdf$,
         text_english_translation = $pdf$Now, Lord, remembering Your death and resurrection, we believe in You.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 328 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ወናቀርብ ለከ ዘንተ ኅብስተ ወዘንተ ጽዋዐ እንዘ ነአኵተከ ለከ ለዘባሕቲትከ ዘእምዓለም መድኅን አምላክ። እስመ አዘዝከነ ንቁም ቅድሜከ ወለከ ንትከሀን።

በእንተ ዝንቱ ንሕነ አግብርቲከ ንሴብሐከ እግዚኦ። ንስእለከ እግዚኦ ወናስተበቍዐከ ከመ ትፈኑ መንፈሰ ቅዱሰ ወኃይለ ዲበ ዝንቱ እማሬ ኅብስት ወላዕለ ዝ እማሬ ጽዋዕ ይረስዮ ሥጋሁ ወደሞ ለእግዚእነ ወመድኃኒነ ኢየሱስ ክርስቶስ ለዓለመ ዓለም$pdf$,
         text_amharic = $pdf$ለዓለም መድኅን አምላክ የሆንክ አንተን ብቻ እያመሰገንህ ይህን ኅብስና ይህን ጽዋ እናቀርብልሃለን። በፊትህ ቆመን አንተን እናገለግል ዘንድ አዘኸናልና።

ለለዚህ እኛ ባሮችህ አቤቱ እናመሰግንሃለን። አቤቱ በዚህ እማሬ ኅብስትና በዚህ እማሬ ጽዋ ላይ መንፈስ ቅዱስን ኃይልንም ትልክ ዘንድ እንለምንሃለን እንማልድሃለን የጌታችንና የመድኃኒታችን የኢየሱስ ክርስቶስ ሥጋውን ደሙንም ያደርገው ዘንድ ለዘላለሙ$pdf$,
         text_english_transliteration = $pdf$Wenaqerb leke zente hibsite wezente tsiwa'a inze ne'akwiteke leke lezebahtitke ze'im'alem medhin amlak. isme azezkene niqum qidmeke weleke nitkehan. be'inte zintu nihne agbirtike nisebhake igzi'o. nis'ileke igzi'o wenastebeqwi'ake keme tifenu menfese qiduse wehayle dibe zintu imare hibsit wela'ile z imare tsiwa'i yiresyo sigahu wedemo le'igzi'ine wemedhanine iyesus kirsitos le'aleme alem$pdf$,
         text_english_translation = $pdf$And we offer You this bread and this cup giving thanks unto You alone, O God the Saviour of the world, because You ordered us to stand before You and to serve You.

For this reason, we, Your servants, glorify You, O Lord. Lord, we pray and beseech You to send the Holy Spirit and power upon this bread and upon this cup to make them the body and the blood, then of our Lord and Saviour Jesus Christ for ever.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 329 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ዓዲ ናቀርብ ለከ ዘንተ አኰቴተ ዘለዓለም ሥላሴ እግዚኦ አበ ኢየሱስ ክርስቶስ ዘኵሉ ፍጥረት ወነነፍስ ትርዕ ወይሠወጥባ ቲ ለከ ዝንቱ አምኃ አኮ መብልዐ ወመስቴ ዘአቅረብነ ለቅድሳቲከ ግበር ለነ ኢይኩነነ ለኵነኔ ወኢለዘርክዮ ጸላዒ ወኢለኀጕል። አላ ፈውሰ ለሥጋነ ወለጽንዐ መንፈስነ እወ አግዚኦ አምላክነ ሀበነ በእንተ ስምከ ዐቢይ ንጕየይ እምኵሉ ሕሊና ዘኢያሠምረከ።

እግዚኦ ሀበነ ይሰደድ እምኔነ ኵሉ ምክረ ሞት ለዘበስምከ ተጽሕፈ በውሳጢተ መንጦላዕት በመቅደስከ ዘአርያም።

ስመ ዚአከ ይስማዕ ሞት ወይደንግፅ፤ ወቀላያት ይሰጠቃ ወጸላዒ ይትከየድ።

መንፈሰ ኀጕል ይርዐድ ወከይሲ ይትገኀሥ ወኢአሚን ይርሐቅ፤ ወዐላዊ ይትመነደብ። መዓት ይኅሣዕ ቅንዓት ኢይብቋዕ ዝሉፍ ለይትገሠጽ።

ወይሠረዉ መፍቀርያነ ወርቅ ፃማ ለይሰስል። ሐባሊ ለይትነፃሕ ወይዘርዘር ኵሉ ዘፍጥረታተ ኅምዝ።

ሀብ እግዚኦ ለአዕይንተ ልብነ ውሳጥያተ ከመ ኪያከ ይርኣያ ወይሰብሓከ ወይወድሳከ እንዘ ይዜከራከ ወይትቀነያ ለከ እስመ አንተ ባሕቲትከ መክፈልቶን።

ወልዱ ወቃሉ ለእግዚአብሔር ዘኵሉ ለከ ይትቀነይ ለእለ ጸጋ ከሠትከ ፈጽም ወአጽንዕ። ወእለ በጸጋ ፈውስ ዕቀብ።

ለእለ በኃይለ ልሳን ይሴብሑ አሚነ ዘበቃለ ልሳን ተምህሩ አርትእ።

እለ ይገብሩ ፈቃድከ ለዝሉፉ አድኅን መዓስበ ሀውፅ፤ እጓለ ማውታ ተወከፍ፤ እለ በሃይማኖት አዕረፉ ተወከፍ።

ሀበነ ለነኒ ክፍለ እግዚኦ ምስለ ኵሎሙ ቅዱሳኒከ ሀበነ ኃይለ ናሥምርከ በከመ እሙንቱ አሥመሩከ።$pdf$,
         text_amharic = $pdf$ዳግመኛ ዘለዓለም ሦስት ለምትሆን ለአንተ ይህንን ምስጋና እናቀርብልሃለን። የኢየሱስ ክርስቶስ አባት አቤቱ ፍጥረት ሁሉ ነፍስም የምትንቀጠቀጥልህና ፍርሃት አድሮባት የሚኖር፤ ይህ ምስጋና ለአንተ ይገባል።

ለቅድሳትህ መብልንና መጠጥን ያቀረብን አይደለም፤ ለመፈራረጃ ለጠላትም መሳደቢያ ለጥፋትም እንይሆን ብን አድርግልን። ለሥጋችን ደኅንነት ለነፍሳችንም ጽንዕ ይሁንልን እንጂ አዎን አቤቱ አምላካችን ስለ ስምህ አንተን ደስ ከሚያሰኝ አሳብ እንለይ ዘንድ መለየቱን ስጠን።

በአርያም ባለች በመቅደስህ መጋረጃ ውስጥ በስምህ ከተጻፍን ከእኛ የሞት ምክር ሁሉ ይርቅ ዘንድ መራቁን ስጠን።

ያንተን ስም ሰምቶ ሞት ይደንግጥ፤ ቀላያትም ይሰንጠቁ ጠላትም ይረገጥ።

የጥፋት መንፈስም ይንቀጥቀጥ፤ ከይሲም ይወገድ፣ አለማመንም ይራቅ። ወንጀለኛ ይቸገር ቁጣ ጸጥ ይበል፤ ቅናት ጥቅም አያግኝ፤ ኃጢአትን የሚያዘወትር ይገሠጽ።

ወርቅ የሚወዱ ይነቀሉ፤ ድካም ይወገድ፤ ሐሰተኛ ይጣል፤ መርዝ ያላቸው የፍጥረቶች ወገን ሁሉ ይበተን።

አቤቱ ለአዕይንተ ልቡናችን ውስጣዊ ብርሃንን ስጥ፤ እያሰቡህና ላንተ እየተገዙ አንተን ለይተው ያከብሩህና ያመሰግኑህ ዘንድ ዕድላቸው አንተ ብቻ ነህና።

ሁሉን የሚገዛ የእግዚአብሔር ቃሉና ልጁ ሆይ የገለጽህላቸውን ጸጋ ፈጽም አጽናም በደኅንነት ጸጋ ያሉትንም ጠብቅ።

በአንደበት ኃይል ለሚያመሰግኑ በአንደበት ቃል የተናገሩትን ሃይማኖት አቅና።

ሁልጊዜ ፈቃድህን የሚሠሩትን አድን፤ ባል የሌላትን ጐብኝ፤ እናት አባት የሌለውን ተቀበል፤ በሃይማኖት ያረፉትንም ተቀበል።

አቤቱ ለእኛም ከቅዱሳንህ ሁሉ ጋራ ዕድልን ስጠን፤ እነርሱ ደስ እንዳሰኙህ ደስ እናሰኝህ ዘንድ ኃይልን ስጠን።$pdf$,
         text_english_transliteration = $pdf$Adi naqerb leke zente akwetete zele'alem silase igzi'o abe iyesus kirsitos zekwilu fit'ret wenenefs tir'i weysewet'ba ti leke zintu amha ako mebli'a wemeste ze'aqrebne leqdisatike giber lene iykunene lekwinene we'ilezerkiyo tsela'i we'ilehagwil. ala fewse lesgane weletsni'a menfesne iwe agzi'o amlakne habene be'inte simke abiy nigwiyey imkwilu hilina ze'iyasemreke. igzi'o habene yiseded imnene kwilu mikre mot lezebesmike tetshife bewsat'ite ment'ola'it bemeqdeske ze'aryam. sime zi'ake yisma'i mot weydengits; weqelayat yiset'eqa wetsela'i yitkeyed. menfese hagwil yir'ad wekeysi yitgehas we'i'amin yirhaq; we'alawi yitmenedeb. me'at yihsa'i qin'at iybiqwa'i ziluf leytigesets. weyserewu mefqeryane werq tsama leysesl. habali leytinetsah weyzerzer kwilu zeft'iretate himz. hab igzi'o le'a'iynite libne wisat'yate keme kiyake yir'aya weysebhake weywedsake inze yizekerake weytiqeneya leke isme ante bahtitke mekfelton. weldu weqalu le'igzi'abher zekwilu leke yitqeney le'ile tsega kesetke fetsm we'atsni'i. we'ile betsega fews iqeb. le'ile behayle lisan yisebhu amine zebeqale lisan temhiru arti'i. ile yigebru feqadke lezlufu adhin me'asbe hawts; igwale mawta tewekef; ile behaymanot a'irefu tewekef. habene leneni kifle igzi'o misle kwilomu qidusanike habene hayle nasmirke bekeme imuntu asmeruke.$pdf$,
         text_english_translation = $pdf$Again we offer unto You this thanks-giving, eternal Trinity, Lord the Father of Jesus Christ, Whom every creature and soul fear, and the fear enters into the soul. This thanksgiving is fitting unto You.

We have not offered unto Your holiness meat or drink. Let them not be for our judgment nor an occasion of reproach by the enemy nor for our destruction, but to the health of our flesh and strength of our spirit.

Yea, Lord our God, grant us, for the sake of Your great name, to flee from all thoughts which displease You.

Lord grant us that the counsel of death may depart from us, we who are written, through Your name, within the veil of Your sanctuary in the highest heaven.

Let death hear Thy name and be troubled. Let the depths be cut asunder and, the enemy be trodden down.

Let the spirit of destruction tremble, and the serpent be removed, let unbelief depart, and the criminal be destroyed, let anger be still, let envy come to nothing, and let him who continually sins be rebuked.

Let those who love money be cast out, let infirmity be removed, let the liar be cast out, and let all poisonous creatures be scattered.

Lord, grant inner light to the eyes of our heart, so that they may see, thank and glorify Thee, remem-bering thee and serving Thee, because Thou only art their portion.

O Son and Word of God, served by all creatures, make perfect and strengthen the grace which Thou has revealed to them, and keep those who have the grace of health.

Make straight that faith, which those who praise Thee with the strength of the tongue, learned by the exercise of the tongue.

Save those who always fulfill Thy will. Visit the widow. Receive the orphans. Accept those who have gone to their rest in faith.

Grant us, Lord, a portion with all Your saints. Grant us power to please You as they have pleased You.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 332 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሕዝብከ ረዓይ በርትዕ ወቅድሳት ሀበነ እግዚኦ ለኵልነ ድማሬ ለእለ ንትሜጦ እምቅድሳቲከ ንጽገብ መንፈስ ቅዱሰ ወኃይለ ወጽንዐ ሃይማኖት በጽድቅ።

ከመ ለዝሉፉ ኪያከ ናእኵት ወወልደከ ወፍቁረከ ኢየሱስ ክርስቶስ ዘምስለ መንፈስ ቅዱስ ለዓለም ዓለም።$pdf$,
         text_amharic = $pdf$በቅንነትና በንጽሕና ወገኖችህን ጠብቅ። እንጠግብ ዘን ድ ከሥጋህ ከደምህ ለምንቀበል ለሁላችንም አቤቱ አንድነትን ስጠን፤ መንፈስ ቅዱስን ኃይልንም በእውነት የሃይማኖትንም ጽናት ስጠን።

ሁልጊዜ አንተን እናመሰግን ዘንድ፤ ልጅህንና ወዳጅህን ኢየሱስ ክርስቶስንም ከመንፈስ ቅዱስ ጋራ ለዘላለሙ።$pdf$,
         text_english_transliteration = $pdf$Hizbike re'ay berti'i weqdisat habene igzi'o lekwilne dimare le'ile nitmet'o imqidsatike nitsgeb menfes qiduse wehayle wetsni'a haymanot betsdiq. keme lezlufu kiyake na'ikwit weweldeke wefqureke iyesus kirsitos zemsile menfes qidus le'alem alem.$pdf$,
         text_english_translation = $pdf$Feed Your people in truth and holiness. Grant, Lord, unity unto us who receive of Your mystery that we may be truly satisfied with the Holy Spirit, grant power and strength of faith in righteousness, to thank Thee always and Thy beloved Son Jesus Christ with the Holy Spirit for ever.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 344 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ፈንዎ ለጰራቅሊጦስ መንፈሰ ጽድቅ።$pdf$,
         text_amharic = $pdf$የጽድቅ መንፈስ ጰራቅሊጦስን ላከው።$pdf$,
         text_english_transliteration = $pdf$Fenwo lep'eraqlit'os menfese tsidq.$pdf$,
         text_english_translation = $pdf$Send the Paraclete, the Spirit of righteousness.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 346 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$ዳግመኛ ሁሉን የምትይዝ የጌታችንና የመድኃኒታችን የኢየሱስ ክርስቶስን አባት እግዚአብሔርን እንማልዳለን።

አቤቱ አምላኬ በኪሩቤል የምትኖር በልዑላንም የምታርፍ ለአንተ እገዛለሁ። ትሑታንን ታውቃለህ በብርሃን አለህና። ዓለሙን የምታሳርፈው ሆይ በመስቀል ላይ የተሰወረ ምሥጢርን ያሳየህ አንተ ነህ። እንዳንተ ያለ ይቅር ባይና ቅዱስ ማን ነው?

በልቡና ቅንነት ለሚያገለግሉህ በጎ መዓዛንም ለሚያቀርቡልህ ለሐዋርያት ያንተን ሥልጣን የሰጠሃቸው። ስለ ጌታችን ስለ አምላካችንና ስለ መድኃኒታችን ስለ ኢየሱስ ክርስቶስ። ይኸውም ሁሉን የሚገዛ አምላካችን እግዚአብሔር ነው።$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$And again we ask the almighty God, the Father of the Lord and our Saviour Jesus Christ.

I praise You, Lord my God, Who sits upon the cherubim and rests in the high ones. You know the humble because You are in the light. O, You Who causes the world to rest, You did show the hidden mystery on the cross. Who is merciful and holy as You?

Thou did give Thy power to Thine apostles who served Thee with meekness of heart and offered to Thee a sweet savour. For the sake of our Lord, God, and Saviour Jesus Christ. The almighty God is our Lord.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 347 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እግዚአብሔር አምላክነ ዘኵሎ ትእኅዝ ንስእለከ ወናስተበቍዐከ እንቲአከ ሥልጣነ ኢታርሕቅ እምኔነ።

በከመ ሥልጣን ዘወሀብኮሙ ለሐዋርያት እለ ይትቀነዩ ለከ መዓዛ ሠናየ።

ወበእንተ እግዚእነ ወመድኃኒነ ኢየሱስ ክርስቶስ ይእዜኒ ወዘልፈኒ ወለዓለመ ዓለም አሜን።$pdf$,
         text_amharic = $pdf$ሁሉን የምትይዝ አምላካችን እግዚአብሔር ሆይ እን ለምንሃለን እንማልድሃለንም፤ ያንተን ሥልጣን ከኛ እንዳታርቅ።

አንተን በልቡና ቅንነት ለሚያገለግሉህ በጎ መዓዛህንም ለሚያቀርቡልህ ለሐዋርያት እንደ ሰጠሃቸው ሥልጣን።

ስለ ጌታችንና ስለ መድኃኒታችን ስለ ኢየሱስ ክርስቶስ ዛሬም ዘወትርም ለዘላለሙ አሜን።$pdf$,
         text_english_transliteration = $pdf$Igzi'abher amlakne zekwilo ti'ihz nis'ileke wenastebeqwi'ake inti'ake silt'ane itarhiq imnene. bekeme silt'an zewehabkomu lehawaryat ile yitqeneyu leke me'aza senaye. webe'inte igzi'ine wemedhanine iyesus kirsitos yi'izeni wezelfeni wele'aleme alem amen.$pdf$,
         text_english_translation = $pdf$Lord our almighty God, we pray Thee and beseech Thee that Thou may not remove Thy power from us, even that power which Thou did give to the apostles who served Thee with meekness of heart and who offered unto Thee a sweet savour.

For the sake of our Lord and our Saviour Jesus Christ, both now and ever. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 350 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እግዚአብሔር አምላክነ ዘትነብር ዲበ ኪሩቤል ወሱራፌል ወትኔጽር ዲበ ሕዝብከ ወርስትከ ባርክ አግብርቲከ ወአእማቲከ ወደቂቆሙ።

ወክፍሎ ለዘይነሥእ እምክብርት ማዕድከ በንጹሕ ሕሊና ለኅድገተ ኃጢአት፤ ወእመንፈስ ቅዱስ ትድምርት ለመድኃኒተ ሥጋ ወነፍስ ለዘበሰማያት መንግሥት ወርስት በሞገስ ወበፈቃድ።

በ፩ዱ ወልድከ ዘቦቱ ለከ ምስሌሁ ወምስለ ቅዱስ መን ፈስ ስብሐት ወእኂዝ ይእዜኒ ወዘልፈኒ ወለዓለመ ዓለም አሜን።$pdf$,
         text_amharic = $pdf$በሱራፌልና በኪሩቤል የምትቀመጥ አምላካችን እግዚአብሔር ሆይ! ሕዝብህንና ርስትህን የምትመለከት ወንዶቹንና ሴቶቹን ባሮችህን ልጆቻቸውንም ባርክ።

ኃጢአትን ለማስተስረይ በንጹሕ ሕሊና ከክብርት ማዕድህ ለሚቀበል አድለው፤ ለሥጋና ለነፍስ መድኃኒት ከመንፈስ ቅዱስ አንድ የሚያደርግ በልዕልና ያለ መንግሥትን ርስትንም ለመውረስ በባለሟልነትና በፈቃድ።

በአንድ በልጅህ በርሱ ያለ ክብር ጽንዕ ለአንተ ይገባል ከርሱ ጋራ ከመንፈስ ቅዱስም ጋራ ዛሬም ዘወትርም ለዘላለሙ አሜን።$pdf$,
         text_english_transliteration = $pdf$Igzi'abher amlakne zetnebr dibe kirubel wesurafel wetnetsr dibe hizbike wersitke bark agbirtike we'a'imatike wedeqiqomu. wekfilo lezeynes'i imkibrit ma'idke bentsuh hilina lehdigete hat'i'at; we'imenfes qidus tidmirt lemedhanite siga wenefs lezebesemayat mengist wersit bemoges webefeqad. be፩du weldike zebotu leke mislehu wemsile qidus men fes sibhat we'ihiz yi'izeni wezelfeni wele'aleme alem amen.$pdf$,
         text_english_translation = $pdf$Lord our God Who sits upon the cherubim and the seraphim and looks down upon Thy people and Thine inheritance, bless Thy servants and Thy handmaids and their children.

Make him who receives, with a pure conscience, from Thy honourable table worthy of remission of sin and of unity with the Holy Spirit to the salvation of body and soul, and worthy to come into the inheritance of the heavenly kingdom through Your favour and will: Through Thine only begotten Son, through Whom to Thee, with Him, and with the Holy Spirit be glory and dominion, both now and ever. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 353 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$አምላካችን እግዚአብሔር ሆይ ...$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$Lord our God, look upon thy people that are penitent, ….$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 357 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$አምላኬ እግዚአብሔር ሆይ ደስ የሚያሰኝህ መሥዋዕት የልጅህ ሥጋ እነሆ። በዚህም ኃጢአቴን ሁሉ አቃልልኝ ስለ እኔ አንድ ልጅህ ሞቷልና።

ስለ እኔ በቀራንዮ የፈሰሰ ንጹሕ የሚሆን የመሲሕም ደም እነሆ ስለ እኔ ይጮኻል። ይህ የሚናገር ደም የኔን የባሪያህን ኃጢአት የሚያስተሠርይ ይሁን።

ስለ እነርሱም ልመናዬን ተቀበል ወዳጅህ ስለ እኔ ጦርንና ቅንዋትን ተቀብሏልና፤ ደስ ያሰኝህም ዘንድ ታመመ። ከዳንሁም በኋላ ሠይጣን ወደ ልቡናዬ ተመልሶ በፍላፆቹ ወጋኝ፤ አቤቱ ምሕረትህን ስጠኝ ጽኑ ከሳሽ ነውና።

ኃጢአትንም ምክንያት አድርጎ ገደለኝ፤ እኔን ከሕይወቴ ማሳትን በቃኝ ከማይል ደፋር አድነኝ። አቤቱ ንጉሤና አምላኬ መድኃኒቴም የምትሆን አንተ የእኔን የባሪያህን የነፍሴንና የሥጋዬን ቁስል አድርቅልኝ።

አቤቱ ጌታዬ ኢየሱስ ክርስቶስ ሆይ ርኵሰት ከሆነች ከቤቴ ጠፈር በታች ትገባ ዘንድ የሚገባኝ አይደለም እኔ አሳዝኜሃለሁና በፊትህም ክፉ ሥራ ሰርቻለሁና በአርዓያህና በአምሳልህ የፈጠርከው ሥጋዬንና ነፍሴን ትእዛዝህን በማፍረስ አሳድፌአለሁና ሥራም ምንም ምን የለኝምና ነገር ግን ስለ መፍጠርህና እኔን ለማዳን ሰው ስለ መሆንህ ስለ ክቡር መስቀልህም፤ ማሕየዊት ስለምትሆን ስለ ሞትህ በሦስተኛው ቀን ስለ መነሣትህም ጌታዬ ሆይ ከበደልና ከመርገም ሁሉ ከኃጢአትና ከርኵሰትም ሁሉ ታነጻኝ ዘንድ እለምንሃለሁ እማልድሃለሁ።

የቅድስናህንም ምስጢር በተቀበልሁት ጊዜ ለወቀሳ ለመፈራረጃ አይሁንብኝ፤ ማረኝ ይቅርም በለኝ፤ እንጂ። የዓለም ሕይወት ሆይ በርሱ የኃጢአቴን ሥርየት የነፍሴንም ሕይወት ስጠኝ እንጂ።

በሁለት ወገን ድንግል በምትሆን በወለደችህ በእመቤታችን በቅድስት ማርያም በመጥምቁ በዮሐንስም አማላጅነት፤ ክቡራን በሚሆኑ በመላእክትም በሰማዕታትና ለበጎ ነገር በሚጋደሉ በጻድቃንም ሁሉ ጸሎት እስከ ዘለዓለሙ ድረስ አሜን።$pdf$,
         text_english_transliteration = '',
         text_english_translation = $pdf$Lord my God, behold the sacrifice of Thy Son’s body which plea Seth Thee. Through it blot out all my sins because Thy only-begotten Son died for me.

And behold the pure blood of Thy Messiah, which was shed for me upon Calvary, cried aloud in my stead. Grant that this speaking blood may be the forgiver of me Thy servant.

And accept my prayers for its sake, because Thy beloved accepted the spear and the nails for my sake and suffered to please Thee. But after I was saved, Satan returned to my heart and pierced me through with his darts. Grant me, Lord, Thy mercy, because He is a powerful accuser.

And by the provision of sin he slew me. Avenge me of the audacious one who is not satisfied with my being led astray from my life. Thou, Lord, my King and my God and my Savior, bind up the wounds of the soul and body of me Thy servant.

O my Lord Jesus Christ, it in no wise beseemeth Thee to come under the roof of my polluted house, for I have provoked Thee to wrath, and have done evil in Thy sight, and through the transgression of Thy Commandment have polluted my soul and my body which Thou didst create after Thy image and Thy likeness, and in me dwelleth no good thing.

But for the sake of Thy contrivance and Thy incarnation for my salvation, for the sake of Thy precious cross and Thy life-giving death, for the sake of my resurrection on the third day, I pray Thee and beseech Thee, O my Lord, that Thou wouldest purge me from all guilt and curse and from all sin and defilement .

And when I have received Thy holy mystery let it not be unto me for judgment nor for condemnation, but have compassion upon me and have mercy upon me; O life of the world, through it grant me remission of my sin and life for my soul.

Through the petition of our Lady, the holy Mary of twofold virginity Thy mother, and of John the Baptist, and trough the prayer of all holy angels and all the martyrs and righteous who have fought for the good, world without end. Amen.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 359 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሰላም ለኪ እንዘንሰግድ ንብለኪ ማርያም እምነ ናሰተበቍዓኪ$pdf$,
         text_amharic = $pdf$ሰላም ላንቺ ይሁን እያልን እንሰግዳለን፤ እናታችን ማርያም ሆይ እንማልድሻለን$pdf$,
         text_english_transliteration = $pdf$Selam leki inzensegd nibleki maryam imne nasetebeqwi'aki$pdf$,
         text_english_translation = $pdf$Peace be unto you, while bowing unto you, our mother Mary, we as for your prayers$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 368 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$እምአርዌ ነዓዊ ተማኅፀነ ብኪ፣ በእንተ ሐና እምኪ፣ ወኢያቄም አቡኪ፣ ማኅበረነ ዮም ድንግል ባርኪ$pdf$,
         text_amharic = $pdf$ከአዳኝ አውሬ ታድኝን ዘንድ ተማጽነንብሻል፤ ስለ እናትሽ ሐና ስለ አባትሽም ኢያቄም ድንግል ሆይ አንድነታችንን ዛሬ ባርኪልን$pdf$,
         text_english_transliteration = $pdf$Im'arwe ne'awi temahtsene biki, be'inte hana imki, we'iyaqem abuki, mahberene yom dingil barki$pdf$,
         text_english_translation = $pdf$Protect us from evil animals. For the sake of thy mother, Hanna, and your father, Iyakem, O! Virgin bless this day.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 369 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ይወርድ መንፈስ ቅዱስ በላዕለ ኅብስቱ ወወይኑ፣ ሶበ ይብል ካህን ጸጋ መንፈስ ቅዱስ ፈኑ$pdf$,
         text_amharic = $pdf$ካህኑ የመንፈስ ቅዱስ ጸጋ ላክ ባለ ጊዜ መንፈስ ቅዱስ በኅብስቱና በወይኑ ላይ ይወርዳል$pdf$,
         text_english_transliteration = $pdf$Yiwerd menfes qidus bela'ile hibsitu weweynu, sobe yibl kahn tsega menfes qidus fenu$pdf$,
         text_english_translation = $pdf$As the priest says let the Holy Spirit descend, on this revered Holy of Holies.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 370 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ማዕከለ ዛቲ ቅድስት ቤተ ክርስቲያኑ ይዌልጦሙ በቅጽበት አባለተ ክርስቶስ ይኩኑ፣ በኃይለ ጥበቡ መንክር ወዕፁብ ኪኑ$pdf$,
         text_amharic = $pdf$አስደናቂ በሚሆን የጥበቡ ኃይልና በአስገራሚ ብልሃቱ በቅድስት ቤተ ክርስቲያኑ መካከል የክርስቶስ አባሎች ይሆኑ ዘንድ በቅጽበት ይለውጣቸዋል$pdf$,
         text_english_transliteration = $pdf$Ma'ikele zati qidsit bete kirsitiyanu yiwelt'omu beqtsibet abalete kirsitos yikunu, behayle t'ibebu menkir we'itsub kinu$pdf$,
         text_english_translation = $pdf$The Holy Spirit will descend upon the bread and wine, His special Spirit will transform them in an instant with His wisdom towards the Flesh and Blood.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 371 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሰላም ለክሙ ጻድቃን ወሰማዕት እለ አዕረፍክሙ በሃይማኖት$pdf$,
         text_amharic = $pdf$በሃይማኖት ያረፋችሁ ጻድቃን ሰማዕታት ሰላም ለናንተ ይሁን$pdf$,
         text_english_transliteration = $pdf$Selam lekmu tsadqan wesema'it ile a'irefkimu behaymanot$pdf$,
         text_english_translation = $pdf$Peace be unto you, blessed and martyrs, who have died for the faith.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 372 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$መዋዕያነ ዓለም አንትሙ በብዙኀ ትዕግሥት ሰአሉ ቅድመ ፈጣሪ በኵሉ ሰዓት፤ እንበለ ንስሐ ኪያነ ኢይንሥአ ሞት$pdf$,
         text_amharic = $pdf$በብዙ ትዕግስት ዓለምን ድል የነሳችሁ እናንተ፤ ለንስሓ ሳንበቃ ሞት እንዳይወስደን በየሰዓቱ በፈጣሪ ፊት ቆማችሁ ለምኑልን$pdf$,
         text_english_transliteration = $pdf$Mewa'iyane alem antimu bebzuha ti'igsit se'alu qidme fet'ari bekwilu se'at; inbele nisha kiyane iynis'a mot$pdf$,
         text_english_translation = $pdf$Ye who have conquered the world by patience, pray for us day and night standing in front of our Creator, so that death will not take us before we have repented.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 373 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሰላም ለክሙ ጻድቃነ ዛቲ ዕለት ኵልክሙ፤ ዕድ ወአንስት በበአስማቲክሙ$pdf$,
         text_amharic = $pdf$በዚህች ዕለት ጻድቃን ሁላችሁ ሰላም ለናንተ ይሁን ወንዶችም ሴቶችም በየስማችሁ$pdf$,
         text_english_transliteration = $pdf$Selam lekmu tsadqane zati ilet kwilkimu; id we'ansit bebe'asmatikmu$pdf$,
         text_english_translation = $pdf$Peace be unto you, all those blessed on this day, men and women according to your name.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 374 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ቅዱሳነ ሰማይ ወምድር ማኀበረ ሥላሴ አንትሙ፤ ዝክሩነ በጸሎትክሙ በእንተ ማርያም እሙ፤ ተማኅፀነ በክርስቶስ በሥጋሁ ወበደሙ$pdf$,
         text_amharic = $pdf$በሰማይና በምድር የከበራችሁ የሥላሴ ወገኖች፣ ስለ እናቱ ስለ ማርያም ብላችሁ በፀሎታችሁ አስቡን በክርስቶስ ሥጋና ደም ተማፅንባችሁ$pdf$,
         text_english_transliteration = $pdf$Qidusane semay wemdir mahabere silase antimu; zikrune betselotkimu be'inte maryam imu; temahtsene bekristos besgahu webedemu$pdf$,
         text_english_translation = $pdf$Ye that are glorified in heaven and on earth, friends of the Holy Trinity; remember us in your prayers for the sake of Mary and for the sake of Christ's flesh and blood, we beseech You.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 375 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$በመቀባበል$pdf$,
         text_amharic = $pdf$እግዚኦ መሐረነ ክርስቶስ (፫ ጊዜ) አቤቱ ክርስቶስ ሆይ ማረን (፫ ጊዜ)$pdf$,
         text_english_transliteration = $pdf$Bemeqebabel$pdf$,
         text_english_translation = $pdf$Lord have compassion upon us, O! Christ, Lord. (3 times)$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 376 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ሰአሊ ለነ ማርያም፥ ምሕረተ ወልድኪ ሣህሎ ይከፍለነ።$pdf$,
         text_amharic = $pdf$ማርያም ሆይ! የልጅሽን ምህረት ለምኝልን፤ ይቅርታውን ያደርግልን ዘንድ።$pdf$,
         text_english_transliteration = $pdf$Se'ali lene maryam፥ mihrete weldiki sahlo yikeflene.$pdf$,
         text_english_translation = $pdf$O Mary, pray for our mercy, so that He may forgive us.$pdf$,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 377 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = '',
         text_amharic = $pdf$አባታችን ሆይ የምትኖር በሰማይ (2X) መንግሥትህ ትምጣልን ክብርህን እንድናይ (2X) ፈቃድህ በሰማይ ሕይወት እንደሆነ (2X) እንዲሁም በምድር ሰላምን ስጠነ (2X) ስጠነ ለዛሬ የዕለት ምግባችንን (2X) በደላችንንም ይቅር እንድትለን (2X) ጌታ ሆይ አታግባን ከክፉ ፈተና (2X) አንተ ካልረዳኸን ኃይል የለንምና (2X) ኃይልና ምስጋና መንግሥትም ያንተው ናት (2X) አሜን ለዘለዓለም ይሁንልን ሕይወት (2X)$pdf$,
         text_english_transliteration = '',
         text_english_translation = '',
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 378 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET text_geez = $pdf$ኅዳፌ ነፍስ ለጻድቃን መርሕ ወለቅዱሳን ምክሕ። ሀበነ እግዚኦ አዕይንተ አእምሮ ወትረ ኪያከ ይርአያ ወአእዛንነሂ ቃለ ዘባሕቲትከ ይስምዓ። እምከመ ጸግበት ነፍስነ እምጸጋከ ልበ ንጹሐ ፍጥር ለነ ከመ ዘልፈ ዕበየከ ንለቡ ለኄር ወለመፍቀሬ ሰብእ።

አምላክነ ሥመራ ለነፍሰ ዚአነ ወሕሊና ንጹሐ ዘኢይጸንን ጸግወነ ዘተመጦነ ዚአከ ሥጋ ወእን ቲአከ ደመ ንሕነ አግብርቲከ ትሑታን። እስመ መንግሥትከ ዚአከ እግዚኦ ቡሩክ ወስቡህ አብ ወወልድ ወመንፈስ ቅዱስ ይእዜኒ ወዘልፈኒ ወለዓለመ ዓለም። . . . አሜን ባርክ አግብርቲከ ወአእማቲከ ክድን ወርዳእ ወሰርኅ በኃይለ መላእክቲከ ዕቀብ ወአጽንዕ ላዕለ ፈሪሆተ ስምከ ቅዱስ። በዘዚአከ ዕበይ አሠርጉ ዘዚአከ የሐልዩ ወዘዚአከ ይእመኑ ወዘዚአከ ይፍቅዱ።

ሱላሜ ዘእንበለ አበሳ ወመዓት በኢጽርዓት ጸጉ። በ፩ዱ ወልድከ ዘቦቱ ለከ ምስሌሁ ወምስለ ቅዱስ መንፈስ ስብሐት ወእኂዝ ይእዜኒ ወዘልፈኒ ወለዓለመ ዓለም። . . . አሜን።$pdf$,
         text_amharic = $pdf$ነፍስን የምታሻግር የጻድቃን መሪ ለቅዱሳን መመኪያ። አቤቱ የእውቀት ዓይኖችን ስጠን። ዘወትር አንተን ያዩ ዘንድ ጆሮቻችንንም ያንተን ብቻ ቃል ይሰሙ ዘንድ። ሰውነታችን ከጸጋህ ከጠገበች ዘንድ ንጹሕ ልቡናን ፍጠርልን። ቸር ሰው ወዳጅ የምትሆን አቤቱ ገናንነትህን ዘወትር እናውቅ ዘንድ።

አምላካችን ሆይ ሰውነታችንን ውደዳት የማይዘነብል ንጹሕ ሕሊናም ስጠን፤ ያንተን ሥጋና ያንተን ደም የተቀበልን እኛ ባሮችህ ትሑታን ነን። አብ ወልድ መንፈስ ቅዱስ ያንተ መንግሥት አቤቱ ክቡር ምስጉንም ነውና ዛሬም ዘወትርም ለዘላለሙ ። . . . አሜን ወንዶችንና ሴቶችን ባሮችህን ባርክ ሰውር እርዳም። በመላእክትም ኃይል አሰናብት፤ ጠብቅ፤ ቅዱስ የሚሆን ስምህን በመፍራት አጽና ። በአንተ ገናንነት አስጊጣቸው፤ ያንተን ነገር ያስቡ ዘንድ። ያንተንም ነገር ያምኑ ዘንድ፤ ያን ተንም ነገር ይሹ ዘንድ።

ያለ በደልና ያለ ቍጣ ሥራ ባለ መፍታትና ባለማቋረጥ አንድነትን ስጥ። በአድ ልጅህ በርሱ ያለ ክብር ጽንዕ ለአንተ ይገባል። ከርሱ ጋራ ከመንፈስ ቅዱስም ጋራ ዛሬም ዘወትርም ለዘላለሙ። . . . አሜን።$pdf$,
         text_english_transliteration = $pdf$Hidafe nefs letsadqan merh weleqdusan mikh. habene igzi'o a'iynite a'imro wetre kiyake yir'aya we'a'izannehi qale zebahtitke yismi'a. imkeme tsegbet nefsine imtsegake libe nitsuha fit'r lene keme zelfe ibeyeke nilebu leher welemefqere seb'i. amlakne simera lenefse zi'ane wehlina nitsuha ze'iytsenn tsegwene zetemet'one zi'ake siga we'in ti'ake deme nihne agbirtike tihutan. isme mengistike zi'ake igzi'o buruk wesbuh ab weweld wemenfes qidus yi'izeni wezelfeni wele'aleme alem.... amen bark agbirtike we'a'imatike kidn werda'i weserh behayle mela'iktike iqeb we'atsni'i la'ile ferihote simke qidus. bezezi'ake ibey asergu zezi'ake yehalyu wezezi'ake yi'imenu wezezi'ake yifqidu. sulame ze'inbele abesa weme'at be'itsri'at tsegu. be፩du weldike zebotu leke mislehu wemsile qidus menfes sibhat we'ihiz yi'izeni wezelfeni wele'aleme alem.... amen.$pdf$,
         text_english_translation = '',
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 382 AND updated_at < TIMESTAMP '2026-12-20 00:00:00';
  UPDATE lt_liturgical_texts
     SET remark = 'Litany: "we beseech". The people answer each petition: «አሜን ኪራላይሶን አቤቱ ይቅር በለን»'
   WHERE id = 254 AND remark = 'Litany: "we beseech"';
END $do$;
