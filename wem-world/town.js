'use strict';
// The real town: what each building looks like, how roofs meet, and the landmarks.
// FACTS is keyed by building number. Sources: the public list of listed buildings, OpenStreetMap tags and dated street photographs.
// lv storeys, H wall height, st wall (0 brick, 1 render, 2 timber frame, 3 stone), c colour, sl slate roof, wt window type, sf shopfront colours,
// fg front gables, gs their style, dm dormers, q corner stones, bd bands, par parapet, por porch, bow bow windows, sd gable end style, rd gable to the road, fr street faced
const FACTS = {
  '0': {rc:'#4b4f55',lv:1,st:0,c:'#8c4a37',H:3.7,pit:0.36,hip:1,wt:5,ch:0,sl:0,coop:1,nosign:1,rg:[[160.71,54.99,179.31,110.47,12.9,0.36,3.7,1,1],[181.09,97.53,187.42,116.41,7.15,0.36,3.7,0,1],[145.32,74.71,161.45,69.3,5,0.36,3.7,1,0]],box:[[147.7,65.25,161.8,72.9,4.85,0.5,3.7]]},
  '1': {lv:1,flat:1,st:0,c:'#7d4f40',wt:6,H:4.8},
  '3': {lv:1,st:0,sl:0,hip:0,wt:7,c:'#a2432f',H:4.4,fg:2,gs:0,q:1,pit:1.0,fr:'Aston Street'},
  '4': {lv:2,st:0,sl:1,hip:1,wt:1,por:1,H:7},
  '5': {lv:1,st:0,c:'#6a4a40',rc:'#8c8a84',wt:0,H:2.8,pit:0.25,ch:0},
  '6': {lv:2,st:0,c:'#ab5a42',sl:1,wt:0,H:5.2,pit:0.62,ch:0},
  '7': {lv:1,st:3,sl:1,hip:0,wt:4,c:'#a39b8d',H:6.2,pit:0.42,ch:0,church:1},
  '8': {lv:1,st:0,c:'#a04a34',H:3.2,pit:0.5,wt:0,hip:1,ch:0},
  '11': {lv:1,st:0,c:'#96503c',rc:'#7d8286',wt:6,H:4.2,pit:0.45,ch:0},
  '12': {lv:2,st:0,c:'#a85a41',sl:1,wt:0,H:6,pit:0.62,hip:1,ch:0},
  '14': {nosign:1,fd:[.978,-.21],ch:0,lv:2,st:1,sl:1,hip:1,wt:1,bd:1,c:'#ebe3cc',H:6.6,rg:[[93.4,-472.2,115.8,-472.6,8,0.55,6.6,1,1]]},
  '86': {lv:1,st:0,c:'#a04a34',H:3.2,pit:0.42,wt:0,ch:0},
  '87': {lv:1,st:0,H:3.6,pit:0.3,wt:0,ch:0},
  '88': {lv:1,st:0,c:'#a04a34',H:3,pit:0.9,wt:0,ch:0},
  '158': {lv:2,st:0,c:'#ad3f2c',sl:0,rc:'#8a4b3b',hip:1,wt:1,H:6.6,q:1,bd:1,por:1},
  '177': {lv:2,st:0,sl:1,hip:1,wt:1,H:5.8,c:'#a04a34'},
  '180': {fr:'High Street',lv:2,st:1,c:'#e4e2da',flat:1,par:1,wt:1,sf:[5,5],H:7.2},
  '190': {lv:2,st:0,c:'#b04c30',H:7,pit:0.55,wt:4,ch:0,hall:1,nosign:1,fr:'High Street',box:[[-1.35,10.9,-14.2,-22,5.4,0.92,7.4]],sl:1,bd:1},
  '217': {fr:'High Street',lv:3,st:0,c:'#a04a34',sf:[0,0],wt:1,H:9.4,hip:1},
  '221': {fr:'High Street',lv:2,st:0,c:'#7d6a5c',sf:[2,2],fg:2,gs:2,H:5.4},
  '224': {lv:3,st:1,sl:1,hip:0,wt:1,q:1,por:1,bd:1,fr:'High Street',c:'#eceae3',H:9.4},
  '232': {lv:1,st:0,c:'#8f4d3b',rc:'#6d7276',wt:6,H:4.4,pit:0.5,ch:0},
  '243': {lv:2,st:1,sl:1,hip:1,wt:1,por:1,bd:1},
  '244': {lv:3,st:0,sl:0,hip:0,wt:1,par:1,por:1,H:12,c:'#a04a34'},
  '249': {canopy:'#e9ecef',H:4.8},
  '250': {lv:2,st:0,c:'#eceae3',sl:1,hip:0,wt:1,fr:'High Street',fd:[-.39,-.92],sf:[3]},
  '251': {fr:'High Street',lv:2,flat:1,st:1,c:'#ddd6c4',c2:'#4a4038',wt:6,H:7},
  '252': {fr:'High Street',lv:2,st:0,c:'#a04a34',sf:[3,2],fg:2,gs:2,wt:1},
  '254': {fr:'High Street',lv:2,st:0,wt:1},
  '256': {lv:2,st:0,c:'#9a4d39',c2:'#eceae3',sf:[2,4,3,10,5],wt:0,H:5.8,pit:0.5,sl:0},
  '257': {lv:1,flat:1,st:0,c:'#a04a34',H:3.9,wt:6},
  '258.0': {lv:3,st:0,wt:1,sl:1,H:8.8,fr:'Noble Street',c:'#a04a34'},
  '258': {fr:'Noble Street'},
  '258.1': {lv:3,st:0,wt:2,sl:1,H:8.4,fr:'Noble Street',c:'#92503c'},
  '266': {lv:1,st:0,c:'#92503c',sl:1,wt:6,H:2.6,ch:0},
  '271': {lv:1,st:0,c:'#a2563f',rc:'#8794a0',wt:6,H:4,pit:0.3,ch:0},
  '301': {fr:'Noble Street',lv:2,st:0,c:'#ddd5c5',wt:1,sf:[2,2],H:6},
  '303.0': {lv:2,st:0,wt:1,sl:1,H:6,bd:1,fr:'Noble Street'},
  '303': {fr:'Noble Street'},
  '303.1': {lv:2,st:1,c:'#e6dcc2',wt:1,sl:1,H:5.8,fr:'Noble Street'},
  '304': {lv:2,st:1,sl:0,hip:0,wt:1,fr:'Noble Street',c:'#9a3a2c',H:5.4},
  '305': {lv:3,st:0,sl:1,hip:0,wt:1,fr:'Noble Street',H:8.6,c:'#92503c'},
  '306': {lv:2,st:0,sl:0,hip:1,wt:1,q:1,fr:'Noble Street',c:'#a04a34',H:7.4,ped:1},
  '307': {lv:1,flat:1,st:1,c:'#b9bcbd',H:4.2,wt:6},
  '308': {lv:3,st:0,c:'#9a8069',wt:0,H:8,pit:0.3,ch:0},
  '311': {lv:2,st:0,sl:1,hip:0,wt:1,bd:1,fr:'Noble Street'},
  '312': {lv:1,flat:1,st:1,c:'#f1f1ee',wt:6,H:4.4},
  '313': {lv:1,st:1,c:'#f0f0ec',wt:6,H:4.4,pit:0.32,ch:0,rc:'#77797b'},
  '314': {fr:'High Street',lv:2,st:0,c:'#a04a34',wt:1,H:7.4,bd:1,q:1,hip:1},
  '315': {lv:3,st:0,sl:1,hip:0,wt:1,fr:'High Street',sf:[10,10]},
  '316': {fr:'High Street',lv:3,st:1,c:'#eceae3',sf:[7],wt:1,H:8.2},
  '317': {fr:'High Street',lv:1,st:0,c:'#eceae3',H:3.6,sf:[3]},
  '318': {lv:3,st:1,sl:1,hip:0,wt:1,q:1,fr:'High Street',c:'#e6dcc2',sf:[0,0]},
  '319': {lv:3,st:0,sl:0,hip:0,wt:1,fr:'Chapel Street',c:'#96503a',H:8.6},
  '321': {lv:1,st:2,sl:0,hip:0,wt:2,fr:'Noble Street',H:3.9,fg:1},
  '322': {fr:'High Street',lv:2,st:0,c:'#a04a34',sf:[6],flat:1,wt:1,H:7,par:1},
  '323': {lv:3,st:0,sl:0,hip:0,wt:1,fr:'High Street',c:'#92503c',sf:[2,2,2],H:9},
  '325.0': {lv:2,st:0,c:'#a2432f',wt:4,H:5.6,pit:1.15,sl:1,rd:1,fr:'Noble Street',ch:0},
  '325': {fr:'Noble Street'},
  '325.1': {lv:2,st:0,c:'#eceae3',wt:1,H:5.4,dm:2,fr:'Noble Street'},
  '325.2': {lv:2,st:0,wt:1,H:5.6,sl:1,fr:'Noble Street'},
  '326': {fr:'High Street',lv:3,st:0,c:'#6e4a3c',sf:[9,0],wt:1,H:8.8},
  '328': {lv:2,st:1,sl:0,hip:1,wt:1,par:1,fr:'High Street',c:'#e6dcc2',sf:[3],H:6.6},
  '330': {lv:3,st:0,c:'#96503a',sl:1,wt:2,H:9,ch:0},
  '331': {fr:'High Street',lv:3,st:0,c:'#8d5d48',sf:[0,0],wt:1,H:8.6},
  '332': {lv:3,st:0,sl:1,hip:0,wt:1,par:1,fr:'High Street',H:9.6,c:'#7e4637'},
  '333': {fr:'High Street',lv:2,st:0,c:'#8f5139',sf:[12],wt:4},
  '334': {lv:2,st:0,sl:1,hip:0,wt:2,fr:'Noble Street',H:5,c:'#92503c',sd:2},
  '336': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '337': {fr:'Noble Street',lv:2,st:0,c:'#a4583f',wt:0,H:5},
  '338.0': {lv:2,st:1,c:'#eceae3',wt:1,H:5.4,rd:1,fr:'Noble Street',sf:[5]},
  '338': {fr:'Noble Street'},
  '338.1': {lv:3,st:0,wt:1,H:8.4,fr:'Noble Street'},
  '340': {lv:2,st:0,sl:0,hip:0,wt:1,fr:'Noble Street',c:'#92503c',H:6},
  '343': {lv:3,st:1,sl:0,hip:0,wt:1,par:1,bd:1,fr:'Noble Street',c:'#cfc8b6',H:9},
  '344': {fr:'Noble Street',lv:2,st:0,wt:2,H:5},
  '345': {fr:'High Street',lv:1,st:0,c:'#a04a34',H:3.2,sf:[1],pit:1.0},
  '346': {lv:2,st:1,sl:0,hip:0,wt:2,c:'#e6dcc2',fg:2,H:5.2},
  '347.0': {lv:3,st:0,c:'#a04a34',sf:[9],fg:2,gs:2,wt:1,H:8.2,fr:'High Street'},
  '347': {fr:'High Street'},
  '347.1': {lv:3,st:1,c:'#ece2cb',sf:[8],fg:1,gs:1,wt:1,H:9.2,fr:'High Street',q:1},
  '348': {lv:3,st:0,c:'#eceae3',sl:0,hip:0,wt:1,fr:'High Street',sf:[3,3],H:8.6},
  '349': {lv:3,st:1,sl:1,hip:0,wt:1,por:1,fr:'High Street',c:'#e6dcc2',H:8.6,q:1},
  '350': {lv:3,st:1,sl:0,hip:0,wt:1,q:1,fr:'High Street',c:'#d8d6cc',sf:[3]},
  '351': {lv:3,st:0,sl:0,hip:0,wt:1,par:1,fr:'High Street',c:'#92503c',sf:[2],H:9},
  '356': {lv:2,st:0,c:'#92503c',wt:1},
  '357': {lv:2,st:0,c:'#eceae3',sl:0,hip:0,wt:2,q:1,bd:1},
  '359': {lv:2,st:0,c:'#eceae3',sl:0,hip:1,wt:2,q:1,bd:1,fr:'Noble Street',H:5.8},
  '360': {fr:'High Street',lv:3,st:0,c:'#94523d',sf:[3,1],wt:1,H:8.4},
  '369': {fr:'High Street',lv:3,st:0,c:'#8d5d48',sf:[7],wt:1},
  '370': {lv:3,st:2,sl:0,hip:0,wt:2,fr:'High Street',sf:[3],H:8.6},
  '371': {lv:2,st:0,sl:1,hip:1,wt:1,q:1,bd:1,fr:'High Street',H:8.2,arc:1,c:'#a04a34'},
  '372': {lv:2,st:0,sl:0,hip:0,wt:1,fr:'High Street',sd:2,c:'#92503c',H:5.8},
  '373': {fr:'High Street',lv:2,st:0,c:'#92503c',sf:[2],wt:1},
  '374': {lv:3,st:3,sl:1,hip:1,wt:1,fr:'High Street',c:'#a7a196',H:9.6,por:1},
  '376': {lv:2,st:0,sl:1,hip:0,wt:1,fr:'High Street',sf:[2]},
  '377': {fr:'High Street',lv:2,st:0,wt:1,sf:[5]},
  '378': {lv:1,flat:1,st:0,c:'#7d4f40',wt:6,H:2.7},
  '384': {lv:3,st:0,c:'#b3502f',rc:'#55575b',wt:0,H:8.2,pit:0.75,fg:2,gs:0,bd:1,ch:0},
  '385': {lv:3,st:0,c:'#b3502f',rc:'#55575b',wt:0,H:8.2,pit:0.75,fg:2,gs:0,bd:1,ch:0},
  '391': {bay:1,nosign:1},
  '392': {lv:2,st:1,c:'#efe9d8',sl:1,wt:2,H:5.4,hip:0},
  '395': {lv:1,st:0,c:'#a2563f',sl:1,wt:1,H:4.4,pit:0.85,bd:1},
  '396': {lv:3,st:0,sl:1,hip:0,wt:1,fr:'High Street',sf:[0,3],H:8.8,c:'#96503a'},
  '397': {lv:2,st:0,c:'#a2432f',fg:2,gs:2,wt:1,H:5.8,fr:'High Street',rc:'#6a4238'},
  '408': {lv:2,flat:1,st:1,c:'#46332c',wt:6,H:6.4},
  '409': {lv:2,st:0,c:'#a4503a',wt:1,H:8.2,pit:0.8,sl:0,rc:'#5b463c',bd:1,ch:0,rg:[[-311.2,8.6,-325.4,30,7.4,0.5,8.2],[-307.8,13.2,-324.6,2.6,2.9,1,8.2],[-317.85,29.85,-331,21.5,2.9,1,8.2]]},
  '417': {lv:1,st:1,c:'#eceae3',H:4.6,wt:6},
  '418': {lv:2,st:0,sl:1,hip:0,wt:4,fr:'Chapel Street',c:'#8e4a36',fst:3,H:6.8,pit:0.95,rd:1,por:1,ch:0,nosign:1,rg:[[-1.2,78.2,14.7,75.2,7.1,.95,6.8,0,0,.4,1.1,.6],[-6,78.6,-1.2,77.7,2.4,.95,5.6,0,0,.4,.6,.9]]},
  '419': {lv:2,st:0,c:'#eceae3',sl:0,hip:0,wt:1,fr:'Chapel Street',sd:2,H:5},
  '421': {fr:'Chapel Street',lv:2,st:1,c:'#eceae3',wt:1,H:6.4},
  '424': {lv:3,st:0,sl:1,hip:0,wt:1,bd:1,fr:'High Street',sf:[1,1],H:8.8},
  '425': {lv:3,st:0,sl:1,hip:0,wt:1,fr:'High Street',sf:[3,2],H:8.8},
  '426': {lv:3,st:0,sl:1,hip:1,wt:1,fr:'High Street',sf:[5],H:8.8},
  '427': {fr:'High Street',lv:2,st:0,sf:[1],wt:1},
  '428': {lv:3,st:0,c:'#eceae3',sl:0,hip:0,wt:1,q:1,fr:'High Street',sf:[8],H:8.4},
  '429': {fr:'High Street',lv:3,st:0,c:'#a04a34',sf:[14],fg:2,gs:1,wt:1,H:8.4},
  '433': {fr:'High Street',lv:2,st:0,c:'#eceae3',sf:[3],wt:1},
  '435': {lv:2,st:0,c:'#eceae3',sl:0,hip:0,wt:2,fr:'High Street',sf:[5]},
  '436': {fr:'High Street',lv:2,st:1,c:'#eceae3',sf:[1],dm:1,wt:1},
  '438': {fr:'High Street',lv:2,st:0,c:'#96543e',sf:[0,7,8],dm:2,wt:1},
  '441': {lv:2,st:0,sl:0,hip:0,wt:1,sf:[5],H:5},
  '443': {lv:1,st:0,c:'#a2432f',H:5.6,pit:1.0,wt:4,sl:1,ch:0},
  '448': {lv:1,st:0,c:'#a2563f',rc:'#5d6f64',rd:1,sf:[1],H:2.9,pit:0.55,ch:0,fr:'Aston Street'},
  '452': {fr:'High Street',lv:2,st:0,wt:1,sf:[8]},
  '453': {fr:'High Street',lv:2,st:0,wt:1,sf:[1]},
  '454': {fr:'Chapel Street',lv:1,st:0,H:3.6,pit:0.45,wt:0},
  '456': {lv:2,st:1,c:'#eceae3',wt:0,H:5.4,dm:3},
  '457': {own:1,lv:2,st:1,c:'#e9e2cf',sf:[13],H:5.8,sl:1},
  '458': {lv:2,st:1,c:'#efece4',fg:1,gs:1,wt:0,H:4.9},
  '482': {lv:1,st:0,c:'#a04a34',H:5.6,pit:0.22,wt:0,ch:0,sf:[11,0]},
  '494': {shed:1,c:'#46564f',H:5.4},
  '496': {lv:1,st:2,sl:1,wt:2,H:2.9,dm:2},
  '498': {canopy:'#b3272d',H:5.2},
  '499': {shed:1,c:'#cbc5a4',H:5.4},
  '500': {lv:1,flat:1,st:1,c:'#e9e7e0',wt:6,H:3.4},
  '516': {lv:1,st:0,c:'#a53c2a',sl:0,rc:'#6c4438',wt:4,H:3.2,pit:1.05,rd:1,ch:0},
  '539': {lv:1,st:1,c:'#bcb9af',sl:1,wt:6,H:2.9,pit:0.4,ch:0},
  '619': {lv:1,st:1,c:'#3c2e28',rc:'#66746a',wt:6,H:2.6,pit:0.35,ch:0},
  '630': {lv:2,st:0,c:'#b5553a',sl:1,hip:1,wt:1,H:6.2,q:1,por:1},
  '638': {lv:1,st:0,c:'#a8432f',rc:'#77614c',wt:6,H:2.6,pit:0.5,hip:1,ch:0},
  '845': {lv:2,H:6,st:0,c:'#a8442f',sl:1,hip:1,wt:1,por:1},
  '853': {lv:2,st:1,sl:1,hip:1,wt:1,por:1,bd:1},
  '880': {lv:2,st:0,sl:1,hip:1,wt:1,por:1},
  '898': {lv:2,st:1,sl:1,hip:0,wt:2,fr:'Chapel Street',c:'#e6e2d6',H:4.8},
  '899': {fr:'Chapel Street',lv:2,st:1,c:'#eceae3',wt:0,H:5},
  '902': {lv:3,st:0,sl:0,hip:0,wt:1,bd:1,fr:'Chapel Street',c:'#8f4d39',H:8.4},
  '903': {fr:'Chapel Street',lv:1,st:0,c:'#8e4a36',wt:4,H:4.8,sl:1},
  '905': {fr:'Noble Street',lv:2,st:1,c:'#e8dfae',wt:2,H:4.8},
  '906': {lv:3,st:0,sl:1,hip:1,wt:1,H:9.2,c:'#a04a34'},
  '939': {lv:1,st:2,sl:1,wt:2,H:3.1,ch:0},
  '956': {lv:2,st:0,c:'#8e4a36',sl:1,wt:2,H:6.8,pit:0.85,ch:0},
  '976': {lv:2,st:0,c:'#97452f',bd:1,wt:0,H:5.1,sl:0,rc:'#54443e'},
  '991': {lv:2,st:1,sl:1,hip:1,wt:1,por:1,bd:1},
  '1028': {lv:3,st:0,c:'#a2563f',wt:1,H:8.2},
  '1043': {lv:3,st:0,sl:1,hip:0,wt:1,fr:'High Street',H:8.8},
  '1060': {lv:3,st:0,sl:0,hip:0,wt:2,sd:2,c:'#a04a34',H:8.4},
  '1155': {lv:2,st:2,sl:1,hip:0,wt:2},
  '1183': {lv:4,st:0,sl:1,hip:1,wt:1,H:11.5,c:'#96503a'},
  '1204': {lv:1,st:0,c:'#a2563f',H:4.4,rd:1,wt:4,ch:0,pit:0.6},
  '1207': {lv:2,st:0,sl:1,hip:0,wt:2,fr:'Chapel Street',H:5.4,c:'#92503c'},
  '1216': {fr:'Chapel Street',lv:2,st:0,c:'#92503c',wt:2,H:5.2},
  '1224': {lv:2,st:0,sl:1,hip:1,wt:2,fr:'Chapel Street',H:5.4,c:'#97513b'},
  '1229': {lv:2,st:0,sl:0,hip:0,wt:1,fr:'Chapel Street',H:5.4,c:'#97513b'},
  '1230': {fr:'Chapel Street',lv:2,st:0,c:'#8b4d3a',wt:2,H:5.6},
  '1232': {fr:'Chapel Street',lv:2,st:0,wt:1,H:5.4,c:'#92503c'},
  '1233': {fr:'Chapel Street',lv:2,st:0,wt:1,H:5.4},
  '1237': {lv:3,st:0,sl:0,hip:1,wt:1,fr:'Chapel Street',c:'#92503c',H:8.2},
  '1325': {lv:3,st:1,c:'#efece2',rc:'#5b4a42',wt:0,H:7.8,pit:0.6,ch:1},
  '1335': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '1336': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '1339': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '1340': {lv:1,st:0,c:'#aeb6ba',rc:'#7f8386',wt:6,H:6.4,pit:0.3,ch:0,shed:1},
  '1343': {lv:3,st:0,c:'#9a8069',wt:0,H:8,pit:0.3,ch:0},
  '1346': {lv:3,st:0,sl:0,hip:0,wt:2,fr:'Noble Street',H:8.4},
  '1348': {lv:1,st:0,c:'#a2563f',sl:1,hip:0,wt:1,fr:'Noble Street',H:4,pit:0.8,ch:0},
  '1352': {fr:'Noble Street',lv:2,st:0,c:'#eceae3',wt:2,H:5},
  '1353': {fr:'Noble Street',lv:2,st:0,c:'#eceae3',wt:2,H:5},
  '1356': {lv:2,st:0,sl:0,hip:1,wt:1,fr:'Noble Street',c:'#a04a34'},
  '1358': {lv:3,st:0,sl:1,hip:0,wt:2,fr:'Noble Street',c:'#a2432f',H:8.4},
  '1388': {lv:1,dm:1,st:2,sl:0,hip:0,wt:1,fr:'High Street',H:3.4},
  '1391': {lv:3,st:1,c:'#d8d3c6',sl:0,hip:0,wt:1,fr:'High Street',H:8.4},
  '1393': {fr:'High Street',lv:3,st:1,c:'#e6dcc2',wt:1,H:8},
  '1400': {lv:3,st:1,sl:0,hip:0,wt:1,fr:'High Street',c:'#eceae3',H:8,sf:[5]},
  '1654': {lv:2,st:1,c:'#eee6d2',sl:1,hip:1,wt:1,H:6.4,por:1},
  '1668': {lv:1,dm:1,st:1,sl:0,hip:0,wt:2},
  '1718': {lv:2,st:2,sl:0,hip:0,wt:1,por:1,H:5.4,fg:1},
  '2030': {fr:'High Street',lv:3,st:1,c:'#eceae3',sf:[3],wt:1,H:8.4},
  '2093': {lv:2,st:2,c:'#eceae3',sl:0,wt:2,H:5.2,fg:2,gs:2},
  '2105': {lv:2,st:2,c:'#eceae3',sl:0,wt:2,H:5.4,fg:2,gs:2,ch:2},
  '2106': {lv:2,st:2,sl:0,wt:2,H:5.1},
  '2296': {lv:2,st:1,c:'#eceae3',sl:1,wt:2,H:5},
  '2297': {lv:2,st:1,c:'#c9bf9c',sl:1,wt:2,H:5},
  '2298': {lv:2,st:1,c:'#a3a09a',sl:1,wt:2,H:5},
  '2299': {lv:2,st:1,c:'#dfc678',sl:1,wt:2,H:5},
  '2301': {lv:2,st:1,c:'#d9d5c8',sl:1,wt:2,H:5},
  '2302': {lv:2,st:1,c:'#d9d5c8',sl:1,wt:2,H:5},
  '2323': {lv:3,st:0,c:'#9a3f30',wt:0,H:7.8,pit:0.3,ch:0},
  '2330': {lv:1,st:2,sl:0,wt:2,H:3,por:1,dm:2},
  '2336': {lv:2,st:0,c:'#92503c',sl:0,wt:2,H:5.4,bd:1},
  '2345': {lv:2,st:1,c:'#eee6d2',sl:0,wt:2,H:5},
  '2351': {lv:2,st:2,sl:0,wt:2,H:4.9,por:1},
  '2371': {lv:1,st:1,c:'#eee6d2',sl:0,wt:2,H:3,dm:2},
  '2406': {lv:2,st:0,c:'#97452f',bd:1,wt:0,H:5.1,sl:0,rc:'#54443e'},
  '2590': {lv:1,st:2,sl:0,hip:0,wt:2,fr:'High Street',H:3.9,fg:2,por:1},
  '2591': {lv:3,st:0,sl:1,hip:0,wt:1,par:1,por:1,fr:'High Street',c:'#a04a34',H:9.8,bowr:1},
  '2600': {lv:2,st:0,c:'#8d5a48',fg:1,gs:0,wt:1,H:5.2,sl:0},
  '2601': {lv:2,st:0,c:'#8d5a48',fg:1,gs:0,wt:1,H:5.2,sl:0},
  '2602': {lv:2,st:0,c:'#8d5a48',fg:1,gs:0,wt:1,H:5.2,sl:0},
  '2603': {lv:2,st:0,c:'#8d5a48',fg:1,gs:0,wt:1,H:5.2,sl:0},
  '2604': {lv:2,st:0,c:'#8d5a48',fg:1,gs:0,wt:1,H:5.2,sl:0},
  '2606': {lv:3,st:0,c:'#8b4d3a',wt:1,H:8.4},
  '2607': {lv:2,st:0,c:'#a8432f',fg:1,gs:0,wt:1,H:5.6},
  '2608': {lv:2,st:0,c:'#a8432f',fg:1,gs:0,wt:1,H:5.6},
  '2611': {fr:'High Street',lv:2,st:0,wt:1,sf:[5]},
  '2612': {lv:2,st:0,c:'#eceae3',sl:1,hip:0,wt:1,q:1,dm:3,bd:1,fr:'High Street',H:6},
  '2749': {lv:2,st:1,sl:0,hip:0,wt:1,fr:'Chapel Street',c:'#e6dcc2',H:5.8,bowr:1,por:1},
  '2750': {fr:'Chapel Street',lv:2,st:0,wt:2,H:5},
  '2752': {fr:'Chapel Street',lv:2,st:0,wt:2,c:'#92503c',H:5},
  '2754': {lv:2,st:1,sl:1,hip:1,wt:1,q:1,por:1,bd:1},
  '2757': {lv:2,st:2,sl:0,hip:0,wt:2,fr:'Chapel Street',H:4.8},
  '2758': {fr:'Chapel Street',lv:2,st:2,wt:2,H:4.8},
  '2765': {fr:'Chapel Street',lv:2,st:0,c:'#97513b',wt:2,H:5.1},
  '2766': {fr:'Chapel Street',lv:2,st:0,c:'#97513b',wt:2,H:5.1},
  '2767': {fr:'Chapel Street',lv:2,st:0,c:'#97513b',wt:2,H:5.1},
  '2768': {fr:'Chapel Street',lv:2,st:1,c:'#e6dcc2',wt:2,H:5.2},
  '2773': {fr:'High Street',lv:2,st:0,sf:[3],wt:1},
  '2775': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '2776': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '2777': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '2778': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '2779': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '2844': {bay:1,nosign:1},
  '2851': {lv:1,st:2,sl:0,wt:2,H:2.9,dm:2},
  '2906': {lv:1,st:0,c:'#8f4d3b',rc:'#7f8386',wt:6,H:4.6,pit:0.3,ch:0},
  '2391': {lv:1,st:0,c:'#a2583c',rc:'#8d8f90',wt:6,ch:0},
  '3275': {lv:2,st:1,c:'#e9e6de',rc:'#94483a',wt:0,ch:2},
  '1361': {lv:2,st:1,c:'#e9e6de',rc:'#94483a',wt:0,ch:2},
  '3010': {shed:1,c:'#7f8b8e',H:5},
  '3086': {lv:2,st:0,c:'#a2432f',sf:[5],wt:1,fg:1,gs:2},
  '3087': {lv:2,st:0,c:'#a2432f',sf:[9],wt:1,dm:1},
  '3088': {lv:2,st:0,c:'#a2432f',sf:[9],wt:1,dm:1},
  '3192': {lv:1,flat:1,st:1,c:'#e6e6e0',wt:6,H:3.2}
};
const SPLIT = {347:[0.45],303:[0.62],258:[0.3],325:[0.3,0.5],338:[0.35]}; // one outline on the map, several real houses: where to divide the front
const SHOP = ['#2c3d58', '#2f4640', '#5a2f37', '#2a2b2e', '#d0c7b0', '#d2d2cc', '#86aab8', '#5c4a68', '#87413a', '#c4ad52', '#4b8280', '#7a7e80', '#4b3341', '#74993f', '#5f4835', '#8d9f8a'];
const OLD = /^(High|Noble|Chapel|Aston|New|Mill|Leek|Market|Crown|Barnard) Street$|^(Station|Drawwell|Park|Mill)/;
// The estates: what is usual on each street, from photographs of it. c brick, r roof tile, b share of bungalows among the detached houses, H and d chalet eaves and dormers,
// v Victorian or Edwardian (sashes, chimneys), g share with a front gable, gs its style, t share rendered, bd brick bands, w only west of this, ch chimneys
const COUNCIL = { c: ['#a85a46', '#a05241'], r: ['#5c4840', '#544540'], ch: 1, t: 0 }, NEW1 = { c: ['#b2583a', '#a94c34', '#b9683f'], r: ['#4f5257', '#66504a'], ch: 0, t: .14, g: .4 }, BUNG = { c: ['#a9735a', '#b08a68'], r: ['#6b5649', '#5f4d44'], b: 1, g: .5, ch: 0, t: 0 };
const TERR = { c: ['#a03f2d', '#96432f'], v: 1, sl: 1, wt: 1, ch: 2, t: .06, bow: 1 };
// No photograph of these: the age of the houses is judged from the slope of their roofs and how many have chimneys, both measured from the air
const S50 = { c: ['#9f5540', '#a4604a'], r: ['#5c4840', '#5a453b'], t: .15 }, S65 = { c: ['#a9735a', '#b08a68', '#a06a52'], r: ['#6b5649', '#5f4d44'], t: 0 }, S80 = { c: ['#a2543e', '#a8604a', '#96503d'], r: ['#5c4840', '#4f4541', '#66504a'], t: .06 };
const STREETS = { 'The Grove': COUNCIL, 'Lowe Hill Gardens': COUNCIL, 'Lowe Hill Road': COUNCIL, 'Cordwell Park': COUNCIL, 'Aston Road': COUNCIL, 'Eckford Park': { ...COUNCIL, c: ['#a95a43', '#a05241'], b: .3 },
  'Pyms Road': { ...BUNG, w: -250 }, 'Bailey Close': BUNG, 'Hawkstone Drive': BUNG, 'Barnfield Avenue': BUNG, 'Lacon Drive': BUNG, 'Wemsbrook Drive': { ...BUNG, c: ['#a4644a', '#b08a68'] }, 'Foxleigh Drive': { ...BUNG, c: ['#a4573f'], g: 1 }, 'Foxleigh Grove': { ...BUNG, c: ['#a4573f'], b: .7 }, 'Trentham Road': { ...BUNG, c: ['#93503d', '#9d5a44'], b: .8, r: ['#55453e'] }, 'Hazlitt Place': { ...BUNG, c: ['#a2543e', '#ded8c8'], b: .75 },
  'Bowens Field': { c: ['#a3442f'], r: ['#6b5548'], H: 3.5, d: 1, ch: 1, t: 0 }, 'Crabtree Lane': { c: ['#8f5444'], r: ['#4f4541'], ch: 1, t: 0, g: 0 }, 'Trentham Close': { c: ['#a4503a'], r: ['#6b5548'], ch: 0, t: 0 }, 'The Paddock': { c: ['#a8452f'], r: ['#6b5548'], ch: 0, t: 0, g: .3 }, 'Sycamore Drive': { c: ['#b03a26'], r: ['#66483d'], ch: 1, t: 0 },
  'Fismes Way': { c: ['#8f4d3d'], r: ['#4f423d'], ch: 1, t: 0, g: 1, gs: 2 }, 'Fimes Way': { c: ['#8f4d3d'], r: ['#4f423d'], ch: 1, t: 0, g: 1, gs: 2 }, 'Bazeley Way': { c: ['#94412f'], r: ['#4d4441'], ch: 1, t: 0 }, 'Fothergill Way': { c: ['#a8553c'], r: ['#5c4840'], ch: 0, t: 0 }, 'Orchard Way': { c: ['#a4503a'], r: ['#58565c'], ch: 0, t: 0, g: .3 },
  'Oakley Meadow': { ...NEW1, c: ['#b2583a', '#a94c34', '#b5804f'], r: ['#5a4a42', '#4f5257'] }, 'Isherwoods Way': { ...NEW1, t: .3 }, 'Willmott Meadow': NEW1,
  'Mill Street': TERR, 'Tilley Terrace': { ...TERR, c: ['#a8452f', '#9c4230'], t: 0, rc: 0 }, 'Station Road': { ...TERR, bd: 1, t: .12 }, 'New Street': TERR, 'Wemsbrook Road': TERR, 'Aston Street': { c: ['#96482f', '#92503c'], v: 1, wt: 2, ch: 2, t: .1 }, 'Barnard Street': { c: ['#a04630'], v: 1, wt: 2, ch: 1, t: 0 } ,
  'Arden Close': { ...S80, ch: 1 }, 'Ash Grove': { ...COUNCIL, ch: 0 }, 'Aston Court': { ...NEW1, ch: 1 }, 'Bankhouse Lane': { ...S50, ch: 1 },
  'Barleyfields': { ...S80, ch: 0 }, 'Bellstone Terrace': { ...COUNCIL, ch: 1 }, 'Blakes Meadow': { ...S80, ch: 0 }, 'Brook Drive': { ...S65, ch: 0 },
  'Butler Road': { ...S65, ch: 0 }, 'Castle Court': { ...NEW1, ch: 0 }, 'Cedar Close': { ...S80, ch: 1 }, 'Cedar Grove': { ...S50, ch: 1 },
  'Chapel Lane': { ...S80, ch: 1 }, 'Cherry Close': { ...S80, ch: 1 }, 'Churchill Drive': { ...S65, ch: 0 }, 'Creamore Corner': { ...COUNCIL, ch: 1 },
  'Davies Drive': { ...S65, ch: 0 }, 'Dickins Meadow': { ...NEW1, ch: 1 }, 'Ellesmere Road': { ...COUNCIL, ch: 1 }, 'Fir Tree Lane': { ...S50, ch: 1 },
  'Foxleigh Close': { ...S80, ch: 1 }, 'Foxleigh Crescent': { ...S80, ch: 0 }, 'Garbett Close': { ...S80, ch: 0 }, 'Greenacres': { ...S80, ch: 0 },
  'Grove End Court': { ...NEW1, ch: 0 }, 'Guttery Close': { ...NEW1, ch: 0 }, 'Harris Croft': { ...NEW1, ch: 1 }, 'Kynaston Drive': { ...S80, ch: 0 },
  'Landona Cottages': { ...COUNCIL, ch: 1 }, 'Love Lane': { ...S50, ch: 1 }, 'Marlcroft': { ...S50, ch: 1 }, 'Marne Close': { ...S80, ch: 0 },
  'Maypole Court': { ...NEW1, ch: 1 }, 'Meadow Close': { ...S65, ch: 0 }, 'Meadow View Court': { ...NEW1, ch: 1 }, 'Oak Avenue': { ...COUNCIL, ch: 0 },
  'Pantulf Road': { ...S80, ch: 0 }, 'Prince William Court': { ...S65, ch: 0 }, 'Queensway': { ...COUNCIL, ch: 0 }, 'Ranford Way': { ...S80, ch: 0 },
  'Roden Grove': { ...S50, ch: 1 }, 'Rosemarie Court': { ...S80, ch: 1 }, 'Round Meadow': { ...NEW1, ch: 0 }, 'Shrubbery Gardens': { ...NEW1, ch: 1 },
  'Sisters Field': { ...NEW1, ch: 1 }, 'Somerset Way': { ...S65, ch: 1 }, 'Soulton Crescent': { ...S65, ch: 0 }, 'Soulton Road': { ...S50, ch: 1 },
  'Stall Meadow': { ...S80, ch: 0 }, 'Summerfield Road': { ...COUNCIL, ch: 1 }, 'Sungrove': { ...S80, ch: 1 }, 'Swain Close': { ...NEW1, ch: 1 },
  'Tannery Court': { ...NEW1, ch: 0 }, 'The Plantation': { ...S50, ch: 1 }, 'Three Gates': { ...S65, ch: 0 }, 'Tilley Road': { ...S50, ch: 1 },
  'Wellgate': { ...S80, ch: 1 }, 'Westlands': { ...S50, ch: 0 }, 'Whitchurch Road': { ...S50, ch: 1 }, 'Windmill Meadow': { ...NEW1, ch: 1 } };
// Lowe Hill Road, house by house, from dated photographs of the street (colours, roofs, chimneys) and the height survey (shapes)
const LH = { semi: { c: ['#8f4f3d', '#97543f', '#9c5a43'], r: ['#5a4640', '#63493f'], ch: 1, t: 0 }, bung: { c: ['#a5644b', '#ad7455', '#a86a50'], r: ['#64503f', '#6a5545', '#5d4a3f'], ch: 1, t: 0 }, tall: { c: ['#a8745c', '#a56c54'], r: ['#6b4f41', '#64493d'], ch: 1, t: 0 }, farm: { c: ['#b0543b'], r: ['#b0593a'], ch: 2, t: 0 }, yard: { c: ['#9a4c39'], sl: 1, v: 1, wt: 1, ch: 0, t: 0 }, corner: { c: ['#a94f38', '#a44b36'], r: ['#515358', '#55575a'], ch: 1, t: 0 } };
const LOWEH = {}; for (const [k, l] of Object.entries({ semi: [660, 3326, 32, 623, 28, 665, 21, 632, 31, 649, 40, 663, 17, 658, 22, 677, 3321, 3322, 3323, 3324, 3319, 3320, 45, 52, 614, 42, 613], bung: [540, 544, 508, 511, 545, 362, 364, 361, 566, 550, 37], tall: [2280, 71, 73, 75, 2277, 74, 2278], farm: [72], yard: [881, 882, 884], corner: [2613, 50, 53] })) for (const i of l) LOWEH[i] = LH[k];
const strHash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h / 9973; };
const enc = (st, wt = 0, fl = 0, fg = 0) => st + 4 * wt + 32 * fl + 512 * fg; // packs the wall style for the shader

// ---------- polygon tools: a half plane is [A,B,C], inside where A*x+B*z+C >= 0 ----------
function clipTo(p, h) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = h[0] * a[0] + h[1] * a[1] + h[2], v = h[0] * b[0] + h[1] * b[1] + h[2]; if (u >= 0) o.push(a); if ((u > 0 && v < 0) || (u < 0 && v > 0)) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; }
const neg = h => [-h[0], -h[1], -h[2]], pArea = p => { let s = 0; for (let i = 1; i < p.length - 1; i++) s += (p[i][0] - p[0][0]) * (p[i + 1][1] - p[0][1]) - (p[i + 1][0] - p[0][0]) * (p[i][1] - p[0][1]); return Math.abs(s) / 2; };
const keepP = p => p.length > 2 && pArea(p) > .004;
function cutOut(list, hs) { const out = []; for (let p of list) { for (const h of hs) { const o = clipTo(p, neg(h)); if (keepP(o)) out.push(o); p = clipTo(p, h); if (!keepP(p)) { p = null; break; } } } return out; }
function tidy(r) { r = r.slice(); for (let go = true; go && r.length > 4;) { go = false; for (let i = 0; i < r.length; i++) { const a = r[(i + r.length - 1) % r.length], b = r[i], c = r[(i + 1) % r.length], L = hyp(c[0] - a[0], c[1] - a[1]) || 1e-9; if (Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / L < .14 || hyp(b[0] - a[0], b[1] - a[1]) < .12) { r.splice(i, 1); go = true; break; } } } return r; }
function grow(r, o) { const n = r.length, out = []; for (let i = 0; i < n; i++) { const a = r[(i + n - 1) % n], b = r[i], c = r[(i + 1) % n], o1 = o[(i + n - 1) % n], o2 = o[i], L1 = hyp(b[0] - a[0], b[1] - a[1]), L2 = hyp(c[0] - b[0], c[1] - b[1]), n1 = [(b[1] - a[1]) / L1, -(b[0] - a[0]) / L1], n2 = [(c[1] - b[1]) / L2, -(c[0] - b[0]) / L2], d = n1[0] * n2[1] - n1[1] * n2[0]; if (Math.abs(d) < .25) out.push([b[0] + n2[0] * o2, b[1] + n2[1] * o2]); else out.push([b[0] + (o1 * n2[1] - o2 * n1[1]) / d, b[1] + (o2 * n1[0] - o1 * n2[0]) / d]); } return out; }

// ---------- roofs: each range is a ridge with two slopes; where ranges meet the higher one wins, so nothing pokes through ----------
function range(x0, z0, x1, z1, w, pit, H, hip0 = 0, hip1 = 0, lat = .7, e0 = .5, e1 = .5) {
  const L = hyp(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, px = -dz, pz = dx, k0 = -(x0 * dx + z0 * dz), kd = -(x0 * px + z0 * pz), P = [];
  for (const g of [1, -1]) P.push([-g * pit * px, -g * pit * pz, H + pit * w - g * pit * kd]);
  if (hip0) P.push([pit * 1.15 * dx, pit * 1.15 * dz, H + pit * 1.15 * k0]); if (hip1) P.push([-pit * 1.15 * dx, -pit * 1.15 * dz, H + pit * 1.15 * (L - k0)]);
  return { P, H, pit, w, L, x0, z0, dx, dz, top: H + pit * w, hip0, hip1, D: [[dx, dz, k0 + e0], [-dx, -dz, L + e1 - k0], [-px, -pz, w + lat - kd], [px, pz, w + lat + kd]] };
}
const at3 = (p, x, z) => p[0] * x + p[1] * z + p[2];
function roofAt(B, x, z) { let y = -1e9, pl = null; for (const b of B) { let ok = true; for (const d of b.D) if (at3(d, x, z) < -1e-4) { ok = false; break; } if (!ok) continue; let m = 1e9, q = null; for (const p of b.P) { const v = at3(p, x, z); if (v < m) { m = v; q = p; } } if (m > y) { y = m; pl = q; } } return pl && [y, pl]; }
function profile(B, a, b, H, nx = 0, nz = 0) { // height of the roof along a wall, as straight pieces [t0,y0,t1,y1]
  const T = [0, 1], L = []; for (const q of B) { for (const p of q.P) L.push(p); for (const d of q.D) { const u = at3(d, ...a), v = at3(d, ...b); if (u * v < 0) T.push(u / (u - v)); } }
  for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const u = at3(L[i], ...a) - at3(L[j], ...a), v = at3(L[i], ...b) - at3(L[j], ...b); if (u * v < 0) T.push(u / (u - v)); }
  T.sort((u, v) => u - v); const o = []; let last = null; for (let i = 1; i < T.length; i++) { const s = T[i - 1], e = T[i]; if (e - s < 1e-4) continue; const m = (s + e) / 2, h = roofAt(B, lerp(a[0], b[0], m) + nx, lerp(a[1], b[1], m) + nz), pl = h ? h[1] : null, y = t => pl ? at3(pl, lerp(a[0], b[0], t), lerp(a[1], b[1], t)) : H; if (o.length && last === pl) { const w = o[o.length - 1]; w[2] = e; w[3] = y(e); } else o.push([s, y(s), e, y(e)]); last = pl; } return o;
}
function tileFace(p, pl, H, RC, hs, lift = 0) { // one flat piece of roof
  const gl = hyp(pl[0], pl[1]), up = gl > .01, n = hyp(gl, 1), N = [-pl[0] / n, 1 / n, -pl[1] / n], ax = up ? pl[1] / gl : 1, az = up ? -pl[0] / gl : 0, sl = up ? hyp(1, 1 / gl) : 1, Y = q => at3(pl, q[0], q[1]) + lift, w = q => [q[0] * ax + q[1] * az, up ? (Y(q) - H) * sl + 1 : 0], P = p.map(q => [q[0], Y(q), q[1]]);
  for (let i = 1; i < p.length - 1; i++) M.tri(P[0], P[i], P[i + 1], N, RC, w(p[0]), w(p[i]), w(p[i + 1]), 9, 99, up ? 6 : 7, hs, 0);
}
function layRoof(r, B, H, RC, hs) {
  const v = r.map(p => new T.Vector2(...p)), tris = T.ShapeUtils.triangulateShape(v, []).map(t => t.map(i => r[i]));
  for (let i = 0; i < B.length; i++) for (const pl of B[i].P) { let L = tris; const cut = [...B[i].D, ...B[i].P.filter(q => q !== pl).map(q => [q[0] - pl[0], q[1] - pl[1], q[2] - pl[2]])]; for (const h of cut) L = L.map(p => clipTo(p, h)).filter(keepP);
    for (let k = 0; k < B.length && L.length; k++) if (k !== i) for (const q of B[k].P) { const e = k < i ? 1e-3 : -1e-3; L = cutOut(L, [[q[0] - pl[0], q[1] - pl[1], q[2] - pl[2] + e], ...B[k].D, ...B[k].P.filter(m => m !== q).map(m => [m[0] - q[0], m[1] - q[1], m[2] - q[2]])]); if (!L.length) break; }
    for (const p of L) tileFace(p, pl, H, RC, hs); }
  let U = tris; for (const b of B) U = cutOut(U, b.D); for (const p of U) if (pArea(p) > .05) tileFace(p, [0, 0, H], H, col('#6f6e70'), hs);
}

// where a tall roof stands over a lower one, the piece of wall between them
function innerWalls(B, r, C, st, hs, H) {
  if (B.length < 2) return; B.forEach((q, i) => { const O = B.filter((_, j) => j !== i), px = -q.dz, pz = q.dx, at = (l, u) => [q.x0 + q.dx * l + px * u, q.z0 + q.dz * l + pz * u];
    const F4 = [[at(0, -q.w), at(0, q.w), -q.dx, -q.dz], [at(q.L, -q.w), at(q.L, q.w), q.dx, q.dz], [at(0, q.w), at(q.L, q.w), px, pz], [at(0, -q.w), at(q.L, -q.w), -px, -pz]];
    for (let [a, z, nx, nz] of F4) { const L = hyp(z[0] - a[0], z[1] - a[1]); if (L < .5) continue; if ((z[1] - a[1]) * nx - (z[0] - a[0]) * nz < 0) [a, z] = [z, a]; const n = 2 * Math.max(1, Math.round(L / 1.6)), S = [];
      for (let j = 0; j <= n; j++) { const t = clamp(j / n, .02, .98), x = lerp(a[0], z[0], t), y = lerp(a[1], z[1], t), X = x + nx * .12, Z = y + nz * .12; let hi = 1e9; for (const p of q.P) hi = Math.min(hi, at3(p, x - nx * .02, y - nz * .02)); const all = roofAt(O, x - nx * .1, y - nz * .1), lo = roofAt(O, X, Z), ok = inPoly(r, X, Z) && !(all && all[0] > hi + .05); S.push([lerp(a[0], z[0], j / n), lerp(a[1], z[1], j / n), hi, ok ? Math.min(hi, lo ? lo[0] : H) : hi]); }
      for (let j = 1; j <= n; j++) { const u = S[j - 1], v = S[j]; if (u[2] - u[3] < .12 && v[2] - v[3] < .12) continue; const s0 = (j - 1) / n * L, s1 = j / n * L; M.quad([u[0], u[3], u[1]], [v[0], v[3], v[1]], [v[0], v[2], v[1]], [u[0], u[2], u[1]], [nx, 0, nz], C, [[s0, u[3]], [s1, v[3]], [s1, v[2]], [s0, u[2]]], L, 99, 0, hs, enc(st)); } } });
}

// ---------- which way the ridges run ----------
const s0 = Math.sin;
function ranges(b, r, F, H, pit, E) {
  if (F.rg) return F.rg.map(q => range(...q));
  let a = b.ro ? b.ro[0] / 1000 : 0; if (!b.ro || b.part) { let bl = 0; for (const e of E) if (e.L > bl) { bl = e.L; a = Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]); } }
  const c = Math.cos(a), s = Math.sin(a), uv = r.map(([x, z]) => [x * c + z * s, -x * s + z * c]), us = uv.map(p => p[0]), vs = uv.map(p => p[1]), all = [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)];
  let R = b.ro && !b.part ? b.ro[1].map(q => q.map(v => v / 10)) : [all]; R = R.slice().sort((p, q) => (q[2] - q[0]) * (q[3] - q[1]) - (p[2] - p[0]) * (p[3] - p[1]));
  let pu = 0, pv = 0; for (const e of E) { const n = Math.abs(e.nx * c + e.nz * s); if (e.party) { if (n > .75) pu += e.L; else if (n < .5) pv += e.L; } } // party walls should be gable ends
  const f = b.front ? Math.abs(b.front.nx * c + b.front.nz * s) > .7 : null, out = [], W = (u, v) => [u * c - v * s, u * s + v * c];
  const make = (q, along, h0, h1, lat, e0, e1, p = pit, HH = H) => { const w = (along ? q[3] - q[1] : q[2] - q[0]) / 2, m = along ? (q[1] + q[3]) / 2 : (q[0] + q[2]) / 2, A = along ? W(q[0], m) : W(m, q[1]), Z = along ? W(q[2], m) : W(m, q[3]); return range(...A, ...Z, w, Math.min(p, (b.k === 4 ? 9 : F.rd ? 6.5 : b.A > 500 ? 5 : 4.1) / w), HH, h0, h1, lat, e0, e1); };
  const M0 = R[0], lu = M0[2] - M0[0], lv = M0[3] - M0[1]; let along = lu >= lv; if (F.rd && f !== null) along = f; else if (f !== null && F.fr && !F.box) along = !f; else if (Math.abs(pu - pv) > 2) along = pu > pv; else if (f !== null && Math.max(lu, lv) / Math.min(lu, lv) < 1.15) along = !f;
  const big = b.k === 3 || b.k === 4 || b.k === 6 || b.A > 420 || F.rd, dep = along ? lv : lu, n = big ? 1 : Math.max(1, Math.round(dep / 8.4)), hip = F.hip;
  const kk = along ? 1 : 0, wid = along ? lu : lv; if (F.fr && !F.rd && !F.box && b.front && dep > 11 && b.k !== 3 && b.k !== 4) { // deep plot: a range along the street with a wing behind
    const s = (kk ? -b.front.nx * s0(a) + b.front.nz * c : b.front.nx * c + b.front.nz * s0(a)) > 0, d0 = Math.min(8, dep * .55), q = M0.slice(), w = M0.slice(), hp = hip; if (s) { q[kk] = M0[kk + 2] - d0; w[kk + 2] = q[kk] + (dep - d0 > wid * .8 ? d0 / 2 : 0); } else { q[kk + 2] = M0[kk] + d0; w[kk] = q[kk + 2] - (dep - d0 > wid * .8 ? d0 / 2 : 0); }
    out.push(make(q, along, hp, hp, 2.7, .6, .6)); const perp = dep - d0 > wid * .8, w2 = (perp ? wid : dep - d0) / 2; out.push(make(w, perp ? !along : along, 0, 0, 2.7, perp && !s ? .02 : .6, perp && s ? .02 : .6, Math.min(pit, (out[0].top - H) / w2 * .98))); }
  else for (let i = 0; i < n; i++) { const q = M0.slice(), k = along ? 1 : 0; q[k] = M0[k] + dep * i / n; q[k + 2] = M0[k] + dep * (i + 1) / n; const free = (g) => { const ex = along ? (g ? all[2] - q[2] : q[0] - all[0]) : (g ? all[3] - q[3] : q[1] - all[1]); return ex; }; const x0 = free(0), x1 = free(1); out.push(make(q, along, hip && x0 < .6, hip && x1 < .6, 2.7, x0 < 2.4 ? x0 + .6 : .06, x1 < 2.4 ? x1 + .6 : .06)); }
  const main = out[0], done = []; // wings run back into the main roof
  for (const q of R.slice(1)) for (let sd = 0; sd < 4; sd++) { const ax = sd & 1, hi = sd > 1, D = hi ? q[ax + 2] - M0[ax + 2] : M0[ax] - q[ax]; if (D < 2.5) continue; const o = 1 - ax, w0 = Math.max(q[o], -1e9), w1 = q[o + 2]; if (w1 - w0 < 2) continue; if (done.some(d => d.sd === sd && Math.min(d.w1, w1) - Math.max(d.w0, w0) > .5 * Math.min(w1 - w0, d.w1 - d.w0))) continue; done.push({ sd, w0, w1 });
    const g = [0, 0, 0, 0], eaveSide = along ? ax === 1 : ax === 0; g[o] = w0; g[o + 2] = w1; const start = eaveSide ? (M0[ax] + M0[ax + 2]) / 2 : hi ? M0[ax + 2] : M0[ax]; if (hi) { g[ax] = start; g[ax + 2] = q[ax + 2]; } else { g[ax] = q[ax]; g[ax + 2] = start; }
    const w = (w1 - w0) / 2, run = ax === 0, wide = w > 5.5 && !big, h = hip && !big; out.push(make(g, wide ? !run : run, h && !hi, h && hi, 1.1, hi ? .02 : .6, hi ? .6 : .02, Math.min(pit, (main.top - H) / w * (eaveSide ? .97 : 1)))); }
  return out;
}

// ---------- extras on walls ----------
function gutter(a, b, ya, yb, C, d = .17) { const L = hyp(b[0] - a[0], b[1] - a[1]); if (L < .05) return; DT.at(a[0], a[1]); DT.quad([a[0], ya - d, a[1]], [b[0], yb - d, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L], C, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); const ix = -(b[1] - a[1]) / L * .32, iz = (b[0] - a[0]) / L * .32; DT.quad([a[0], ya - d, a[1]], [b[0], yb - d, b[1]], [b[0] + ix, yb - d, b[1] + iz], [a[0] + ix, ya - d, a[1] + iz], [0, -1, 0], C, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); }
function on(e, t, out, y) { return [lerp(e.p[0], e.q[0], t) + e.nx * out, y, lerp(e.p[1], e.q[1], t) + e.nz * out]; }
function slab(e, m0, m1, y0, y1, out, C, inn = 0) { // a block standing proud of a wall, from m0 to m1 metres along it
  const mid = (m0 + m1) / 2 / e.L, p = on(e, mid, (out - inn) / 2, 0); DT.at(p[0], p[2]); DT.box(p[0], p[2], Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]), (m1 - m0) / 2, (out + inn) / 2, y0, y1, C, 7, 0, 1); }
function face(e, pts, out, C, k = 7, st = 1, hs = 0, L = 9, H = 9) { const v = pts.map(p => new T.Vector2(...p)), P = pts.map(p => on(e, p[0] / e.L, out, p[1])); for (const [a, b, c] of T.ShapeUtils.triangulateShape(v, [])) M.tri(P[a], P[b], P[c], [e.nx, 0, e.nz], C, pts[a], pts[b], pts[c], L, H, k, hs, st); }
function archPts(x, y0, y1, hw, rise = hw) { const o = [[x - hw, y0], [x + hw, y0]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; o.push([x + Math.cos(a) * hw, y1 + Math.sin(a) * rise]); } return o; }
const STONEC = col('#c9bca4'), WHITE = col('#eceae4'), GLASS = col('#39434c');
function archWin(e, x, y0, y1, hw, stone = STONEC, rise = hw) { face(e, archPts(x, y0 - .16, y1, hw + .2, rise + .2), .05, stone); const P = archPts(x, y0, y1, hw, rise); face(e, P.map(p => [p[0], p[1]]), .08, GLASS, 8, 0, .7, 2 * hw, y1 - y0 + rise); }
function pediment(e, x, w, y, h, out, C) { const a = on(e, (x - w) / e.L, out, y), b = on(e, (x + w) / e.L, out, y), c = on(e, x / e.L, out, y + h), a0 = on(e, (x - w) / e.L, 0, y), b0 = on(e, (x + w) / e.L, 0, y), c0 = on(e, x / e.L, 0, y + h), W4 = [[0, 0], [1, 0], [1, 1], [0, 1]]; M.tri(a, b, c, [e.nx, 0, e.nz], C, [0, 0], [1, 0], [1, 1], 1, 1, 7, 0, 1); M.quad(a, c, c0, a0, [e.nx * .01, 1, e.nz * .01], C, W4, 1, 1, 7, 0, 1); M.quad(b, c, c0, b0, [e.nx * .01, 1, e.nz * .01], C, W4, 1, 1, 7, 0, 1); }
function porch(e, x, F, C = WHITE) { for (const s of [-1, 1]) slab(e, x + s * .95 - .13, x + s * .95 + .13, 0, 2.55, .8, C, -.54); slab(e, x - 1.2, x + 1.2, 2.55, 2.85, .9, C); if (!F.par || F.ped) pediment(e, x, 1.25, 2.86, .5, .95, C); }
function doorcase(e, x, C, old) { if (old) { for (const s of [-1, 1]) slab(e, x + s * .7 - .1, x + s * .7 + .1, 0, 2.3, .09, C); slab(e, x - .92, x + .92, 2.3, 2.46, .3, C); } else slab(e, x - .8, x + .8, 2.34, 2.46, .75, C); }
function dormer(e, x, H, pit, C, RC, hs) { const d = .7, y = H + pit * d, h = 1.15, w = .62, g = .42, bk = -(d + h / pit), rb = -(d + (h + g) / pit), q = (m, o, yy) => on(e, (x + m) / e.L, o, yy), W4 = [[0, 0], [1, 0], [1, 1], [0, 1]]; face(e, [[x - w, y - .3], [x + w, y - .3], [x + w, y + h], [x, y + h + g], [x - w, y + h]], -d, C); face(e, [[x - w + .12, y + .1], [x + w - .12, y + .1], [x + w - .12, y + h - .06], [x - w + .12, y + h - .06]], -d + .03, GLASS, 8, 0, hs, 1, 1);
  for (const s of [-1, 1]) { const n = [(e.q[0] - e.p[0]) / e.L * s, 0, (e.q[1] - e.p[1]) / e.L * s]; M.tri(q(s * w, -d, y - .3), q(s * w, -d, y + h), q(s * w, bk, y + h), n, C, [0, 0], [0, 1], [1, 1], 1, 1, 7, 0, 1); M.quad(q(s * (w + .14), -d + .16, y + h - .08), q(0, -d + .16, y + h + g + .02), q(0, rb, y + h + g + .02), q(s * (w + .14), bk, y + h - .08), [n[0] * .5, .8, n[2] * .5], RC, [[0, 0], [0, 1], [1.6, 1], [1.6, 0]], 9, 99, 6, hs, 0); } }
function frontGable(e, x, w, H, gp, pit, C, st, RC, hs, trim) { const h = w * gp, d = h / pit, o = .22, q = (m, out, y) => on(e, (x + m) / e.L, out, y); face(e, [[x - w, H - .02], [x + w, H - .02], [x, H + h]], .03, C, 0, st, hs, 2 * w, 99); if (w > 1.3) { const s = Math.min(.42, w * .22); face(e, [[x - s, H + .25], [x + s, H + .25], [x + s, H + h * .5], [x - s, H + h * .5]], .06, GLASS, 8, 0, hs, 1, 1); }
  for (const s of [-1, 1]) { const n = [(e.q[0] - e.p[0]) / e.L * s, 0, (e.q[1] - e.p[1]) / e.L * s], m = hyp(gp, 1); M.quad(q(s * (w + .2), o, H - .2 * gp + .05), q(0, o, H + h + .05), q(0, -d, H + h + .05), q(s * (w + .2), .1, H - .2 * gp + .05), [n[0] * gp / m, 1 / m, n[2] * gp / m], RC, [[0, 0], [0, h], [d, h], [0, 0]], 9, 99, 6, hs, 0); M.quad(q(s * (w + .2), o + .01, H - .2 * gp - .17), q(0, o + .01, H + h - .17), q(0, o + .01, H + h + .05), q(s * (w + .2), o + .01, H - .2 * gp + .05), [e.nx, 0, e.nz], trim, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); } }
function bayWin(e, x, C) { // a ground floor bay with a little slate roof, as on Mill Street
  const w = .95, o = .6, S = { p: on(e, (x - w) / e.L, 0, 0), q: on(e, (x + w) / e.L, 0, 0) }, K = [[-w, 0], [-w, o], [w, o], [w, 0]].map(([m, v]) => { const g = on(e, (x + m) / e.L, v, 0); return [g[0], g[2]]; }); for (let i = 1; i < 4; i++) addSeg(solidG, K[i - 1], K[i], { h: 2.9, t: 'k', w: .03 }); slab(e, x - w, x + w, 0, .75, o, C); slab(e, x - w, x + w, .75, .85, o + .05, WHITE); slab(e, x - w, x + w, 2.3, 2.45, o + .04, WHITE); slab(e, x - w + .04, x + w - .04, .85, 2.3, o - .05, WHITE);
  for (const [a, b] of [[-w + .12, -.36], [-.28, .28], [.36, w - .12]]) face(e, [[x + a, .95], [x + b, .95], [x + b, 2.22], [x + a, 2.22]], o - .03, GLASS, 8, 0, .6, b - a, 1.3);
  const y0 = 2.45, y1 = 2.95, P = (t, u, y) => { const q = on(e, t / e.L, u, y); return [q[0], y, q[2]]; }; DT.at(S.p[0], S.p[2]); M.at(S.p[0], S.p[2]); M.quad(P(x - w - .06, o + .1, y0), P(x + w + .06, o + .1, y0), P(x + w - .3, 0, y1), P(x - w + .3, 0, y1), [e.nx * .6, .8, e.nz * .6], SLATE[0], [[0, 0], [2, 0], [2, .8], [0, .8]], 2, .8, 6, .3, 0);
  for (const g of [-1, 1]) { const a = P(x + g * (w + .06), o + .1, y0), b = P(x + g * (w + .06), 0, y0), c = P(x + g * (w - .3), 0, y1), dx = (e.q[0] - e.p[0]) / e.L * g, dz = (e.q[1] - e.p[1]) / e.L * g; g > 0 ? M.tri(a, b, c, [dx * .8, .6, dz * .8], SLATE[0], [0, 0], [.7, 0], [.5, .6], 1, 1, 7, 0, 1) : M.tri(b, a, c, [dx * .8, .6, dz * .8], SLATE[0], [0, 0], [.7, 0], [.5, .6], 1, 1, 7, 0, 1); } }
function bow(e, x, H, C, st, hs, R = 1.15) { const n = 8, q = i => { const a = Math.PI * i / n; return on(e, (x - Math.cos(a) * R) / e.L, Math.sin(a) * R * .85, 0); }, fl = Math.max(1, Math.round(H / 2.9)), sh = H / fl; for (let i = 0; i < n; i++) { const a = q(i), b = q(i + 1), A = [a[0], a[2]], B = [b[0], b[2]]; M.wall(A, B, 0, H, C, 0, hs, st); addSeg(solidG, A, B, { h: H, t: 'k', w: .02 }); const nx = e.nx * .02, nz = e.nz * .02; if (i > 0 && i < n - 1) for (let f = 0; f < fl; f++) M.wall([A[0] + nx, A[1] + nz], [B[0] + nx, B[1] + nz], f * sh + .8, f * sh + sh - .45, GLASS, 8, hs, 0); const c = on(e, x / e.L, 0, H); M.tri([a[0], H, a[2]], [b[0], H, b[2]], c, [0, 1, 0], WHITE, [0, 0], [0, 0], [0, 0], 1, 1, 7, 0, 1); } }
function stack(x, z, a, y0, y1, C, big) { M.box(x, z, a, big ? .3 : .27, big ? .55 : .4, y0, y1, C, 0, .3, 4, col('#2d2422')); DT.at(x, z); DT.box(x, z, a, big ? .37 : .33, big ? .62 : .47, y1 - .3, y1 - .16, C, 7, 0, 1); const c = Math.cos(a), s = Math.sin(a); for (const v of big ? [-.3, 0, .3] : [-.18, .18]) DT.box(x - v * s, z + v * c, a, .1, .1, y1, y1 + .36, col('#a4583c'), 7, 0, 1); }

// ---------- shop fronts ----------
// Each named shop has its own: frame colour, fascia colour, lettering colour, layout, what is in the window, extras.
// Layout, left to right as you face it: W plate window, G small-paned window, A arched window, D shop door, d door to the flat, P solid panel, S roller shutter, O bare wall.
// In the window: 0 shelves of goods, 1 clothes, 2 books, 3 salon, 4 takeaway counter, 5 flowers, 6 blinds, 7 tables.
// Extras: s stall riser (b brick, t cream tile, or a colour), a awning stripes, p panel colour, d door colour, t wording on the fascia, y a second line, r round sign on the panel, h handrail height transom, n narrow fascia
const FRONTS = {
  'Wems Kitchen': ['#24305a', '#ebe6d6', '#24305a', 'WDWW', 7, { h: 1 }], 'Rural Charity': ['#eceae2', '#7b8188', '#ffffff', 'WDW', 1, { s: '#6d2530' }], 'Red Shed 25': ['#8f2f2a', '#8f2f2a', '#f7ecd6', 'WWD', 0, { s: 'b' }], 'The Fruitful Deli': ['#4b8280', '#e8e4d6', '#2f5c5a', 'WDW', 4, { a: ['#4b8280', '#f1eee4'] }],
  'Seasons Florist': ['#4b2a3c', '#c78fbb', '#3a1c30', 'WDW', 5, { a: ['#ffffff', '#e7dfe4'], s: '#4b2a3c' }], 'Snips and Giggles': ['#6d1f2a', '#6d1f2a', '#f3d9a0', 'GD', 3, {}], 'Kings': ['#1f2c4a', '#1f2c4a', '#e3c56a', 'dWWdWW', 0, { d: '#1f2c4a', h: 1 }], 'Princes': ['#2f7f9c', '#d9dcdc', '#1d5f9a', 'WDWW', 0, { s: '#2f7f9c' }],
  'Black 5 Books': ['#4059b0', '#e6c12a', '#20284a', 'WD', 2, { t: 'BLACK 5 BOOKS' }], 'Simpsons Overseas Property': ['#4059b0', '#e6c12a', '#20284a', 'WD', 6, { t: 'SIMPSONS' }], 'Gemini Hair & Beauty': ['#1b3a2f', '#1b3a2f', '#d9b45a', 'WDW', 3, { d: '#8a4a24' }], 'Lynn at Avante': ['#f1efe9', '#2b2c2f', '#ffffff', 'WDP', 3, { p: '#f1efe9' }], 'Dancing Bean': ['#2f6b4c', '#2f6b4c', '#f4efdc', 'GDG', 7, {}], 'Fatboy Sound': ['#25262a', '#25262a', '#ff9a3d', 'WD', 0, {}],
  'Wem Bookshop': ['#1f4b9a', '#1f4b9a', '#ffffff', 'DWWWP', 2, { p: '#f1f1ec', r: '#1f4b9a', s: '#1f4b9a', t: 'WEM BOOK SHOP' }], 'Efes Pizza & Kebab': ['#1d1f24', '#2a56b8', '#ffffff', 'PWD', 4, { p: '#b8261f', s: '#1d1f24' }], 'The Computer Factory': ['#ebe6da', '#ebe6da', '#c4481f', 'WD', 6, { s: '#d8693a', d: '#3a3d42' }], 'Paradise Lounge': ['#93a3a8', '#1c1d20', '#ffffff', 'dAAADAAA', 7, { p: '#93a3a8' }],
  'Wem Butchers': ['#8f1c24', '#f3f2ee', '#1f3f8f', 'WDW', 4, { a: ['#1c1d20', '#f3f2ee'], s: 't' }], "Sarah's Beauty Rooms": ['#1f4b9a', '#1f4b9a', '#ffffff', 'WDW', 3, { s: 't' }], 'Mirror Image': ['#eef0ef', '#6d5fa8', '#ffffff', 'DWW', 3, { s: 'b' }], 'Cut Above Too': ['#eef0ef', '#2b3f8f', '#ffffff', 'WD', 3, { s: 'b' }], 'IQ Tatoo Studio': ['#eef0ef', '#1a1a1d', '#e23a3a', 'WD', 6, { s: 'b' }],
  'Big Als Music Emporium': ['#a02c2c', '#a02c2c', '#ffe08a', 'WDW', 0, { s: '#a02c2c' }], 'Hopes and Rainbows': ['#5b4a9a', '#5b4a9a', '#ffffff', 'WD', 1, { s: '#5b4a9a' }], 'Sweets and Treats': ['#e58fb0', '#fbe3ec', '#c23a72', 'WDW', 0, { a: ['#e58fb0', '#ffffff'] }], 'Beauty Within': ['#e9e3dc', '#b9a2a8', '#3a2c30', 'GDG', 3, {}],
  'Severn Hospice': ['#f1f2f0', '#1f8f8a', '#ffffff', 'WDW', 1, { s: 'b' }], 'Wem Dry Cleaner': ['#26272b', '#1f3f8f', '#ffffff', 'WD', 1, { s: 'b' }], 'Clean Cut Barber Shop': ['#1a1a1d', '#1a1a1d', '#ffffff', 'WD', 3, { pole: 1 }], 'Taylor & Taylor': ['#4a5a52', '#4a5a52', '#efe6cf', 'GDG', 6, {}], 'Bey Barbers Wem': ['#17181b', '#17181b', '#e3c56a', 'WDW', 3, { pole: 1 }], "Ady's Barbershop": ['#23406b', '#f1efe8', '#b8261f', 'WD', 3, { pole: 1 }],
  'Chicos': ['#e3c51f', '#2c5a35', '#ffe14a', 'WWD', 4, { s: 'b', t: "CHICO'S" }], 'The Dolly Tub': ['#e3c51f', '#e3c51f', '#1f1f1f', 'dWWW', 6, { s: 't', d: '#e3c51f' }], 'A.D.T Carpets': ['#dfe1e0', '#f6f5f0', '#c01f26', 'WDW', 0, { s: 'b', t: 'A.D.T. CARPETS' }], 'Jade House': ['#dfe1e0', '#eef2ea', '#1f7a4a', 'WDW', 4, { s: 'b', t: 'JADE HOUSE' }], 'Fry Days': ['#dfe1e0', '#1f6fb0', '#ffe14a', 'WDW', 4, { s: 'b' }],
  'Halo Hair & Beauty': ['#eef0ef', '#d9c6d6', '#4a2f48', 'WDW', 3, { s: 'b' }], '3D Computer Works': ['#e9e9e4', '#24324a', '#8fd0f0', 'WD', 0, {}], 'Hair Design by Heather': ['#eceae2', '#8a7fae', '#ffffff', 'WD', 3, {}], 'R. Greaves & Co.': ['#23352c', '#23352c', '#e9dcb4', 'GD', 6, {}], 'Rarity Emporium': ['#86aab8', '#86aab8', '#1f2f38', 'GDG', 0, {}], 'Holiday Creations': ['#eef0ef', '#1f7fb8', '#ffffff', 'WDW', 6, { s: 'b' }],
  'Star Shop': ['#c62a2a', '#c62a2a', '#ffffff', 'WDW', 0, { a: ['#c62a2a', '#ffffff'] }], 'Project Ink': ['#1a1b1e', '#1a1b1e', '#e9e9e6', 'WDWW', 6, {}], 'The Spice House': ['#2a1c17', '#7a1f1c', '#f0c75a', 'GDG', 7, { s: '#1c1411' }], 'Pearl Dragon': ['#87302a', '#a52a22', '#ffd24a', 'WDW', 4, { s: '#5a1a17' }], 'Monks': ['#2c3a34', '#2c3a34', '#d8c48a', 'dWWDW', 7, { d: '#2c3a34' }],
  'All Sorts': ['#3f6b8f', '#f2eee2', '#3f6b8f', 'WD', 0, { s: 'b' }], 'Stokes': ['#2d4a35', '#2d4a35', '#f2e7c4', 'WD', 5, { s: 'b' }], 'Wem Pizzaland': ['#b8261f', '#1f6b3a', '#ffffff', 'WD', 4, { s: 'b' }], 'Sweet Pea Cafe': ['#c9a8c4', '#f7eef4', '#8a3f78', 'GDG', 7, { a: ['#e6a7cd', '#ffffff'] }], 'Dashing Dogs': ['#4a7fa0', '#f3f2ee', '#24485f', 'WD', 3, {}], 'Rowlands Pharmacy': ['#eef0ef', '#1f5f9a', '#ffffff', 'WDW', 0, { s: 'b' }], 'Wem Local': ['#2f6f3a', '#2f6f3a', '#ffffff', 'WWDW', 0, { s: 'b' }],
  "Jay's Place": ['#f1efe8', '#f7f7f4', '#1b4fb0', 'WDW', 4, { t: "JAY'S PLACE", s: 't' }], 'The White Lion': ['#d3c8b0', '#d8ceb8', '#a8761c', 'GDG', 7, { t: 'WHITE LION', d: '#2a2420', s: '#c9bea6' }], 'The Warbling Tit': ['#2b2c2f', '#2b2c2f', '#e9dcc0', 'GDG', 7, {}], 'Grindalls of Wem': ['#d2d2cc', '#23406b', '#ffffff', 'WDW', 0, { s: 'b' }]
};
const DOORS = [], NAMES = {}, DONE = {}, PLAIN = [['WDW', 0], ['GDG', 6], ['WD', 1], ['DWW', 2], ['WWDd', 0], ['PWDW', 6], ['GD', 3], ['WDWd', 7]];
function bestWall(x, z, bi) { // the wall a business name belongs on
  let best = null, bs = 1e9; buildG.near(x, z, bi < 0 ? 14 : 1, b => { if (bi >= 0 && b.i !== bi) return; for (let i = 0; i < b.r.length; i++) { const p = b.r[i], q = b.r[(i + 1) % b.r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L < 2.2) continue; const nx = (q[1] - p[1]) / L, nz = -(q[0] - p[0]) / L, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; const rd = nearRoad(mx + nx * 3, mz + nz * 3, 30, r => r.c < 4 || r.c === 7); const t = { ax: p[0], az: p[1], bx: q[0], bz: q[1] }; const dp = bi < 0 ? segDist(x, z, t) * 1.5 : 0; const sc = (rd ? rd.d : 40) + dp - Math.min(L, 9) * .5 + (buildingAt(mx + nx * .8, mz + nz * .8) ? 60 : 0); if (sc < bs) { bs = sc; best = { b, p, q, L, nx, nz, d: rd ? rd.d : 40, tt: bi < 0 ? clamp(t.at, .2, .8) : .5 }; } } }); return best;
}
function shopRow(e, b, hs, H, ghs) { // divide a front between the shops that share it
  const S = b.sf, L = e.L, C0 = i => SHOP[S[Math.min(S.length - 1, i)]] || SHOP[3], mine = []; for (const n of NAMES[b.i] || []) { if (n.id && n.id !== b.piece) continue; const w = n.w, x = lerp(w.p[0], w.q[0], w.tt), z = lerp(w.p[1], w.q[1], w.tt), dx = x - e.p[0], dz = z - e.p[1], m = (dx * (e.q[0] - e.p[0]) + dz * (e.q[1] - e.p[1])) / L, o = Math.abs(dx * e.nx + dz * e.nz); if (!DONE[n.n] && (e === b.front || (o < 1.2 && m > -.5 && m < L + .5 && w.nx * e.nx + w.nz * e.nz > .8))) mine.push({ n: n.n, m: n.bi < 0 ? clamp(m, .1, L - .1) : clamp(((n.x - e.p[0]) * (e.q[0] - e.p[0]) + (n.z - e.p[1]) * (e.q[1] - e.p[1])) / L, .1, L - .1) }); }
  mine.sort((a, c) => a.m - c.m); const cap = Math.max(1, Math.floor(L / 2.7)); mine.length = Math.min(mine.length, cap); const whole = mine.length === 1 && FRONTS[mine[0].n] && S.every(q => q === S[0]) && L < 19, n = whole ? 1 : Math.min(cap, Math.max(mine.length, S.length, Math.floor(L / 9), 1)), at = Array(n).fill(null); for (const q of mine) { let j = clamp(Math.floor(q.m / L * n), 0, n - 1), k = 0; while (at[j] && k++ < n) j = at[j + 1] === null ? j + 1 : at[j - 1] === null ? j - 1 : (j + 1) % n; at[j] = q; }
  const rev = e.p[0] > e.q[0]; for (let j = 0; j < n; j++) { const m0 = j * L / n + .04, m1 = (j + 1) * L / n - .04, nm = at[j] && at[j].n, h = (ghs * 7.3 + hs * 3.1 + j * .37) % 1; let f = nm && FRONTS[nm]; const c = C0(rev ? S.length - 1 - Math.floor(j * S.length / n) : Math.floor(j * S.length / n)); if (!f) { const p = PLAIN[Math.floor(h * 8)], light = col(c).g > .3; f = [c, h > .6 ? '#e9e4d6' : c, h > .6 || light ? '#23252b' : '#f4efe0', p[0], p[1], { s: h < .35 ? 'b' : h > .8 ? 't' : c, a: h > .43 && h < .55 ? [c, '#f1eee6'] : 0, h: h > .5 }]; }
    shopFront(e, m0, m1, H, f, nm, (hs * 5.7 + j * .29) % 1, b); }
}
function shopFront(e, m0, m1, H, [c, fc, tc, lay, kind, o], name, h, bd) {
  const top = Math.min(3.06, H - .12), fh = o.n ? .36 : .52, fy = top - fh, gl = fy - .1, w = m1 - m0, X = u => m1 - u, C = col(c), Fc = col(fc), dark = C.clone().multiplyScalar(.72), riser = o.s === 'b' ? col('#7d4636') : o.s === 't' ? col('#d8c491') : col(o.s || c), S = (a, b, y0, y1, out, K, inn) => slab(e, X(b), X(a), y0, y1, out, K, inn), R = (a, b, y0, y1, out, K, k, hh) => { const pts = [[X(b), y0], [X(a), y0], [X(a), y1], [X(b), y1]], P = pts.map(p => on(e, p[0] / e.L, out, p[1])); M.quad(P[0], P[1], P[2], P[3], [e.nx, 0, e.nz], K, [[0, y0], [b - a, y0], [b - a, y1], [0, y1]], b - a, k === 9 ? 2.6 : y1 - y0, k || 7, hh || 0, 1); };
  let L = lay, fix = { D: 1.12, d: 1.02, P: .95, O: .85 }; const side = .16, sum = s => [...s].reduce((a, k) => a + (fix[k] || 0), 0), wins = s => [...s].filter(k => !fix[k]).length; while (wins(L) > 1 && (w - side * 2 - sum(L)) / wins(L) < 1.05) L = L.replace(/[WGAS]|O/, ''); if (wins(L) && w - side * 2 - sum(L) < .9) { L = 'WD'; } const ww = Math.max(.5, (w - side * 2 - sum(L)) / (wins(L) || 1)), bare = L.includes('O');
  const glass = (a, b, y0, y1, out = .03) => R(a, b, y0, y1, out, C, 9, (kind + .06 + h * .88) / 8); let u = side, way = null, alt = null; const seen = [];
  for (const k of L) { const a = u, b = Math.min(w - side, u + (fix[k] || ww)); u = b; if (b - a < .3) continue; if (k === 'D') way ||= X((a + b) / 2); else if (k === 'd') alt ||= X((a + b) / 2); else if (k === 'W' || k === 'G' || k === 'A') seen.push([X(b), X(a), k === 'G' ? .72 : k === 'A' ? .62 : .52, Math.min(gl, 2.45)]);
    if (k === 'W' || k === 'G' || k === 'S') { const y0 = k === 'G' ? .72 : .52; S(a, b, 0, y0 - .06, .07, riser); S(a, b, y0 - .06, y0, .14, C); if (k === 'S') { for (let y = y0; y < gl; y += .13) S(a + .05, b - .05, y, y + .11, .07, col('#8d9195')); continue; } glass(a, b, y0, gl); S(a, b, gl - .04, gl + .1, .08, C); S(a, a + .06, y0, gl, .08, C); S(b - .06, b, y0, gl, .08, C);
      if (k === 'G') { const nx = Math.max(2, Math.round((b - a) / .42)), ny = 4; for (let i = 1; i < nx; i++) { const x = a + (b - a) * i / nx; S(x - .014, x + .014, y0, gl, .06, C); } for (let i = 1; i < ny; i++) { const y = y0 + (gl - y0) * i / ny; S(a, b, y - .014, y + .014, .06, C); } } else { const nx = Math.max(1, Math.round((b - a) / 1.45)); for (let i = 1; i < nx; i++) { const x = a + (b - a) * i / nx; S(x - .025, x + .025, y0, gl, .07, C); } if (o.h) S(a, b, gl - .46, gl - .42, .07, C); } }
    else if (k === 'A') { const m = (a + b) / 2, hw = (b - a) / 2 - .13, r = Math.min(hw, .55), y1 = gl - r - .04; R(a, b, 0, gl + .1, .05, C); const P = archPts(X(m), .62, y1, hw, r); face(e, P, .07, C, 9, 1, (kind + .06 + h * .88) / 8, b - a, 2.6); S(a + .1, b - .1, .54, .62, .13, dark); S(m - .02, m + .02, .62, y1 + r, .09, C); S(a, b, 0, .2, .09, dark); }
    else if (k === 'D') { const dc = col(o.d || (h > .5 ? c : '#f0eee8')); R(a, b, 0, gl + .1, .035, dark); S(a, a + .09, 0, gl + .1, .08, C); S(b - .09, b, 0, gl + .1, .08, C); R(a + .12, b - .12, .04, 2.04, .05, dc); glass(a + .24, b - .24, .85, 1.92, .06); if (h > .35) glass(a + .24, b - .24, .2, .7, .06); if (gl > 2.16) glass(a + .12, b - .12, 2.1, gl, .05); S(a, b, 0, .05, .3, col('#8d8880')); S(b - .22, b - .18, .95, 1.2, .1, col('#d0b060')); }
    else if (k === 'd') { const dc = col(o.d || ['#1f3b33', '#6d1f2a', '#24305a', '#e8e4da', '#2b2c2f'][Math.floor(h * 5)]); S(a + .02, a + .1, 0, 2.26, .07, bare ? WHITE : C); S(b - .1, b - .02, 0, 2.26, .07, bare ? WHITE : C); S(a + .02, b - .02, 2.2, 2.3, .08, bare ? WHITE : C); R(a + .1, b - .1, .04, 2.2, .04, dc); for (const s of [0, 1]) { const x0 = a + .19 + s * (b - a - .4) / 2, x1 = x0 + (b - a - .4) / 2 - .06; S(x0, x1, .2, .8, .055, dc); S(x0, x1, .95, 1.6, .055, dc); } if (!bare && gl > 2.32) R(a, b, 2.3, gl + .1, .04, C); S(a, b, 0, .05, .25, col('#8d8880')); }
    else if (k === 'P') { const pc = col(o.p || c); R(a, b, 0, gl + .1, .05, pc); S(a, b, 0, .22, .08, dark); if (o.r) { const p = on(e, X((a + b) / 2) / e.L, .07, 1.55); disc(p[0], p[1], p[2], e.nx, e.nz, Math.min(.38, (b - a) * .42), col(o.r)); } } }
  if (!bare) for (const [a, b] of [[0, side], [w - side, w]]) { S(a, b, 0, fy, .12, C); S(a - .02, b + .02, 0, .3, .16, dark); S(a - .02, b + .02, fy, top + .02, .22, C); }
  S(bare ? w * .1 : side, bare ? w * .9 : w - side, fy, top, .16, Fc); S(bare ? w * .08 : -.03, bare ? w * .92 : w + .03, top, top + .08, .28, bare ? Fc : dark);
  if (o.a) { const y = fy - .02, n = Math.max(4, Math.round((w - .4) / .32)), A = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (let i = 0; i < n; i++) { const a = X(.2 + (w - .4) * i / n) / e.L, b = X(.2 + (w - .4) * (i + 1) / n) / e.L, p = on(e, a, .17, y), q = on(e, b, .17, y), r = on(e, b, 1.05, y - .52), s = on(e, a, 1.05, y - .52), r2 = [r[0], r[1] - .16, r[2]], s2 = [s[0], s[1] - .16, s[2]], K = col(o.a[i % 2]); M.quad(p, q, r, s, [e.nx * .45, .85, e.nz * .45], K, A, 1, 1, 7, 0, 1); M.quad(s, r, q, p, [0, -1, 0], K, A, 1, 1, 7, 0, 1); M.quad(s, r, r2, s2, [e.nx, 0, e.nz], K, A, 1, 1, 7, 0, 1); } }
  if (o.pole) { const x = X(w - side - .02); for (let i = 0; i < 6; i++) slab(e, x - .05, x + .05, 1.55 + i * .11, 1.66 + i * .11, .3, col(['#d8262c', '#f4f4f0', '#2146a0'][i % 3]), -.2); slab(e, x - .07, x + .07, 1.5, 1.55, .32, col('#c9ccce'), -.18); slab(e, x - .07, x + .07, 2.21, 2.26, .32, col('#c9ccce'), 0); }
  if (name) { const t = o.t || name, s = sign(t, tc, fc), sh = Math.min(fh - .06, (w - .4) * (bare ? .8 : 1) / s.asp), p = on(e, X(w / 2) / e.L, .175, fy + fh / 2); board(s, p[0], p[1], p[2], e.nx, e.nz, sh * s.asp, sh); const q = on(e, X(w / 2) / e.L, 2.2, 0); DONE[name] = [q[0], q[2]]; }
  if (name === 'The White Lion') { const s = EDGES['250'].E[0], g = sign('WHITE LION', '#f3e3b6', '#a3271f'), a = on(s, 1 - 2.6 / s.L, .08, 3.22), h = on(e, .5, .55, 3.95); board(g, a[0], a[1], a[2], s.nx, s.nz, 3, 3 / g.asp); const k = sign('WHITE LION', '#f2efe4', '#1d3328'); for (const t of [-1, 1]) board(k, h[0], h[1], h[2], -e.nz * t, e.nx * t, .95, .95 / k.asp); slab(e, e.L / 2 - .02, e.L / 2 + .02, 4.12, 4.17, 1.05, col('#1b1b1c')); }
  if (way === null && name) way = alt; if (way !== null && bd) { const q = on(e, way / e.L, .7, 0); DOORS.push({ name, kind, e, m: way, m0, m1, ring: bd.ring, win: seen, c, fc, x: q[0], z: q[2] }); }
  { const q = on(e, X(w / 2) / e.L, 1.5, 0); shopLights.push([q[0], 2.3, q[2]]); }
}

// ---------- the town ----------
const TB = { cols: ['#92503c', '#9a5640', '#8a4c3a', '#a15d45', '#955844', '#a86650', '#86503f'], tile: ['#5b443c', '#664d44', '#6e5146', '#584a45'], slate: ['#4a4d54', '#53565d', '#44474d'] };
const soft = (h, s = .6, l = 1.1) => { const c = col(h), q = {}; c.getHSL(q, T.SRGBColorSpace); return q.s < .22 ? c : c.setHSL((q.h + .012) % 1, q.s * s, Math.min(.95, q.l * l), T.SRGBColorSpace); }; // weathered, as brick looks under a grey sky
const SLATE = TB.slate.map(col), CLAY = TB.tile.map(col), WARM = TB.cols.map(h => soft(h));
function pieces(b) { // divide shared outlines into their real houses
  const r = tidy(b.r), cut = SPLIT[b.i]; if (!cut) return [{ r, F: FACTS[b.i] || {}, id: b.i }]; const st = FACTS[b.i].fr; let e = null, bs = 1e9; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], L = hyp(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) / L * 2, mz = (p[1] + q[1]) / 2 - (q[0] - p[0]) / L * 2, d = nearRoad(mx, mz, 40, s => s.name === st); if (d && d.d - L * .3 < bs) { bs = d.d - L * .3; e = [p, q, L]; } }
  let [p, q, L] = e; if (q[0] < p[0]) [p, q] = [q, p]; const d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], out = []; let rest = r; cut.forEach((f, i) => { const k = -(p[0] * d[0] + p[1] * d[1]) - f * L; out.push({ r: tidy(clipTo(rest, [-d[0], -d[1], -k])), F: FACTS[b.i + '.' + i], id: b.i + '.' + i }); rest = clipTo(rest, [d[0], d[1], k]); }); out.push({ r: tidy(rest), F: FACTS[b.i + '.' + cut.length], id: b.i + '.' + cut.length }); return out.filter(o => o.r.length > 2 && Math.abs(ringArea(o.r)) > 3);
}
function buildBuildings() {
  for (const [n, x, z, bi, id] of W.p) { const w = bestWall(x, z, bi); if (w) (NAMES[w.b.i] ||= []).push({ n, x, z, bi, w, id }); }
  // houses joined together share one look, as terraces and semis do
  const up = buildings.map((b, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (const b of buildings) if (b.k < 2 && !FACTS[b.i]) for (let i = 0; i < b.r.length; i++) { const p = b.r[i], q = b.r[(i + 1) % b.r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L < 2.5) continue; const o = buildingAt((p[0] + q[0]) / 2 + (q[1] - p[1]) / L * .4, (p[1] + q[1]) / 2 - (q[0] - p[0]) / L * .4); if (o && o !== b && o.k === b.k && !FACTS[o.i]) up[find(b.i)] = find(o.i); }
  for (const b of buildings) { const list = pieces(b); b.h = 0; if (HILLS) LV = levelOf(b); for (const o of list) raise(b, o, buildings[find(b.i)].hs, list.length > 1); if (HILLS) LV = 'near'; b.open = !!(FACTS[b.i] && FACTS[b.i].canopy); if (!b.open) for (let i = 0; i < b.r.length; i++) { const p = b.r[i], q = b.r[(i + 1) % b.r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L > .05) addSeg(solidG, p, q, { nx: (q[1] - p[1]) / L, nz: -(q[0] - p[0]) / L, h: b.h, t: 'b' }); } }
  landmarks();
}
let churchAt = [0, 0]; const EDGES = {};
function E0(b, r) { for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L < 2.5) continue; const o = buildingAt((p[0] + q[0]) / 2 + (q[1] - p[1]) / L * .4, (p[1] + q[1]) / 2 - (q[0] - p[0]) / L * .4); if (o && o !== b && o.k !== 5) return true; } return false; } // joined to a neighbour?
function raise(b, { r, F, id }, ghs, part) {
  b.ring = r; b.piece = String(id);
  if (F.sf === undefined && !F.canopy && !F.shed && !F.bay && b.k !== 3 && b.k !== 4 && b.k !== 6 && (NAMES[b.i] || []).some(n => FRONTS[n.n])) F = { ...F, sf: [Math.floor(b.hs * 8)] };
  if (F.canopy) { // a forecourt: a deep fascia on posts, with pumps under it
    b.h = F.H; M.at(b.x, b.z); const g = tidy(r), y = F.H, C = col(F.canopy), P = g.map((p, i) => { const q = g[(i + 1) % g.length], L = hyp(q[0] - p[0], q[1] - p[1]); return { p, q, L, nx: (q[1] - p[1]) / L, nz: -(q[0] - p[0]) / L }; });
    gRoof(g, y, col('#8b8d90')); for (const e of P) { slab(e, 0, e.L, y - .8, y + .06, .05, C, .12); slab(e, 0, e.L, y - .86, y - .78, .08, WHITE, .1); } const v = g.map(p => new T.Vector2(...p)); for (const [i, j, k] of T.ShapeUtils.triangulateShape(v, [])) { const a = [g[i], g[j], g[k]].map(p => [p[0], y - .8, p[1]]); M.tri(a[0], a[2], a[1], [0, -1, 0], WHITE, [0, 0], [0, 0], [0, 0], 1, 1, 7, 0, 1); }
    const e = P.reduce((a, q) => q.L > a.L ? q : a), dx = (e.q[0] - e.p[0]) / e.L, dz = (e.q[1] - e.p[1]) / e.L, an = Math.atan2(dz, dx); for (const s of [-.3, .3]) for (const u of [-3.2, 3.2]) { const x = b.x + dx * s * e.L * .8 - e.nx * u, z = b.z + dz * s * e.L * .8 - e.nz * u; M.box(x, z, an, .13, .13, 0, y - .8, col('#d5d7d8'), 7, 0, 1); solidBox(x, z, an, .13, .13, y - .8); solidBox(x + dx * 1.5, z + dz * 1.5, an, .43, .27, 1.75); M.box(x + dx * 1.5, z + dz * 1.5, an, .42, .26, 0, 1.75, col('#e8e8e4'), 7, 0, 1); M.box(x + dx * 1.5, z + dz * 1.5, an, .43, .27, 1.3, 1.6, C, 7, 0, 1); }
    EDGES[id] = { e, b, H: y, E: P }; b.front = e; b.F = F; return; }
  if (F.bay) { // open trolley shelter: posts, rails and a clear roof
    b.h = 2.4; M.at(b.x, b.z); const P = r.slice(0, 4), C = col('#c9ccce'), t = y => P.map(p => [p[0], y, p[1]]), uv = [[0, 0], [3, 0], [3, 3], [0, 3]], up = t(2.4), dn = t(2.32).reverse();
    M.quad(...up, [0, 1, 0], col('#9fb0b8'), uv, 3, 3, 7, 0, 1); M.quad(...dn, [0, -1, 0], C, uv, 3, 3, 7, 0, 1);
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], L = hyp(q[0] - p[0], q[1] - p[1]), a = Math.atan2(q[1] - p[1], q[0] - p[0]); M.box(p[0], p[1], 0, .05, .05, 0, 2.36, C, 7, 0, 1); const e = { p, q, L, nx: (q[1] - p[1]) / L, nz: -(q[0] - p[0]) / L }; slab(e, 0, L, 2.28, 2.46, .06, C); if (i !== F.bay - 1) { for (const y of [.45, .95]) slab(e, 0, L, y, y + .06, .04, C); addSeg(solidG, p, q, { h: 2.3, t: 'k', w: .05 }); } }
    return; }
  M.at(b.x, b.z); const hs = b.hs, known = !!F.H || !!F.lv, centre = hyp(b.x, b.z) < 330; let cx = 0, cz = 0; for (const p of r) { cx += p[0] / r.length; cz += p[1] / r.length; }
  const nr = (F.fr && nearRoad(cx, cz, 60, s => s.name === F.fr)) || nearRoad(cx, cz, 45, s => s.c < 4 || s.c === 7), street = nr ? nr.r.name : '', old = centre && b.k !== 3 || (OLD.test(street) && b.k !== 1 && hyp(b.x, b.z) < 620), sh = strHash(street), A = Math.abs(ringArea(r));
  const S0 = !known && b.k !== 3 && b.k !== 5 && b.k !== 6 && ((MAP2 && LOWEH[b.i]) || STREETS[street]), S = S0 && (S0.w === undefined || b.x < S0.w) ? S0 : null, free = S && !E0(b, r);
  if (S) { const joined = !free, bun = S.b && free && A > 48 && ghs < S.b, ren = S.t && (ghs * 5.7 % 1) < S.t; F = { ...F, c: ren ? '#e9e4d6' : S.c[Math.floor(ghs * 9.1) % S.c.length], st: ren ? 1 : 0, rc: S.sl ? undefined : S.r && S.r[Math.floor(ghs * 5.3) % S.r.length], sl: S.sl || 0, wt: S.v ? S.wt : 0, ch: A < 34 ? 0 : S.ch, hip: 0, bd: S.bd, fg: A > 40 && (hs * 3.3 % 1) < (S.g || 0) ? 1 : 0, gs: S.gs, bun }; if (S.H && joined) F.H = undefined, F.eave = S.H, F.dm = S.d; if (S.bow && A > 38) F.bwin = 1; }
  // plain houses: storeys, walls and roof from what the map knows, otherwise what is usual on that street
  let k = b.k; if (F.bun) k = 1; if (F.shed || (!known && b.k === 7 && A > 450 && hyp(b.x, b.z) > 700)) k = 3; if (F.sf) k = 2; else if (known && !F.church && (k === 2 || k === 7 || k === 5 || k === 4)) k = 0; let lv = F.lv || b.lv, H, pit = F.pit || .78, wk = 1, st = F.st, wt = F.wt, sl = F.sl;
  if (k === 1) { lv = 1; H = 2.75; } else if (k === 3) { lv = 1; H = 4.8 + hs * 1.8; pit = .2; wk = 3; } else if (k === 5) { lv = 1; H = 2.3; wk = 5; pit = .4; } else if (k === 6) { lv = lv || (A > 700 ? 1 : 2); H = lv === 1 ? 4 : lv * 3.1; pit = .32; } else if (k === 4) { lv = 1; H = A > 300 ? 6.6 : 4.8; pit = 1; } else { lv = lv || (k === 7 && (A > 260 || (!centre && hs < .3) || A < 45) ? 1 : 2); H = lv === 1 ? 2.9 : k === 2 ? lv * 2.95 : old ? lv * 2.7 : lv * 2.55; }
  if (known) { wk = F.shed ? 3 : 1; H = F.H || H; if (F.pit === undefined && b.k !== 3) pit = .78; if (!F.H && lv > 1) H = lv * (lv > 2 ? 2.9 : F.sf ? 2.95 : 2.75); }
  const ft = !OFF && !part && !SEC[id] && !F.own && !F.rg && !F.box && !F.church && !F.coop && !F.hall && !F.rd && !F.flat && !F.arc && k !== 4 && FITR[b.i] && !(F.H && !S && Math.abs(FITR[b.i][6] / 20 - F.H) > 1.6) && !(b.lv > 1 && FITR[b.i][6] / 20 + FITR[b.i][5] * FITR[b.i][4] / 1000 < b.lv * 2.4) && !(F.hip === 1 && !FITR[b.i][7] && !S) && FITR[b.i]; // the real thing, measured from the air
  if (F.eave && !ft) { H = F.eave; lv = 1; }
  if (ft) { const rg = []; for (let i = 0; i < ft.length; i += 8) { const q = ft.slice(i, i + 8); const L = hyp(q[2] - q[0], q[3] - q[1]) || 1, ux = (q[2] - q[0]) / L * .8, uz = (q[3] - q[1]) / L * .8; rg.push([q[0] / 10, q[1] / 10, q[2] / 10, q[3] / 10, q[4] / 10, q[5] / 100, q[6] / 20, q[7] & 1, q[7] >> 1, .4, inPoly(r, q[0] / 10 - ux, q[1] / 10 - uz) ? .15 : .6, inPoly(r, q[2] / 10 + ux, q[3] / 10 + uz) ? .15 : .6]); } const lo = k === 5 ? 1.9 : A > 40 ? 2.35 : 2.1; for (const q of rg) if (q[6] < lo) { const top = q[6] + q[5] * q[4]; q[6] = lo; q[5] = Math.max(.03, (top - lo) / q[4]); } H = rg[0][6]; pit = rg[0][5]; F = { ...F, rg, hip: 0, fg: S ? 0 : F.fg, pit, H: F.H && H }; if (k === 1 && H > 3.7) k = 0; if (k === 1 || k === 5) lv = 1; else if (k !== 3 && !F.lv) { lv = H < 3.5 ? 1 : H < 6.4 ? 2 : H < 9 ? 3 : 4; if (k === 6 && b.A > 700) lv = 1; } }
  if (st === undefined) st = k === 3 ? 1 : k === 4 ? 0 : (old ? ghs < .76 : ghs < .86) ? 0 : 1; if (hyp(b.x + 570, b.z - 1040) < 280 && (b.k === 0 || b.k === 7) && hs < .5) st = 2; // Tilley's timber frames
  if (wt === undefined) wt = k === 4 ? 4 : k === 6 ? 6 : old && k !== 3 ? (ghs < .6 ? 1 : 2) : 0; if (sl === undefined) sl = old ? ghs * 3 % 1 < .55 ? 1 : 0 : 0;
  const C = F.c ? (st === 0 ? soft(F.c) : col(F.c)) : st === 3 ? STONE : wk === 3 ? pick(CLAD, hs) : st === 0 ? (old ? pick(WARM, ghs) : pick(BRICK, (sh + (ghs > .7 ? .3 : 0)) % 1)).clone().multiplyScalar(.95 + hs * .1) : st === 2 ? RENDER[1] : pick(RENDER, ghs), RC = F.rc ? col(F.rc) : k === 3 ? col('#8d9094') : F.flat ? col('#77767a') : sl ? pick(SLATE, ghs * 3.1 % 1) : old ? pick(CLAY, ghs * 7.3 % 1) : pick(TILE, (sh * 5 + ghs * .4) % 1);
  if (F.hip === undefined) F = { ...F, hip: k === 1 ? ghs > .45 : k === 0 && !old && !known && ghs > .84 }; b.h = Math.max(b.h, H);
  // edges: which are shared with a neighbour, and which one is the front
  let fx = 0, fz = 0; if (nr) { const s = nr.s, px = lerp(s.ax, s.bx, nr.t) - cx, pz = lerp(s.az, s.bz, nr.t) - cz, l = hyp(px, pz) || 1; fx = px / l; fz = pz / l; const L = hyp(s.bx - s.ax, s.bz - s.az), n = [(s.bz - s.az) / L, -(s.bx - s.ax) / L], g = Math.sign(n[0] * fx + n[1] * fz) || 1; if (F.fr) { fx = n[0] * g; fz = n[1] * g; } if (F.fd) [fx, fz] = F.fd; }
  const E = []; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L < .05) continue; const nx = (q[1] - p[1]) / L, nz = -(q[0] - p[0]) / L; let n = 0; for (const t of [.15, .5, .85]) { const x = lerp(p[0], q[0], t) + nx * .4, z = lerp(p[1], q[1], t) + nz * .4, o = buildingAt(x, z); if (o && (o !== b || part) && !(o === b && inPoly(r, x, z)) && o.k !== 5) n++; } E.push({ i, p, q, L, nx, nz, f: nx * fx + nz * fz, party: n > 1 }); }
  let front = null; for (const e of E) if (!e.party && e.f > .62) { const mx = (e.p[0] + e.q[0]) / 2, mz = (e.p[1] + e.q[1]) / 2, sc = e.L * e.f + (mx * fx + mz * fz) * 1.2; if (!front || sc > front.sc) { front = e; e.sc = sc; } } b.front = front; b.part = part; b.F = F; EDGES[id] = { e: front || E[0], b, H, E };
  const main = e => e === front || (front && e.f > .62 && e.L > 2.2 && !e.party && Math.abs(((e.p[0] + e.q[0]) - (front.p[0] + front.q[0])) * fx + ((e.p[1] + e.q[1]) - (front.p[1] + front.q[1])) * fz) < 5);
  // the roof
  const simple = r.length === 4 && !ft && !F.flat && !F.coop && !F.hall && !F.rd && k !== 3 && k !== 6; let B = null, ends = [], loft = null, ridgeA = 0;
  if (!F.flat && simple) { let g = E[0].L <= E[1].L ? 0 : 1; const pt = j => (E[j].party ? E[j].L : 0) + (E[j + 2].party ? E[j + 2].L : 0), l0 = E[0].L + E[2].L, l1 = E[1].L + E[3].L, rat = Math.max(l0, l1) / Math.min(l0, l1); if (E.length === 4) { if (Math.abs(pt(0) - pt(1)) > 1) g = pt(0) > pt(1) ? 0 : 1; else if (front && (F.fr || rat < 1.15)) g = E.indexOf(front) % 2 ? 0 : 1; const span = (E[g].L + E[g + 2].L) / 2; if (span < 11.5 || b.k === 4) loft = g; } }
  if (loft !== null) {
    const g = loft, e0 = E[g], e1 = E[(g + 1) % 4], e2 = E[g + 2], e3 = E[(g + 3) % 4], w = (e0.L + e2.L) / 4, rh = Math.min(w * pit, b.k === 4 ? 9 : 4.3), sp = rh / w, m0 = [(e0.p[0] + e0.q[0]) / 2, (e0.p[1] + e0.q[1]) / 2], m1 = [(e2.p[0] + e2.q[0]) / 2, (e2.p[1] + e2.q[1]) / 2], RL = hyp(m1[0] - m0[0], m1[1] - m0[1]), d = [(m1[0] - m0[0]) / RL, (m1[1] - m0[1]) / RL], ho = F.hip && k !== 5, h0 = ho && !e0.party ? Math.min(w * .9, RL / 2 - .1) : 0, h1 = ho && !e2.party ? Math.min(w * .9, RL / 2 - .1) : 0, ov = k === 5 ? .12 : .26, v0 = h0 ? ov : e0.party ? 0 : .1, v1 = h1 ? ov : e2.party ? 0 : .1, sr = hyp(w + ov, rh + ov * sp);
    const eave = e => { const o = e.party ? 0 : ov, s = e === e1 ? 1 : -1, a = e === e1 ? e.p : e.q, z = e === e1 ? e.q : e.p; return [[a[0] + e.nx * o - d[0] * v0, H - o * sp, a[1] + e.nz * o - d[1] * v0], [z[0] + e.nx * o + d[0] * v1, H - o * sp, z[1] + e.nz * o + d[1] * v1], s]; };
    const R0 = [m0[0] + d[0] * (h0 || -v0), H + rh, m0[1] + d[1] * (h0 || -v0)], R1 = [m1[0] - d[0] * (h1 || -v1), H + rh, m1[1] - d[1] * (h1 || -v1)], Vs = []; const nm = hyp(rh, w);
    for (const e of [e1, e3]) { const [a, z] = eave(e); Vs.push([a, z]); M.quad(a, z, R1, R0, [e.nx * rh / nm, w / nm, e.nz * rh / nm], RC, [[0, 0], [RL, 0], [RL - h1, sr], [h0, sr]], RL, sr, 6, hs, 0); if (!e.party) { const s = e === e1; gutter(s ? [a[0], a[2]] : [z[0], z[2]], s ? [z[0], z[2]] : [a[0], a[2]], a[1], z[1], sl || old ? FASCIA[1] : FASCIA[hs * 10 & 1]); } }
    for (const [e, R9, j, h] of [[e0, R0, 0, h0], [e2, R1, 1, h1]]) { const a = Vs[0][j], z = Vs[1][j]; if (h) M.tri(a, z, R9, [e.nx * rh / nm, w / nm, e.nz * rh / nm], RC, [0, 0], [2 * w, 0], [w, sr], RL, sr, 6, hs, 0); else if (!e.party) for (const v of [a, z]) { const nn = [e.nx, 0, e.nz]; DT.at(v[0], v[2]); DT.quad([v[0], v[1] - .15, v[2]], [R9[0], R9[1] - .15, R9[2]], R9, v, nn, sl || old ? FASCIA[1] : FASCIA[hs * 10 & 1], [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); } }
    e0.top = h0 ? null : rh; e2.top = h1 ? null : rh; ends = [[R0, h0 ? 0 : 1, e0.party], [R1, h1 ? 0 : -1, e2.party]]; ridgeA = Math.atan2(d[1], d[0]);
  } else if (!F.flat) {
    B = ranges(b, r, F, H, pit, E); if (F.box) for (const [x0, z0, x1, z1, w, p, HH] of F.box) B.unshift(range(x0, z0, x1, z1, w, p, HH || H, 0, 0, .3, .3, .02)); EDGES[id].B = B; const g = grow(r, E.length === r.length ? E.map(e => e.party ? 0 : k === 3 ? .12 : .26) : r.map(() => 0)); layRoof(g, B, H, RC, hs); if (!OFF && k !== 5) innerWalls(B, r, C, st, hs, H);
    for (let i = 0; i < g.length; i++) if (!E[i] || !E[i].party) { const a = g[i], z = g[(i + 1) % g.length]; if (hyp(z[0] - a[0], z[1] - a[1]) < .3) continue; for (const [t0, y0, t1, y1] of profile(B, a, z, H)) gutter([lerp(a[0], z[0], t0), lerp(a[1], z[1], t0)], [lerp(a[0], z[0], t1), lerp(a[1], z[1], t1)], y0, y1, k === 3 ? RC : sl || old ? FASCIA[1] : FASCIA[hs * 10 & 1]); }
    const m = B[F.box ? F.box.length : 0], e = (l) => [m.x0 + m.dx * l, m.top, m.z0 + m.dz * l]; ends = [[e(m.hip0 ? m.w : 0), m.hip0 ? 0 : 1, 0], [e(m.hip1 ? m.L - m.w : m.L), m.hip1 ? 0 : -1, 0]]; ridgeA = Math.atan2(m.dz, m.dx);
  } else { const y = H - (F.par ? .5 : 0); gRoof(r, y, col('#77767a')); if (!F.par) for (const e of E) if (!e.party) gutter([e.p[0] + e.nx * .06, e.p[1] + e.nz * .06], [e.q[0] + e.nx * .06, e.q[1] + e.nz * .06], H + .08, H + .08, col('#d9d9d4'), .3); }
  // the walls
  const fgs = (F.q ? 1 : 0) + (F.bd ? 2 : 0); b.sf = F.sf || (k === 2 ? [Math.floor(hs * 8)] : null);
  for (const e of E) {
    const { p, q, L, nx, nz } = e, isF = main(e), h2 = isF && known ? .5 : (hs * 13.7 + e.i * .317) % 1; let kk = wk; const sw = isF && F.fst !== undefined ? F.fst : !isF && F.sd !== undefined && (e.top || !e.party) && Math.abs(e.f) < .6 ? F.sd : st, cc = sw === 2 && st !== 2 ? RENDER[1] : sw === 3 && st !== 3 ? col('#b9a488') : C, fl = known || lv > 1 ? lv : 0;
    if (e.party) kk = k === 2 && isF ? 2 : 0; else if (k === 2) kk = isF && L > 2.4 ? 2 : Math.abs(e.f) > .5 || L > 7 ? 1 : 0; else if (wk === 1) kk = Math.abs(e.f) > .55 || !nr || L > 9 ? 1 : 0; else if (wk === 5) kk = e.f > .6 && L > 2 ? 5 : 0; if (k === 4) kk = 4; if (wt === 5) kk = 0;
    let base = H, prof = null; if (B) { prof = profile(B, p, q, H, -nx * .04, -nz * .04); base = Math.min(H, ...prof.map(s => Math.min(s[1], s[3]))); if (base < 1.9) base = 1.9; }
    // where a tall part meets a low one the wall is built in lengths, each with its own height and windows
    let parts = null, dp = null; if (ft && prof && !e.party && L > 3) { const cut = [0]; for (let i = 1; i < prof.length; i++) if (Math.abs(prof[i][1] - prof[i - 1][3]) > .9) { const t = prof[i][0]; if ((t - cut[cut.length - 1]) * L > 1.3 && (1 - t) * L > 1.3) cut.push(t); }
      if (cut.length > 1) { cut.push(1); parts = []; for (let i = 1; i < cut.length; i++) { const a = cut[i - 1], z = cut[i]; let lo = H + 9; for (const [t0, y0, t1, y1] of prof) { const u = Math.max(a, t0), v = Math.min(z, t1); if (v - u > 1e-3) { const y = t => y0 + (y1 - y0) * (t - t0) / (t1 - t0); lo = Math.min(lo, y(u), y(v)); } } parts.push({ a, z, h: Math.max(1.9, Math.min(H, lo)), l: (z - a) * L }); } dp = parts.reduce((m, q) => q.l + q.h > m.l + m.h ? q : m); base = Math.min(...parts.map(q => q.h)); } }
    const f2 = base < H - .4 ? Math.max(1, Math.floor(base / 2.5)) : fl, sty = enc(sw, wt, f2, fgs + ((isF || k === 2) && !F.arc ? 0 : 4));
    WINFO = { front: isF, door: e === front, gable: !!e.top, old, sl, sw, wt, id, hb: hs, b, f: e.f, big: k > 2 && k !== 7 }; const DET = wt === 5 || k === 3 || k === 4 ? 0 : 4096;
    if (parts) { const pt = t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], sh = kk === 2 ? 1 : kk; for (const w of parts) { WINFO = { ...WINFO, door: e === front && w === dp, gable: false }; M.wall(pt(w.a), pt(w.z), 0, w.h, cc, sh, h2, enc(sw, wt, w.h < H - .4 ? Math.max(1, Math.floor(w.h / 2.4)) : fl, fgs + (w === dp && (isF || k === 2) && !F.arc ? 0 : 4)) + (sh === 1 ? DET : 0));
        for (const [t0, y0, t1, y1] of prof) { const u = Math.max(w.a, t0), v = Math.min(w.z, t1); if (v - u < 1e-3) continue; const y = t => y0 + (y1 - y0) * (t - t0) / (t1 - t0), yu = y(u), yv = y(v), A1 = pt(u), Z1 = pt(v); if (yu > w.h + .02 || yv > w.h + .02) M.quad([A1[0], w.h, A1[1]], [Z1[0], w.h, Z1[1]], [Z1[0], Math.max(w.h, yv), Z1[1]], [A1[0], Math.max(w.h, yu), A1[1]], [nx, 0, nz], cc, [[u * L, w.h], [v * L, w.h], [v * L, yv], [u * L, yu]], L, 99, 0, h2, enc(sw, wt)); } } }
    else if (kk === 2) { M.wall(p, q, 0, base, cc, 2, h2, enc(sw, wt, f2, fgs) + DET); if (!F.own) shopRow(e, b, hs, base, ghs); }
    else M.wall(p, q, 0, base, cc, kk, h2, sty + (kk === 1 ? DET : 0));
    if (e.top) { const w = [[0, H], [L, H], [L / 2, H + e.top]]; M.tri([p[0], H, p[1]], [q[0], H, q[1]], [(p[0] + q[0]) / 2, H + e.top, (p[1] + q[1]) / 2], [nx, 0, nz], cc, ...w, L, 99, 0, h2, enc(sw, wt)); }
    if (prof && !parts) for (const [t0, y0, t1, y1] of prof) if (y0 > base + .02 || y1 > base + .02) { const a = [lerp(p[0], q[0], t0), lerp(p[1], q[1], t0)], z = [lerp(p[0], q[0], t1), lerp(p[1], q[1], t1)]; M.quad([a[0], base, a[1]], [z[0], base, z[1]], [z[0], Math.max(base, y1), z[1]], [a[0], Math.max(base, y0), a[1]], [nx, 0, nz], cc, [[t0 * L, base], [t1 * L, base], [t1 * L, y1], [t0 * L, y0]], L, 99, 0, h2, enc(sw, wt)); }
    if (F.par && !e.party) slab(e, -.05, L + .05, H - .12, H + .1, .16, STONEC, .12); else if (known && isF && lv > 1 && !F.fg) slab(e, 0, L, H - .34, H - .16, .13, st === 0 && !F.c ? C : STONEC);
    if (F.bowr && L < 1.7 && !e.party && Math.abs(e.f) < 1.1) { const n = F.lv, sh = H / n; for (let f = 0; f < n; f++) M.wall([p[0] + nx * .03, p[1] + nz * .03], [q[0] + nx * .03, q[1] + nz * .03], f * sh + .75, f * sh + sh - .5, GLASS, 8, hs, 0); }
    // doors, porches, dormers and gables on the front
    if (e === front && k !== 3 && k !== 5 && wt !== 5 && !F.hall && !F.arc) { const L1 = dp ? dp.l : L, nb = Math.max(1, Math.floor(L1 / 2.9)), dx = (dp ? dp.a * L : 0) + (Math.floor(h2 * nb * .999) + .5) * L1 / nb, py = F.pit || (B ? B[0].pit : pit);
      b.door = [e, F.por && L > 3.2 && F.sf ? L / 2 : dx]; if (F.por && L > 3.2) porch(e, F.sf ? L / 2 : dx, F); else if ((k === 0 || k === 1) && kk === 1 && L1 > 2.9 && wt !== 6 && wt !== 7) doorcase(e, dx, old ? WHITE : FASCIA[0], old);
      if (F.bwin && L > 3.8 && !dp) { const di = Math.floor(h2 * nb * .999), s = OFF ? (dx > L / 2 ? L * .27 : L * .73) : ((di ? di - 1 : 1) + .5) * L / nb; if (Math.abs(s - dx) > 1.5 && s < L) bayWin(e, s, C); }
      if (F.bow) for (const t of F.bow) bow(e, t * L, H, C, st, hs); if (!F.flat && !F.rd && (prof ? prof.every(q => Math.abs(q[1] - H) < .4 && Math.abs(q[3] - H) < .4) : !e.top)) { for (let j = 0; j < (F.dm || 0); j++) dormer(e, (j + .5) * L / F.dm, H, py, WHITE, RC, hs); const gn = F.fg || 0; for (let j = 0; j < gn; j++) { const gs = F.gs === undefined ? st : F.gs, w = Math.min(L / gn / 2 - .15, 2.6); if (w > .7) frontGable(e, (j + .5) * L / gn, w, H, F.gp || .95, py, gs === 2 && st !== 2 ? RENDER[1] : gs === 1 && st !== 1 ? WHITE : C, gs, RC, hs, gs === 2 ? col('#26221f') : WHITE); } }
      if (F.ped) pediment(e, L / 2, L * .17, H - .1, L * .17 * .55, .3, C); }
  }
  // chimneys: one over each shared wall, at both ends of older houses
  const nch = F.ch !== undefined ? F.ch : k === 2 || k === 0 || k === 7 ? (A < 34 || k === 7 && A > 260 ? 0 : old ? 2 : hs < .6 ? 1 : 0) : 0; if (nch && ends.length) for (const j of nch > 1 ? [0, 1] : [ghs > .5 ? 1 : 0]) { const [e, s, pt] = ends[j]; if (pt && j === 0 && nch > 1 && ghs < .8) continue; const o = .42 * s; if (b.i === W.b.length && j) continue; M.at(b.x, b.z); stack(e[0] + Math.cos(ridgeA) * o, e[2] + Math.sin(ridgeA) * o, ridgeA, e[1] - .9, e[1] + (old ? 1.35 : .8), st === 1 || F.c && st === 0 && col(F.c).r > .6 ? WARM[2] : C, old); }
}

// ---------- landmarks, built by hand from photographs ----------
const near = (id, x, z) => { let b = null, d = 1e9; for (const e of EDGES[id].E) { const q = hyp((e.p[0] + e.q[0]) / 2 - x, (e.p[1] + e.q[1]) / 2 - z); if (q < d) { d = q; b = e; } } return b; };
function disc(x, y, z, nx, nz, r, C) { const q = i => { const a = i / 14 * 2 * Math.PI; return [x + nz * Math.cos(a) * r, y + Math.sin(a) * r, z - nx * Math.cos(a) * r]; }; for (let i = 0; i < 14; i++) M.tri([x, y, z], q(i), q(i + 1), [nx, 0, nz], C, [0, 0], [0, 0], [0, 0], 1, 1, 7, 0, 1); }
function spire(x, z, r, y0, y1, C, n = 8, a0 = 0, k = 7) { for (let i = 0; i < n; i++) { const u = a0 + i / n * 2 * Math.PI, v = a0 + (i + 1) / n * 2 * Math.PI, m = (u + v) / 2, s = r / (y1 - y0), L = hyp(1, s); M.tri([x + Math.cos(u) * r, y0, z + Math.sin(u) * r], [x + Math.cos(v) * r, y0, z + Math.sin(v) * r], [x, y1, z], [Math.cos(m) / L, s / L, Math.sin(m) / L], C, [0, 0], [r, 0], [r / 2, y1 - y0], 9, 99, k, .4, 0); } }
function clockFace(x, z, a, off, y, r) { for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2, nx = Math.cos(t), nz = Math.sin(t); disc(x + nx * off, y, z + nz * off, nx, nz, r, col('#15171a')); disc(x + nx * (off + .02), y, z + nz * (off + .02), nx, nz, r * .82, WHITE); const h = (l, th) => { const u = Math.sin(th) * l, v = Math.cos(th) * l, w = .035 * r / .5, X = x + nx * (off + .04), Z = z + nz * (off + .04), P = (c, d) => [X + nz * c, y + d, Z - nx * c]; M.quad(P(-w * Math.cos(th), w * Math.sin(th)), P(w * Math.cos(th), -w * Math.sin(th)), P(u + w * Math.cos(th), v - w * Math.sin(th)), P(u - w * Math.cos(th), v + w * Math.sin(th)), [nx, 0, nz], col('#15171a'), [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); }; h(r * .7, 1); h(r * .5, 5.2); } }
function tower(x, z, a, h, y1, C, st, bat) { solidBox(x, z, a, h, h, y1); M.box(x, z, a, h, h, 0, y1, C, 0, .3, enc(st)); const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, z + u * s + v * c]; M.box(x, z, a, h + .15, h + .15, y1 - .3, y1, C, 7, 0, 1); for (const y of [y1 * .36, y1 * .66]) M.box(x, z, a, h + .1, h + .1, y, y + .18, C, 7, 0, 1); if (bat) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = -h + (j + .5) * h / 2, q = [[u, -h], [h, u], [-u, h], [-h, -u]][i], p = at(...q); M.box(p[0], p[1], a + (i & 1 ? Math.PI / 2 : 0), h * .16, .18, y1, y1 + .75, C, 7, 0, 1); } return at; }
function landmarks() {
  // Co-op, Morris Central: brick supermarket, green gable over an arched entrance, clock turret
  if (EDGES[0]) { M.at(162, 77); const e = near(0, 147.7, 65.25), L = e.L, h = 3.7, rise = 2.42, lime = col('#78b81e'); face(e, [[.02, h - .42], [L - .02, h - .42], [L - .02, h], [L / 2, h + rise - .12], [.02, h]], .12, lime);
    const t = sign('the co-operative food', '#ffffff', '#5a8c17'), p = on(e, .5, .16, h + .62); board(t, p[0], p[1], p[2], e.nx, e.nz, 5.2, .65); archWin(e, L / 2, 0, 1.35, 2.15, soft('#6d3629'), 1.5); slab(e, L / 2 - .06, L / 2 + .06, 0, 2.2, .14, WHITE); slab(e, L / 2 - 2.1, L / 2 + 2.1, 2.15, 2.28, .16, WHITE);
    slab(e, .7, 1.7, .2, 1.9, .3, col('#1d3a8a')); slab(e, L - 1.75, L - .8, .9, 2.4, .1, col('#a51d22')); const c = on(e, .5, -3, 0), a = Math.atan2(e.nz, e.nx); M.box(c[0], c[2], a, .72, .72, 5.4, 6.35, WHITE, 7, 0, 1); M.box(c[0], c[2], a, .6, .6, 6.35, 7.6, WHITE, 7, 0, 1); M.box(c[0], c[2], a, .76, .76, 7.6, 7.72, WHITE, 7, 0, 1); clockFace(c[0], c[2], a, .61, 6.95, .46); spire(c[0], c[2], 1, 7.72, 8.75, col('#5c6066'), 4, a + Math.PI / 4); M.box(c[0], c[2], a, .02, .02, 8.7, 9.5, col('#222'), 7, 0, 1);
    const g = near(0, 145.75, 74.5); slab(g, .3, g.L - .3, .55, 2.6, .05, col('#e8e8e2')); face(g, [[.4, .65], [g.L - .4, .65], [g.L - .4, 2.5], [.4, 2.5]], .08, GLASS, 8, 0, .8, 9, 2); slab(g, .1, g.L - .1, 2.75, 2.9, 1.5, WHITE); slab(g, 0, g.L, 3.35, 4.25, .1, soft('#8c4a37'), .1); for (const m of [.3, g.L - .3]) slab(g, m - .06, m + .06, 0, 2.75, 1.45, WHITE, -1.33);
    const w = near(0, 160.5, 95.5); for (let m = 4; m < w.L - 3; m += 5.6) { face(w, [[m, 1.7], [m + 2.2, 1.7], [m + 2.2, 2.6], [m, 2.6]], .05, GLASS, 8, 0, .8, 2.2, .9); slab(w, m - .1, m + 2.3, 1.58, 1.7, .1, STONEC); } const s2 = sign('the co-operative food', '#ffffff', '#5a8c17'), k = on(w, w.p[1] < w.q[1] ? .2 : .8, .1, 3.15); board(s2, k[0], k[1], k[2], w.nx, w.nz, 5.6, .7);
    for (let m = .6; m < L; m += 1.45) if (Math.abs(m - L / 2) > .5) { const b = on(e, m / L, 3.1, 0); solidBox(b[0], b[2], 0, .07, .07, .95); M.box(b[0], b[2], 0, .07, .07, 0, .95, col('#1b1c1e'), 7, 0, 1); M.box(b[0], b[2], 0, .075, .075, .72, .8, WHITE, 7, 0, 1); }
    const B = EDGES[0].B; if (B) { const m = B[1], sd = m.P[0][1] + m.P[0][0] < m.P[1][1] + m.P[1][0] ? m.P[0] : m.P[1], gl = hyp(sd[0], sd[1]), dn = [-sd[0] / gl, -sd[1] / gl]; for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) { const u = m.L * .27 + i * 1.75, v = 3.2 + r * 1.85, P = (a, b) => [m.x0 + m.dx * (u + a) + dn[0] * (v + b), m.z0 + m.dz * (u + a) + dn[1] * (v + b)], q = [P(0, 0), P(1.65, 0), P(1.65, 1.7), P(0, 1.7)].map(o => [o[0], at3(sd, ...o) + .1, o[1]]), n = hyp(gl, 1); M.quad(...q, [-sd[0] / n, 1 / n, -sd[1] / n], col('#141b2b'), [[0, 0], [1.65, 0], [1.65, 1.7], [0, 1.7]], 1.65, 1.7, 8, .1, 9); } } }
  const label = (id, text, fg, bg, y, w, h, t = .5, ed) => { if (!EDGES[id]) return; const e = ed || EDGES[id].e, p = on(e, t, .1, y); M.at(p[0], p[2]); board(sign(text, fg, bg), p[0], p[1], p[2], e.nx, e.nz, Math.min(w, e.L * .9), h); };
  // Adams House: stone bands, tall arched windows in the end gables, a pedimented blue door
  if (EDGES[409]) { const S = col('#c4ad86'), a = near(409, -307.8, 13.2), b = near(409, -317.8, 29.8), m = near(409, -313.6, 21.1); M.at(-315, 20); for (const e of [a, b]) { archWin(e, e.L / 2, 4.7, 7, .95, S, .9); slab(e, .1, e.L - .1, 4, 4.2, .1, S); }
    slab(m, 0, m.L, 4, 4.2, .08, S); const c = m.L / 2; slab(m, c - 1.5, c + 1.5, 0, 3, .35, S); slab(m, c - .75, c + .75, 0, 2.5, .4, col('#24479a')); face(m, [[c - 1.8, 3], [c + 1.8, 3], [c, 4.1]], .4, S); slab(m, c - .7, c + .7, 5.2, 7, .1, S); }
  // Cemetery chapel: a wide arched door, a stone roundel and timber in the gable
  if (EDGES[516]) { const e = EDGES[516].E.filter(e => e.L < 8.5).reduce((a, q) => q.nx > a.nx ? q : a), L = e.L; M.at(182, -697); archWin(e, L / 2, .02, 1.7, .95, soft('#8c3324'), 1); face(e, archPts(L / 2, .02, 1.7, .85, 1), .1, col('#4a1f22')); slab(e, .2, L - .2, 3, 3.16, .1, soft('#8c3324')); const p = on(e, .5, .1, 4.75); disc(p[0], 4.75, p[2], e.nx, e.nz, 1.15, soft('#7d2f24')); const p2 = on(e, .5, .14, 0); disc(p2[0], 4.75, p2[2], e.nx, e.nz, .95, col('#a89a86')); }
  // Isherwoods Way flats: the white corner tower with a pointed slate roof
  if (EDGES[385]) { const x = 378.6, z = -69.4, a = Math.atan2(14, 21.8); M.at(x, z); solidBox(x, z, a, 2.9, 2.9, 9.3); M.box(x, z, a, 2.9, 2.9, 0, 9.3, col('#f0eee8'), 1, .4, enc(1, 0, 3)); spire(x, z, 4.6, 9.3, 12.2, SLATE[0], 4, a + Math.PI / 4, 6); }
  // names on the places the map leaves plain
  const S9 = i => EDGES[i] && EDGES[i].e; hawkestone(); label(312, 'HAWKINS MOTORS', '#ffffff', '#1f3f8f', 3.7, 5, .55); label(499, 'ROBINSON & YOUNG', '#ffffff', '#1b1d22', 4.4, 6, .7); label(448, 'IAN CLIFFE LAWNMOWERS', '#1f5a34', '#f1f0ea', 3.1, 3.6, .45); label(271, 'HANMER AUTOS', '#ffffff', '#20242b', 3.3, 4.6, .55); label(6, 'WEM MEDICAL PRACTICE', '#ffffff', '#1f5f8a', 2.8, 3.8, .45);
  // the two business park gateways
  const arch = (x, z, w, h, text) => { const n = nearRoad(x, z, 60); if (!n) return; const s = n.s, L = hyp(s.bx - s.ax, s.bz - s.az), d = [(s.bx - s.ax) / L, (s.bz - s.az) / L], px = -d[1], pz = d[0], cx = lerp(s.ax, s.bx, n.t), cz = lerp(s.az, s.bz, n.t), a = Math.atan2(pz, px), C = col('#3f4a4c'); M.at(cx, cz); for (const g of [-1, 1]) { solidBox(cx + px * w * g, cz + pz * w * g, a, .1, .1, h); M.box(cx + px * w * g, cz + pz * w * g, a, .1, .1, 0, h, C, 7, 0, 1); } for (let i = 0; i < 10; i++) { const u = (i + .5) / 5 - 1, y = h + Math.cos(u * Math.PI / 2) * .55; M.box(cx + px * w * u, cz + pz * w * u, a, w / 10 + .02, .04, y - .12, y + .5, col('#d8d3b4'), 7, 0, 1); } const t = sign(text, '#2f4a3a', '#e4dfc2'); for (const g of [1, -1]) board(t, cx + d[0] * .08 * g, h + .72, cz + d[1] * .08 * g, d[0] * g, d[1] * g, w * 1.5, .5); };
  arch(72, -136, 3.6, 4.4, 'WEM BUSINESS PARK'); arch(928, 186, 4, 4.6, 'ASTON ROAD BUSINESS PARK');
  // Town Hall: tall red gable, three arches, stone window group, corner turret and chimney
  if (EDGES[190]) { M.at(0, 0); const e = near(190, -1.35, 10.9), L = e.L, S = col('#c4a983'), h = 7.4, top = h + 5.06; for (const x of [L * .19, L * .5, L * .81]) archWin(e, x, 0, 2.05, 1.12, S, .8); slab(e, 0, L, 3.62, 3.86, .14, S); slab(e, 0, L, 7.28, 7.48, .14, S); slab(e, L / 2 - 2.6, L / 2 + 2.6, 4.35, 4.6, .2, S); archWin(e, L / 2, 4.6, 7.1, .85, S); for (const s of [-1, 1]) { face(e, [[L / 2 + s * 1.85 - .72, 4.6], [L / 2 + s * 1.85 + .72, 4.6], [L / 2 + s * 1.85 + .72, 6.95], [L / 2 + s * 1.85 - .72, 6.95]], .06, S); face(e, [[L / 2 + s * 1.85 - .52, 4.7], [L / 2 + s * 1.85 + .52, 4.7], [L / 2 + s * 1.85 + .52, 6.75], [L / 2 + s * 1.85 - .52, 6.75]], .09, GLASS, 8, 0, .7, 1.04, 2); }
    archWin(e, L / 2, 9.3, 9.5, .42, S); for (const s of [0, 1]) { const x0 = s ? L + .1 : -.1; face(e, [[x0, h - .05], [L / 2, top - .02], [L / 2, top + .3], [x0, h + .3]], .16, S); } const f = on(e, .5, .05, top); M.box(f[0], f[2], 0, .16, .16, top + .2, top + .8, S, 7, 0, 1); spire(f[0], f[2], .3, top + .8, top + 1.3, S, 8);
    const w = e.p[0] < e.q[0] ? 0 : 1, tu = on(e, w ? 1 - .05 : .05, -.4, 0), a = Math.atan2(e.nz, e.nx); solidBox(tu[0], tu[2], a, .95, .95, 8.6); M.box(tu[0], tu[2], a, .95, .95, 0, 8.6, soft('#b04c30', .68), 0, .4, enc(0)); M.box(tu[0], tu[2], a, 1.08, 1.08, 8.5, 8.75, S, 7, 0, 1); spire(tu[0], tu[2], 1.05, 8.75, 9.6, col('#7b8a86'), 8); spire(tu[0], tu[2], .7, 9.25, 10.2, col('#7b8a86'), 8); M.box(tu[0], tu[2], 0, .03, .03, 10, 12.4, col('#e6e6e2'), 7, 0, 1);
    const ch = on(e, w ? .06 : .94, -1.6, 0); stack(ch[0], ch[2], a, 7, 13.2, soft('#b04c30', .68), 1); const t = sign('WEM TOWN HALL', '#2a1d18', '#d8c4a0'), p = on(e, .5, .17, 3.95); board(t, p[0], p[1] + .08, p[2], e.nx, e.nz, 3.4, .42); }
  // Baptist chapel, Chapel Street: stone front with a lunette in the gable
  if (EDGES[418]) { M.at(2, 77); const { e } = EDGES[418], L = e.L; archWin(e, L / 2, 7.9, 7.95, .95); slab(e, 0, L, 3.55, 3.75, .1, STONEC); slab(e, 0, L, 6.65, 6.9, .16, STONEC); const p = on(e, .5, .12, 4.1); board(sign('WEM BAPTIST CHURCH', '#23304a', '#cbb99b'), p[0], p[1], p[2], e.nx, e.nz, 4.2, .5); for (const m of [.25, L - .25]) slab(e, m - .25, m + .25, 0, 6.7, .12, STONEC); }
  // Chapel Court, Noble Street: gothic corner turret
  if (EDGES['325.0']) { const { e, H } = EDGES['325.0'], w = e.p[0] < e.q[0] ? .06 : .94, t = on(e, w, -.5, 0), C = soft('#a2432f'); M.at(-120, -40); solidBox(t[0], t[2], .1, .62, .62, H + 3.2); M.box(t[0], t[2], .1, .62, .62, 0, H + 3.2, C, 0, .4, enc(0)); M.box(t[0], t[2], .1, .75, .75, H + 1.6, H + 1.85, STONEC, 7, 0, 1); M.box(t[0], t[2], .1, .75, .75, H + 3.1, H + 3.3, STONEC, 7, 0, 1); spire(t[0], t[2], .85, H + 3.3, H + 7.6, col('#565a60'), 8, 0, 6); for (const m of [.3, .7]) archWin(e, m * e.L, 1.5, 3, .55); }
  // Parish church: west tower with battlements, clock and pinnacles
  { M.at(-96, 64); const x = -96.2, z = 64.3, a = Math.atan2(-7, -2.7), S = col('#a0988a'), y = 18.5, at = tower(x, z, a, 3.55, y, S, 3, 1), c = Math.cos(a), s = Math.sin(a); churchAt = [x, z]; for (const [u, v] of [[-3.4, -3.4], [3.4, -3.4], [3.4, 3.4], [-3.4, 3.4]]) { const p = at(u, v); solidBox(p[0], p[1], a + Math.PI / 4, .55, .55, 11); M.box(p[0], p[1], a + Math.PI / 4, .55, .55, 0, 11, S, 0, .3, enc(3)); M.box(p[0], p[1], a, .33, .33, y - .4, y + 1.7, S, 7, 0, 1); spire(p[0], p[1], .42, y + 1.7, y + 3.3, S, 4, a + Math.PI / 4); }
    clockFace(x, z, a, 3.6, 10.2, .85); for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2, n = [Math.cos(t), Math.sin(t)], e = { p: [x + n[0] * 3.55 + n[1] * 3, z + n[1] * 3.55 - n[0] * 3], q: [x + n[0] * 3.55 - n[1] * 3, z + n[1] * 3.55 + n[0] * 3], L: 6, nx: n[0], nz: n[1] }; for (const m of [2.25, 3.75]) { face(e, archPts(m, 13.2, 15.4, .72, .9), .04, col('#c2ae94')); face(e, archPts(m, 13.4, 15.3, .5, .75), .07, col('#2b2622')); } } M.box(x, z, 0, .03, .03, y, y + 4.5, col('#ddd'), 7, 0, 1); }
  // Methodist church, Aston Street: brick tower with a lead spire
  if (EDGES[443]) { const { e } = EDGES[443], p = on(e, .16, -1.7, 0), a = Math.atan2(e.nz, e.nx), C = soft('#a2432f'); M.at(p[0], p[2]); const at = tower(p[0], p[2], a, 1.75, 11, C, 0, 1); spire(p[0], p[2], 1.35, 11, 18, col('#77807f'), 8); for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2, n = [Math.cos(t), Math.sin(t)], q = { p: [p[0] + n[0] * 1.75 + n[1] * 1.75, p[2] + n[1] * 1.75 - n[0] * 1.75], q: [p[0] + n[0] * 1.75 - n[1] * 1.75, p[2] + n[1] * 1.75 + n[0] * 1.75], L: 3.5, nx: n[0], nz: n[1] }; for (const m of [1.1, 2.4]) archWin(q, m, 8, 9.4, .38); } }
  // Castle Hotel lettering, church hall arcade, library name, mill chimney
  if (EDGES[224]) { const { e } = EDGES[224], p = on(e, .5, .06, 6.35); board(sign('THE CASTLE HOTEL', '#1a1a1a', '#eceae3'), p[0], p[1], p[2], e.nx, e.nz, 6, .62); }
  if (EDGES[371]) { const { e } = EDGES[371], n = Math.max(1, Math.floor(e.L / 2.9)); M.at(-117, 50); for (let i = 0; i < n; i++) archWin(e, (i + .5) * e.L / n, .5, 2.2, 1.15, STONEC, .75); }
  if (EDGES[3]) { const { e } = EDGES[3], p = on(e, .5, .1, 3.45); M.at(173, -50); archWin(e, e.L / 2, 0, 1.7, .9); board(sign('MORGAN LIBRARY', '#3a2a20', '#cbb99b'), p[0], p[1], p[2], e.nx, e.nz, 3, .37); }
  if (EDGES[1183]) { const b = EDGES[1183].b, x = b.bb[2] + 1.6, z = lerp(b.bb[1], b.bb[3], .5); M.at(x, z); for (let i = 0; i < 6; i++) M.box(x, z, .1, 1.15 - i * .1, 1.15 - i * .1, i * 4, i * 4 + 4, soft('#92503c'), 0, .4, enc(0)); M.box(x, z, .1, .85, .85, 23.6, 24.2, col('#7a4332'), 7, 0, 1); }
}
let trimG = null;
function hawkestone() { // the Hawkestone Arms, 97 New Street, after the pub guide's photograph: three bays, a navy pillared doorway in the middle, navy lintels and band, gold lettering
  if (!EDGES[14]) return; const { e, E } = EDGES[14], L = e.L, m = L / 2, N = col('#26345c'), D = col('#17130f'), side = E.find(q => q.nz < -.9 && q.p[0] > 104 && q.L > 8); M.at(113, -472); slab(e, 0, L, 3.12, 3.26, .1, N); slab(e, 0, L, 0, .22, .07, N); for (const s of [-1, 1]) { slab(e, m + s * .78 - .13, m + s * .78 + .13, 0, 2.5, .2, N); slab(e, m + s * .78 - .17, m + s * .78 + .17, 0, .3, .24, N); slab(e, m + s * .78 - .17, m + s * .78 + .17, 2.38, 2.5, .24, N); } slab(e, m - 1.05, m + 1.05, 2.5, 2.74, .26, N); slab(e, m - 1.18, m + 1.18, 2.74, 2.82, .42, N);
  for (const t of [1, 3, 5]) { const x = L * t / 6; if (t !== 3) { slab(e, x - .72, x + .72, 2.42, 2.72, .07, N); slab(e, x - .68, x + .68, .74, .84, .12, N); } slab(e, x - .68, x + .68, 5.42, 5.7, .07, N); }
  const g = sign('HAWKESTONE ARMS', '#e0b04a', '#17130f'), p = on(e, .8, .12, 2.96); slab(e, L * .8 - 1.75, L * .8 + 1.75, 2.76, 3.14, .1, D); board(g, p[0], p[1], p[2], e.nx, e.nz, 3.45, .42); { const h = on(e, .1, .62, 4.35), q = on(side, 1 - 3.57 / side.L, .09, 4.5), k = sign('HAWKESTONE', '#e0b04a', '#1d3328'), a = sign('ARMS', '#e0b04a', '#1d3328'); slab(e, L * .1 - .035, L * .1 + .035, 3.75, 4.95, 1.1, col('#1d3328'), -.14); slab(e, L * .1 - .025, L * .1 + .025, 5.02, 5.07, 1.2, col('#1b1b1c')); for (const s of [-1, 1]) { board(k, h[0] - e.nz * s * .045, h[1] + .15, h[2] + e.nx * s * .045, -e.nz * s, e.nx * s, .92, .27); board(a, h[0] - e.nz * s * .045, h[1] - .15, h[2] + e.nx * s * .045, -e.nz * s, e.nx * s, .56, .27); } slab(side, side.L - 4.52, side.L - 2.62, 4, 5, .07, col('#5a1f28')); board(sign('HAWKESTONE', '#e8d9a8', '#5a1f28'), q[0], 4.72, q[2], side.nx, side.nz, 1.8, .46); board(sign('ARMS', '#e8d9a8', '#5a1f28'), q[0], 4.27, q[2], side.nx, side.nz, 1.0, .46); }
  const r = rng(97); for (const t of [.07, .4, .6, .93]) { const q = on(e, t, .42, 2.05), F = ['#c9327a', '#e8a8cc', '#7c2a8f', '#4d6e2e', '#3c5a26']; slab(e, L * t - .015, L * t + .015, 2.6, 2.63, .45, col('#1b1b1c')); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * .22, y = q[1] - .18 + r() * .36; DT.at(q[0], q[2]); DT.box(q[0] + Math.cos(a) * d, q[2] + Math.sin(a) * d, a, .045, .045, y, y + .08, col(F[i % 5]), 7, 0, 1); } }
  for (const [x, z] of [[112.9, -476], [107.6, -477.2], [111.6, -468.6]]) stack(x, z, .2, 6.2, 10.1, col('#96533f'), 1);
}
function trimMeshes() { trimG = DT.meshes(wallMat); for (const m of trimG.children) { m.castShadow = false; m.geometry.computeBoundingSphere(); } return trimG; }
function stepTrim(x, z) { for (const m of trimG.children) { const c = m.geometry.boundingSphere; m.visible = hyp(c.center.x - x, c.center.z - z) < 150 + c.radius; } }
