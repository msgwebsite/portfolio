// The point field is drawn once. The browser scales it with the portrait.
(() => {
  const pen = document.querySelector('#field').getContext('2d');
  pen.scale(2, 2);
  let seed = 981233;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const {sin,cos,PI} = Math;
  const dot = (x,y,r,color) => {
    pen.beginPath();
    pen.arc(x,y,r,0,2*PI);
    pen.fillStyle=color;
    pen.fill();
  };
  const wave = (x,v) => 242 + 88*sin(x*.0105 - 2.1 + v*1.85) + 53*sin(x*.0055+v*3.8) + 97*v;
  for (let row=0; row<40; row++) {
    const v = row/39-.5;
    for (let i=0; i<177; i++) {
      const x = i*5.2+15*sin(v*5+i*.032);
      const y = wave(x,v);
      const a = .23+.27*(1+cos(row*.21+1.5));
      dot(x,y,.85+.32*sin(x*.013+v*4),'rgba(55,129,248,'+a+')');
    }
  }
  for(let i=0; i<620; i++) {
    const x=rnd()*900, y=wave(x,rnd()-.5)+(rnd()-.5)*185;
    dot(x,y,.44+rnd()**3*1.4,'rgba(75,144,255,'+(.15+rnd()*.43)+')');
  }
  for(let i=0; i<20; i++) {
    const n=i/20;
    pen.beginPath();
    pen.moveTo(0,135+n*172);
    pen.bezierCurveTo(255,465-n*70,225,104+n*160,470,247);
    pen.bezierCurveTo(660,326-n*215,760,340+n*72,910,147+n*270);
    pen.strokeStyle='rgba(67,143,255,.22)';
    pen.lineWidth=.66;
    pen.stroke();
  }
})();
