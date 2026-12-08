import test from 'node:test';
import assert from 'node:assert/strict';
import {readRows,recordedSessions,planGroups} from '../js/teacher.mjs';
import {clean,norm,schedule,totalFor,reportTotalFor,timeText,result,makeClass,makeSession,student,syncUnstartedSessions,prepareSession,groupsForDate,sessionHasEntries} from '../js/core.mjs';
import {plausibleName} from '../js/imports.mjs';
const fixtures=[
  {
    "name": "Colonnes séparées et groupe centré",
    "items": [
      {
        "str": "Nom",
        "transform": [
          1,
          0,
          0,
          1,
          58,
          737
        ],
        "width": 40
      },
      {
        "str": "Prénom",
        "transform": [
          1,
          0,
          0,
          1,
          263,
          737
        ],
        "width": 40
      },
      {
        "str": "Groupe",
        "transform": [
          1,
          0,
          0,
          1,
          473,
          737
        ],
        "width": 40
      },
      {
        "str": "Martin",
        "transform": [
          1,
          0,
          0,
          1,
          58,
          715
        ],
        "width": 40
      },
      {
        "str": "Camille",
        "transform": [
          1,
          0,
          0,
          1,
          263,
          715
        ],
        "width": 40
      },
      {
        "str": "1",
        "transform": [
          1,
          0,
          0,
          1,
          488,
          715
        ],
        "width": 40
      },
      {
        "str": "Durand",
        "transform": [
          1,
          0,
          0,
          1,
          58,
          695
        ],
        "width": 40
      },
      {
        "str": "Alex",
        "transform": [
          1,
          0,
          0,
          1,
          263,
          695
        ],
        "width": 40
      },
      {
        "str": "2",
        "transform": [
          1,
          0,
          0,
          1,
          488,
          695
        ],
        "width": 40
      }
    ],
    "expected": [
      [
        "Martin",
        "Camille",
        "",
        1
      ],
      [
        "Durand",
        "Alex",
        "",
        2
      ]
    ]
  },
  {
    "name": "Nom complet avec résultats et commentaires à droite",
    "items": [
      {
        "str": "ID",
        "transform": [
          1,
          0,
          0,
          1,
          20,
          700
        ],
        "width": 40
      },
      {
        "str": "Nom et prénom",
        "transform": [
          1,
          0,
          0,
          1,
          80,
          700
        ],
        "width": 90
      },
      {
        "str": "Résultat",
        "transform": [
          1,
          0,
          0,
          1,
          310,
          700
        ],
        "width": 40
      },
      {
        "str": "Observation",
        "transform": [
          1,
          0,
          0,
          1,
          410,
          700
        ],
        "width": 40
      },
      {
        "str": "101",
        "transform": [
          1,
          0,
          0,
          1,
          20,
          680
        ],
        "width": 40
      },
      {
        "str": "Martin Camille",
        "transform": [
          1,
          0,
          0,
          1,
          80,
          680
        ],
        "width": 40
      },
      {
        "str": "6:32",
        "transform": [
          1,
          0,
          0,
          1,
          310,
          680
        ],
        "width": 40
      },
      {
        "str": "Très bien",
        "transform": [
          1,
          0,
          0,
          1,
          410,
          680
        ],
        "width": 40
      },
      {
        "str": "102",
        "transform": [
          1,
          0,
          0,
          1,
          20,
          660
        ],
        "width": 40
      },
      {
        "str": "Bernard Alex",
        "transform": [
          1,
          0,
          0,
          1,
          80,
          660
        ],
        "width": 40
      },
      {
        "str": "5:12",
        "transform": [
          1,
          0,
          0,
          1,
          310,
          660
        ],
        "width": 40
      },
      {
        "str": "Bon travail",
        "transform": [
          1,
          0,
          0,
          1,
          410,
          660
        ],
        "width": 40
      }
    ],
    "expected": [
      [
        "",
        "",
        "Martin Camille",
        null
      ],
      [
        "",
        "",
        "Bernard Alex",
        null
      ]
    ]
  },
  {
    "name": "Fiche de suivi avec en-têtes de date décalés",
    "items": [
      {
        "str": "NOM ET PRÉNOM",
        "transform": [
          1,
          0,
          0,
          1,
          31,
          732
        ],
        "width": 95
      },
      {
        "str": "MARDI",
        "transform": [
          1,
          0,
          0,
          1,
          170,
          739
        ],
        "width": 40
      },
      {
        "str": "24/11/2026",
        "transform": [
          1,
          0,
          0,
          1,
          157,
          728
        ],
        "width": 40
      },
      {
        "str": "MARDI",
        "transform": [
          1,
          0,
          0,
          1,
          222,
          739
        ],
        "width": 40
      },
      {
        "str": "01/12/2026",
        "transform": [
          1,
          0,
          0,
          1,
          209,
          728
        ],
        "width": 40
      },
      {
        "str": "Martin Camille",
        "transform": [
          1,
          0,
          0,
          1,
          31,
          708
        ],
        "width": 40
      },
      {
        "str": "6:32",
        "transform": [
          1,
          0,
          0,
          1,
          167,
          708
        ],
        "width": 40
      },
      {
        "str": "5:12",
        "transform": [
          1,
          0,
          0,
          1,
          219,
          708
        ],
        "width": 40
      },
      {
        "str": "Bernard Alex",
        "transform": [
          1,
          0,
          0,
          1,
          31,
          686
        ],
        "width": 40
      },
      {
        "str": "Excusé",
        "transform": [
          1,
          0,
          0,
          1,
          165,
          686
        ],
        "width": 40
      }
    ],
    "expected": [
      [
        "",
        "",
        "Martin Camille",
        null
      ],
      [
        "",
        "",
        "Bernard Alex",
        null
      ]
    ]
  },
  {
    "name": "Deux groupes côte à côte puis un groupe en dessous",
    "items": [
      {
        "str": "GROUPE 1",
        "transform": [
          1,
          0,
          0,
          1,
          37,
          473
        ],
        "width": 40
      },
      {
        "str": "GROUPE 2",
        "transform": [
          1,
          0,
          0,
          1,
          437,
          473
        ],
        "width": 40
      },
      {
        "str": "ÉLÈVE",
        "transform": [
          1,
          0,
          0,
          1,
          32,
          445
        ],
        "width": 40
      },
      {
        "str": "PLACE",
        "transform": [
          1,
          0,
          0,
          1,
          127,
          445
        ],
        "width": 40
      },
      {
        "str": "COURSE 1",
        "transform": [
          1,
          0,
          0,
          1,
          177,
          453
        ],
        "width": 40
      },
      {
        "str": "ÉLÈVE",
        "transform": [
          1,
          0,
          0,
          1,
          432,
          445
        ],
        "width": 40
      },
      {
        "str": "PLACE",
        "transform": [
          1,
          0,
          0,
          1,
          527,
          445
        ],
        "width": 40
      },
      {
        "str": "Camille Martin",
        "transform": [
          1,
          0,
          0,
          1,
          32,
          416
        ],
        "width": 40
      },
      {
        "str": "Alex Bernard",
        "transform": [
          1,
          0,
          0,
          1,
          432,
          416
        ],
        "width": 40
      },
      {
        "str": "GROUPE 3",
        "transform": [
          1,
          0,
          0,
          1,
          37,
          247
        ],
        "width": 40
      },
      {
        "str": "ÉLÈVE",
        "transform": [
          1,
          0,
          0,
          1,
          32,
          219
        ],
        "width": 40
      },
      {
        "str": "PLACE",
        "transform": [
          1,
          0,
          0,
          1,
          127,
          219
        ],
        "width": 40
      },
      {
        "str": "Lina Dubois",
        "transform": [
          1,
          0,
          0,
          1,
          32,
          188
        ],
        "width": 40
      }
    ],
    "expected": [
      [
        "",
        "",
        "Camille Martin",
        1
      ],
      [
        "",
        "",
        "Alex Bernard",
        2
      ],
      [
        "",
        "",
        "Lina Dubois",
        3
      ]
    ]
  },
  {
    "name": "En-tête nom et prénom éclaté",
    "items": [
      {
        "str": "Nom",
        "transform": [
          1,
          0,
          0,
          1,
          40,
          700
        ],
        "width": 24
      },
      {
        "str": "et",
        "transform": [
          1,
          0,
          0,
          1,
          67,
          700
        ],
        "width": 10
      },
      {
        "str": "Prénom",
        "transform": [
          1,
          0,
          0,
          1,
          80,
          700
        ],
        "width": 36
      },
      {
        "str": "Résultat",
        "transform": [
          1,
          0,
          0,
          1,
          240,
          700
        ],
        "width": 40
      },
      {
        "str": "Martin Camille",
        "transform": [
          1,
          0,
          0,
          1,
          40,
          680
        ],
        "width": 40
      },
      {
        "str": "6:32",
        "transform": [
          1,
          0,
          0,
          1,
          240,
          680
        ],
        "width": 40
      },
      {
        "str": "Durand Alex",
        "transform": [
          1,
          0,
          0,
          1,
          40,
          660
        ],
        "width": 40
      },
      {
        "str": "6:00",
        "transform": [
          1,
          0,
          0,
          1,
          240,
          660
        ],
        "width": 40
      }
    ],
    "expected": [
      [
        "",
        "",
        "Martin Camille",
        null
      ],
      [
        "",
        "",
        "Durand Alex",
        null
      ]
    ]
  },
  {
    "name": "Sans en-tête, noms alignés et résultats numériques",
    "items": [
      {
        "str": "Martin Camille",
        "transform": [
          1,
          0,
          0,
          1,
          70,
          700
        ],
        "width": 40
      },
      {
        "str": "6:00",
        "transform": [
          1,
          0,
          0,
          1,
          300,
          700
        ],
        "width": 40
      },
      {
        "str": "Bernard Alex",
        "transform": [
          1,
          0,
          0,
          1,
          70,
          680
        ],
        "width": 40
      },
      {
        "str": "5:00",
        "transform": [
          1,
          0,
          0,
          1,
          300,
          680
        ],
        "width": 40
      },
      {
        "str": "Dupont Lina",
        "transform": [
          1,
          0,
          0,
          1,
          70,
          660
        ],
        "width": 40
      },
      {
        "str": "7:00",
        "transform": [
          1,
          0,
          0,
          1,
          300,
          660
        ],
        "width": 40
      }
    ],
    "expected": [
      [
        "",
        "",
        "Martin Camille",
        null
      ],
      [
        "",
        "",
        "Bernard Alex",
        null
      ],
      [
        "",
        "",
        "Dupont Lina",
        null
      ]
    ]
  }
];
for(const f of fixtures)test(f.name,()=>assert.deepEqual(readRows(f.items,clean,norm,plausibleName).map(r=>[r.last,r.first,r.full,r.group]),f.expected));
test('Mardis sur la période, congés exclus',()=>assert.deepEqual(schedule('2026-11-24','2027-01-26',2,[{start:'2026-12-19',end:'2027-01-03'}]),['2026-11-24','2026-12-01','2026-12-08','2026-12-15','2027-01-05','2027-01-12','2027-01-19','2027-01-26']));

test('En-tête centré, nom aligné à gauche',()=>{const it=(str,x,y,width=35)=>({str,transform:[1,0,0,1,x,y],width});const items=[it('ID',20,700,20),it('Nom et prénom',135,700,85),it('Résultat',300,700),it('101',20,680,18),it('Camille Martin',65,680,75),it('6:00',300,680),it('102',20,660,18),it('Alex Bernard',65,660,75),it('5:30',300,660)];assert.deepEqual(readRows(items,clean,norm,plausibleName).map(r=>r.full),['Camille Martin','Alex Bernard']);});
test('Les séances planifiées sans résultat ne remplacent pas la dernière séance courue',()=>{const c={students:[{id:'a',group:1},{id:'b',group:2}],sessions:[{date:'2027-01-12',records:{}},{date:'2027-01-05',records:{a:[{status:'ok',seconds:100},{status:'ok',seconds:110},{status:'ok',seconds:120}],b:[{status:'ok',seconds:120},{status:'ok',seconds:130},{status:'ok',seconds:140}]},overrides:{},groupSnapshot:{a:1,b:2}}]};assert.equal(recordedSessions(c)[0].date,'2027-01-05');assert.equal(planGroups(c,2,false,{norm,totalFor,timeText}).latest,'2027-01-05');});

test('Le suivi distingue une saisie incomplète d’une séance non renseignée',()=>{const s={records:{a:[result('ok',100),result('ok',120),result()],b:[result('ok',100),result('dq',null,'blessé'),result()],c:[result('ok',100),result('ok',110),result('ok',120)],d:[result('disp')],e:[result('abs')],f:[result('exc')],g:[result('star')]}};assert.equal(totalFor(s,'a').kind,'incomplete');assert.equal(reportTotalFor(s,'a').text,'Disqualifié');assert.equal(reportTotalFor(s,'b').text,'Disqualifié (blessé)');assert.equal(reportTotalFor(s,'c').text,'5:30');assert.equal(reportTotalFor(s,'d').text,'Dispensé');assert.equal(reportTotalFor(s,'e').text,'ABS');assert.equal(reportTotalFor(s,'f').text,'Excusé');assert.equal(reportTotalFor(s,'g').text,'Disqualifié');assert.equal(reportTotalFor(s,'missing').text,'');assert.equal(reportTotalFor(null,'a').text,'');});

test('Les groupes actuels suivent les séances non commencées, les résultats passés restent intacts',()=>{const c=makeClass('Test');c.students=[student('Camille','Martin',1),student('Alex','Durand',2)];const [a,b]=c.students,old=makeSession(c,'2026-12-01'),draft=makeSession(c,'2026-12-08'),laps=makeSession(c,'2026-12-15');old.records[a.id]=[result('ok',100),result('ok',110),result('ok',120)];laps.records[a.id]=[result('',null,'',1)];c.sessions=[old,draft,laps];a.group=2;b.group=1;syncUnstartedSessions(c);assert.equal(old.groupSnapshot[a.id],1);assert.equal(laps.groupSnapshot[a.id],1);assert.equal(draft.groupSnapshot[a.id],2);assert.equal(prepareSession(c,'2027-01-05').groupSnapshot[a.id],2);assert.equal(groupsForDate(c,'2026-12-01')[0].group,1);assert.equal(groupsForDate(c,'2026-12-08')[0].group,2);assert.equal(sessionHasEntries(laps),true);assert.equal(old.records[a.id][0].seconds,100);});
