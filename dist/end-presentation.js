export function endPresentation(reason,isRecord){
 if(reason==='ctps')return {title:'DEU CLT!',message:'Você esbarrou em uma carteira de trabalho. Volte ao início se não quiser ser CLT.',primary:'↩ VOLTAR AO INÍCIO',homeHidden:true};
 return {title:'DEU CAOS!',message:isRecord?'Novo recorde! O plenário nunca viu tantas gravatas.':'A sessão acabou. Tente bater seu recorde!',primary:'↻ JOGAR NOVAMENTE',homeHidden:false};
}
