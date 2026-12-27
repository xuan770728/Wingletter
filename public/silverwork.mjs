// The two settings share the insect's 960-unit drawing board. Their bounds
// define individual pivots, so either half can also be worn loose, as a pin.
const settings={
 wire_fore:[716,290,223,[
  'M505 476 C535 399 572 339 654 291 C742 227 738 115 877 92 C935 73 912 159 902 186 C891 215 929 223 918 274 C911 307 925 330 891 362 C872 385 888 435 822 451 C712 479 605 477 505 476',
  'M507 474 C575 384 603 337 715 304 Q800 279 849 204 Q888 149 904 103 M706 304 Q769 296 788 311 C832 337 889 320 918 274',
  'M505 476 Q630 445 680 413 C748 371 798 383 859 329 Q873 316 892 314 M677 414 Q781 409 807 398 Q869 368 891 362',
  'M524 473 Q582 467 632 460 Q669 454 744 469 M642 454 Q695 428 790 460 M732 222 Q815 138 891 183',
  'M554 389 Q599 324 606 275 Q611 253 623 265 M591 318 Q570 333 571 350 M629 299 Q645 278 631 249 Q626 235 632 228',
  'M851 227 C856 208 884 199 896 205 M895 192 C901 161 940 151 917 112 M587 400 Q650 370 681 329'
 ]],
 wire_aft:[699,671,210,[
  'M503 473 C636 479 767 441 831 537 C877 606 851 707 802 775 C780 807 771 812 742 822 C703 838 705 884 643 863 C582 849 559 789 550 721 C544 668 526 526 503 473',
  'M503 473 C548 488 647 551 712 549 C770 548 805 572 854 614 M798 570 Q834 586 844 553',
  'M507 475 C600 503 630 629 711 653 C741 664 769 716 802 775 M710 654 Q759 689 839 690 M759 466 Q819 489 831 537',
  'M508 478 C572 553 583 604 573 670 Q564 719 611 761 C648 790 666 846 688 861 M595 554 Q587 613 650 654 Q709 695 677 807 Q672 837 706 849',
  'M542 562 C553 603 525 651 555 692 M579 638 Q557 661 550 721 M617 764 Q610 812 645 861 M641 762 Q670 803 742 822 M745 710 Q791 744 760 813 M708 549 Q746 577 781 651'
 ]]
}
function wire(c,d,w=2.1){
 const p=new Path2D(d),light=c.createLinearGradient(0,0,826,673)
 const colors=['#897662','#fefbfa','#bcad98','#fff5df','#ada5a0','#eef7ff']
 for(let i=0;i<=30;i++)light.addColorStop(i/30,colors[i%6])
 c.lineCap=c.lineJoin='round'
 c.strokeStyle='#211d22c0';c.lineWidth=w+1.1;c.stroke(p)
 c.strokeStyle=light;c.lineWidth=w;c.stroke(p)
 c.save();c.translate(-.32,-.48)
 c.strokeStyle='#fff9e4bc';c.lineWidth=w*.35;c.stroke(p);c.restore()
}
// A translucent dried leaf. Secondary veins fan off a bending midrib. A
// jittered hexagonal network between them stays fixed across all renders.
function leaf(c){
 const outline='M8 129 C48 113 52 49 118 52 C169 55 179 84 237 89 C198 107 183 177 125 181 C73 186 56 144 8 129Z'
 c.save();c.clip(new Path2D(outline))
 const skin=c.createLinearGradient(32,60,185,180)
 skin.addColorStop(0,'#e5d5bd22');skin.addColorStop(.45,'#e9e6e035');skin.addColorStop(1,'#c9bbad0b')
 c.fillStyle=skin;c.fillRect(0,0,240,210)
 let seed=171
 const random=()=>((seed=seed*48271%2147483647)/2147483647-.5)
 const row=i=>Array.from({length:44},(_,j)=>[j*5.7+random()*3.4,i*8.6+((j+i)%2)*2.9+random()*3])
 c.beginPath()
 let prev=row(0)
 for(let i=1;i<24;i++){
  const line=row(i)
  for(let j=1;j<line.length;j++){
   c.moveTo(...line[j-1]);c.lineTo(...line[j])
   if((i+j)%2===0)c.lineTo(...prev[j])
  }
  prev=line
 }
 c.strokeStyle='#eae6de90';c.lineWidth=.74;c.stroke()
 c.beginPath()
 for(const s of [-1,1])for(let i=0;i<13;i++){
  const x=23+i*14+(s===-1?6:0),y=129-Math.sin((x-12)/224*Math.PI)*9-(x-12)*.17
  const dx=57+random()*36
  c.moveTo(x,y);c.bezierCurveTo(x+dx*.45,y+s*6,x+dx*.75,y+s*53,x+dx+19,y+s*62)
  for(let j=1;j<4;j++){
   const f=j*.19
   c.moveTo(x+dx*f*1.2,y+s*f*f*(124-59*f))
   c.quadraticCurveTo(x+dx*f+24,y+s*f*53,x+dx*f+44,y+s*(f*53+16))
  }
 }
 c.lineWidth=1.22;c.strokeStyle='#f4e9dad2';c.stroke()
 c.restore()
 wire(c,outline,1.65)
 wire(c,'M4 129 C87 102 144 112 236 89',2.35)
}
export function metalwork(c,id,x,y,w,h){
 c.save();c.translate(x,y)
 if(id==='wire_leaf'){
  c.scale(w/240,h/240);leaf(c)
 }else{
  const [cx,cy,r,paths]=settings[id]
  c.scale(w/(2*r),h/(2*r));c.translate(r-cx,r-cy)
  paths.forEach((path,i)=>wire(c,path,i===0?2.55:i<3?2.13:1.63))
 }
 c.restore()
}
