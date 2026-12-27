// An empty desk has no recipe. Only a deliberate selection creates a v1 piece.
// Drafts and received letters use their original normalized data instead.
import {normalize} from './model.mjs'

export function freshPiece(species){
 return normalize({species,title:'无题',ink:'blue',frame:'minuit',paper:'night',
  scale:1,damage:'none',repair:'none',items:[],note:'',signature:'',strokes:[]})
}

export function savedDraft(value){
 if(!value?.piece)return null
 try{return {piece:normalize(value.piece),editId:value.editId??null}}
 catch{return null}
}
