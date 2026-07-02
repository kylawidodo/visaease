// components/VisaGlobe.tsx
// Self-contained 3D dark globe rendered on a <canvas> inside react-native-webview.
// No external libraries / CDNs: a unit-sphere is projected orthographically, auto-rotates,
// supports drag-to-spin, culls back-facing points, plots one visa-colored dot per
// destination country, and draws smooth (spline-densified) continent coastlines.
// The canvas is built ONCE with every point; the active filter/search is pushed into the
// live canvas via injectJavaScript so changing filters never reloads the WebView or
// restarts the spin.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import { useRouter } from "expo-router";
import CountryFlag from "react-native-country-flag";
import destinationCountries from "@/data/countries";
import { getCentroid } from "@/data/countryCentroids";
import { getVisaColor, VISA_LABELS } from "@/constants/visa";
import { toCountryDisplay } from "@/utils/visaRequirements";
import { VisaType } from "@/types/Country";
import EmptyState from "@/components/EmptyState";
import { WORLD_OUTLINE } from "@/data/worldOutline";

interface GlobePoint {
  id: string;
  name: string;
  isoCode: string;
  lat: number;
  lng: number;
  color: string;
  visaType: VisaType;
  stayDuration: number | null;
}

interface Props {
  passportCountry: string;
  height?: number;
  onSelectCountry?: (countryName: string) => void;
  selectedFilters?: string[];
  searchQuery?: string;
}

const OCEAN_DEEP = "#05070f";

function buildHtml(points: GlobePoint[]): string {
  // Escape "<" so a country name can never break out of the <script> tag.
  const data = JSON.stringify(points).replace(/</g, "\\u003c");
  // Coastline outline (arrays of [lng,lat] per landmass) — plain numbers, safe to inline.
  const outline = JSON.stringify(WORLD_OUTLINE);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
  html, body { margin:0; padding:0; height:100%; overflow:hidden; background:${OCEAN_DEEP}; }
  #c { display:block; touch-action:none; }
</style>
</head>
<body>
<canvas id="c"></canvas>
<script>
(function(){
  var POINTS = ${data};
  var OUTLINE = ${outline};
  var canvas = document.getElementById('c');
  var ctx = canvas.getContext('2d');
  var W=0,H=0,cx=0,cy=0,R=0,dpr=Math.min(window.devicePixelRatio||1, 2);
  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W*dpr; canvas.height = H*dpr;
    canvas.style.width = W+'px'; canvas.style.height = H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cx = W/2; cy = H/2; R = Math.min(W,H)/2 - 8;
  }
  window.addEventListener('resize', resize); resize();

  var rotY = 0.6, rotX = -0.35, lastInteract = 0, selectedId = null;

  // Active filter, updated live from React via window.__applyFilter (no reload).
  var FILTER = { types: [], q: '' };
  window.__applyFilter = function(types, q){
    FILTER.types = types || [];
    FILTER.q = (q || '').toLowerCase();
  };
  function matches(p){
    if(FILTER.types.length > 0 && FILTER.types.indexOf(p.visaType) < 0) return false;
    if(FILTER.q && p.nl.indexOf(FILTER.q) < 0) return false;
    return true;
  }

  function toXYZ(lat,lng){
    var la=lat*Math.PI/180, lo=lng*Math.PI/180;
    return { x: Math.cos(la)*Math.sin(lo), y: Math.sin(la), z: Math.cos(la)*Math.cos(lo) };
  }
  var P = POINTS.map(function(p){ var b=toXYZ(p.lat,p.lng); p.bx=b.x; p.by=b.y; p.bz=b.z; p.nl=(p.name||'').toLowerCase(); return p; });

  // Great-circle interpolation so coarse coastline edges bend smoothly around the
  // sphere instead of appearing as straight facets. Densified ONCE up front.
  function slerpFill(a, b, out){
    var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; if(d>1)d=1; if(d<-1)d=-1;
    var om=Math.acos(d);
    out.push(a);
    if(om < 0.03) return;
    var n=Math.ceil(om/0.045), sinO=Math.sin(om);
    for(var k=1;k<n;k++){
      var t=k/n, s0=Math.sin((1-t)*om)/sinO, s1=Math.sin(t*om)/sinO;
      out.push([a[0]*s0+b[0]*s1, a[1]*s0+b[1]*s1, a[2]*s0+b[2]*s1]);
    }
  }
  var OUT = OUTLINE.map(function(poly){
    var pts=poly.map(function(pt){ var b=toXYZ(pt[1],pt[0]); return [b.x,b.y,b.z]; });
    if(pts.length < 2) return pts;
    var dense=[];
    for(var j=0;j<pts.length-1;j++){ slerpFill(pts[j], pts[j+1], dense); }
    dense.push(pts[pts.length-1]);
    return dense;
  });

  function rotate(x,y,z){
    var cosY=Math.cos(rotY), sinY=Math.sin(rotY);
    var rx = x*cosY + z*sinY;
    var rz = -x*sinY + z*cosY;
    var cosX=Math.cos(rotX), sinX=Math.sin(rotX);
    var ry = y*cosX - rz*sinX;
    var rz2 = y*sinX + rz*cosX;
    return { x:rx, y:ry, z:rz2 };
  }
  function hexA(hex,a){
    var n=parseInt(hex.slice(1),16);
    return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
  }

  function drawSphere(){
    var g=ctx.createRadialGradient(cx-R*0.32, cy-R*0.36, R*0.08, cx, cy, R);
    g.addColorStop(0,'#1b2742'); g.addColorStop(0.55,'#0c1326'); g.addColorStop(1,'#05070f');
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
    ctx.lineWidth=1.5; ctx.strokeStyle='rgba(96,150,230,0.35)';
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.stroke();
  }
  function drawGraticule(){
    ctx.strokeStyle='rgba(96,140,210,0.10)'; ctx.lineWidth=1;
    var lng,lat,v,started;
    for(lng=0; lng<360; lng+=30){
      ctx.beginPath(); started=false;
      for(lat=-90; lat<=90; lat+=4){
        var b=toXYZ(lat,lng); v=rotate(b.x,b.y,b.z);
        if(v.z>=0){ var sx=cx+v.x*R, sy=cy-v.y*R; if(!started){ctx.moveTo(sx,sy);started=true;} else ctx.lineTo(sx,sy);} else started=false;
      }
      ctx.stroke();
    }
    for(lat=-60; lat<=60; lat+=30){
      ctx.beginPath(); started=false;
      for(lng=0; lng<=360; lng+=4){
        var b2=toXYZ(lat,lng); v=rotate(b2.x,b2.y,b2.z);
        if(v.z>=0){ var sx2=cx+v.x*R, sy2=cy-v.y*R; if(!started){ctx.moveTo(sx2,sy2);started=true;} else ctx.lineTo(sx2,sy2);} else started=false;
      }
      ctx.stroke();
    }
  }
  function drawLand(){
    // Same orthographic projection + back-face culling as the dots/graticule, drawn
    // over the densified coastlines so the edges read as smooth curves. Two stroke
    // passes (soft glow + crisp line) give the coast a more realistic, lit feel.
    ctx.save();
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.clip();
    ctx.lineJoin='round'; ctx.lineCap='round';
    for(var i=0;i<OUT.length;i++){
      var poly=OUT[i], started=false, anyFront=false;
      ctx.beginPath();
      for(var j=0;j<poly.length;j++){
        var b=poly[j], v=rotate(b[0],b[1],b[2]);
        if(v.z>=0){ anyFront=true; var sx=cx+v.x*R, sy=cy-v.y*R; if(!started){ctx.moveTo(sx,sy);started=true;} else ctx.lineTo(sx,sy);} else started=false;
      }
      if(!anyFront) continue;
      ctx.fillStyle='rgba(58,120,94,0.17)'; ctx.fill();
      ctx.strokeStyle='rgba(120,205,168,0.16)'; ctx.lineWidth=2.6; ctx.stroke();
      ctx.strokeStyle='rgba(176,228,200,0.62)'; ctx.lineWidth=0.9; ctx.stroke();
    }
    ctx.restore();
  }
  function drawPoints(){
    for(var i=0;i<P.length;i++){
      var p=P[i];
      if(!matches(p)) continue;
      var v=rotate(p.bx,p.by,p.bz);
      if(v.z<=0) continue;
      var sx=cx+v.x*R, sy=cy-v.y*R;
      var depth=0.55+0.45*v.z;
      var r=(p.id===selectedId?5.5:3.3)*depth;
      ctx.beginPath(); ctx.arc(sx,sy,r+2.4,0,Math.PI*2); ctx.fillStyle=hexA(p.color,0.18*depth); ctx.fill();
      ctx.globalAlpha=0.65+0.35*v.z;
      ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2); ctx.fillStyle=p.color; ctx.fill();
      ctx.globalAlpha=1;
      if(p.id===selectedId){
        ctx.lineWidth=2; ctx.strokeStyle='#ffffff';
        ctx.beginPath(); ctx.arc(sx,sy,r+3,0,Math.PI*2); ctx.stroke();
      }
    }
  }
  function frame(){
    if(Date.now()-lastInteract>2200){ rotY += 0.0035; }
    ctx.clearRect(0,0,W,H);
    drawSphere(); drawGraticule(); drawLand(); drawPoints();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function post(o){ if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(o)); }
  function hitTest(x,y){
    var best=null, bestD=20;
    for(var i=0;i<P.length;i++){
      var p=P[i]; if(!matches(p)) continue;
      var v=rotate(p.bx,p.by,p.bz); if(v.z<=0) continue;
      var sx=cx+v.x*R, sy=cy-v.y*R; var d=Math.sqrt((sx-x)*(sx-x)+(sy-y)*(sy-y));
      if(d<bestD){ bestD=d; best=p; }
    }
    if(best){ selectedId=best.id; post({type:'select', id:best.id}); }
    else { selectedId=null; post({type:'deselect'}); }
  }

  var dragging=false, moved=false, lx=0, ly=0, dx0=0, dy0=0, interacted=false;
  function down(x,y){ if(!interacted){interacted=true; post({type:'interact'});} dragging=true; moved=false; lx=x; ly=y; dx0=x; dy0=y; lastInteract=Date.now(); }
  function move(x,y){ if(!dragging) return; var dx=x-lx, dy=y-ly; if(Math.abs(x-dx0)+Math.abs(y-dy0)>6) moved=true; rotY+=dx*0.005; rotX+=dy*0.005; if(rotX>1.2)rotX=1.2; if(rotX<-1.2)rotX=-1.2; lx=x; ly=y; lastInteract=Date.now(); }
  function up(x,y){ if(dragging && !moved) hitTest(x,y); dragging=false; lastInteract=Date.now(); }
  canvas.addEventListener('mousedown', function(e){ down(e.clientX,e.clientY); });
  canvas.addEventListener('mousemove', function(e){ move(e.clientX,e.clientY); });
  canvas.addEventListener('mouseup', function(e){ up(e.clientX,e.clientY); });
  canvas.addEventListener('touchstart', function(e){ var t=e.touches[0]; down(t.clientX,t.clientY); }, {passive:true});
  canvas.addEventListener('touchmove', function(e){ var t=e.touches[0]; move(t.clientX,t.clientY); }, {passive:true});
  canvas.addEventListener('touchend', function(e){ var t=e.changedTouches[0]; up(t.clientX,t.clientY); }, {passive:true});
})();
</script>
</body>
</html>`;
}

export default function VisaGlobe({ passportCountry, height = 300, onSelectCountry, selectedFilters = [], searchQuery = "" }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<GlobePoint | null>(null);
  const [hintVisible, setHintVisible] = useState(true);
  const webRef = useRef<WebView>(null);

  // Every mapped destination for this passport. Intentionally NOT filtered here so
  // the canvas HTML is stable across filter/search changes (no reload, spin preserved).
  const allPoints = useMemo<GlobePoint[]>(() => {
    if (!passportCountry) return [];
    const out: GlobePoint[] = [];
    for (const c of destinationCountries) {
      const display = toCountryDisplay(c, passportCountry);
      if (!display) continue;
      const centroid = getCentroid(c.isoCode);
      if (!centroid) continue;
      out.push({
        id: c.id,
        name: c.name,
        isoCode: c.isoCode,
        lat: centroid.latitude,
        lng: centroid.longitude,
        color: getVisaColor(display.visaType),
        visaType: display.visaType,
        stayDuration: display.stayDuration ?? null,
      });
    }
    return out;
  }, [passportCountry]);

  const html = useMemo(() => buildHtml(allPoints), [allPoints]);

  // Push the active filter/search into the already-running canvas (no reload).
  const applyFilter = useCallback(() => {
    const t = JSON.stringify(selectedFilters || []);
    const q = JSON.stringify(searchQuery || "");
    webRef.current?.injectJavaScript(
      `window.__applyFilter && window.__applyFilter(${t}, ${q}); true;`
    );
  }, [selectedFilters, searchQuery]);

  useEffect(() => {
    applyFilter();
  }, [applyFilter]);

  // Auto-dismiss the "drag to spin" hint after a few seconds (also dismissed on
  // first interaction via the canvas 'interact' message below).
  useEffect(() => {
    const t = setTimeout(() => setHintVisible(false), 4000);
    return () => clearTimeout(t);
  }, []);

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      try {
        const msg = JSON.parse(e.nativeEvent.data);
        if (msg.type === "interact" || msg.type === "select" || msg.type === "deselect") {
          setHintVisible(false);
        }
        if (msg.type === "select") {
          setSelected(allPoints.find((p) => p.id === msg.id) ?? null);
        } else if (msg.type === "deselect") {
          setSelected(null);
        }
      } catch {
        // ignore malformed messages
      }
    },
    [allPoints]
  );

  const openCountry = useCallback(
    (name: string) => {
      if (onSelectCountry) onSelectCountry(name);
      else router.push({ pathname: "/visa-selection", params: { country: name } });
    },
    [onSelectCountry, router]
  );

  const container = [styles.container, { height }];

  if (allPoints.length === 0) {
    return (
      <View style={[...container, styles.fallback]}>
        <EmptyState
          title="Globe unavailable"
          message="No mapped destinations for your passport yet."
          iconName="earth-outline"
        />
      </View>
    );
  }

  return (
    <View style={container}>
      <WebView
        ref={webRef}
        originWhitelist={["*"]}
        source={{ html }}
        style={styles.webview}
        containerStyle={styles.webview}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        onMessage={onMessage}
        onLoadEnd={applyFilter}
        androidLayerType="hardware"
        overScrollMode="never"
        setBuiltInZoomControls={false}
      />

      {hintVisible && (
        <View pointerEvents="none" style={styles.hint}>
          <Text style={styles.hintText}>Drag to spin · tap a country</Text>
        </View>
      )}

      {selected && (
        <View style={styles.card}>
          <CountryFlag isoCode={selected.isoCode} size={26} />
          <View style={styles.cardBody}>
            <Text style={styles.cardName} numberOfLines={1}>
              {selected.name}
            </Text>
            <View style={styles.cardMeta}>
              <View style={[styles.pill, { backgroundColor: selected.color }]}>
                <Text style={styles.pillText}>{VISA_LABELS[selected.visaType]}</Text>
              </View>
              {selected.stayDuration != null && (
                <Text style={styles.stay}>Max {selected.stayDuration}d</Text>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() => openCountry(selected.name)}
          >
            <Text style={styles.viewBtnText}>View</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: OCEAN_DEEP,
    marginBottom: 8,
  },
  webview: {
    flex: 1,
    backgroundColor: "transparent",
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  hint: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    backgroundColor: "rgba(8,12,24,0.68)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  hintText: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontWeight: "600",
  },
  card: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15,20,38,0.94)",
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(96,140,210,0.25)",
  },
  cardBody: {
    flex: 1,
    marginLeft: 10,
  },
  cardName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  stay: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    marginLeft: 8,
  },
  viewBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
    marginLeft: 10,
  },
  viewBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
