import React, {useRef,useState} from 'react';
import {Animated,Easing,View,Text,TouchableOpacity,useWindowDimensions} from 'react-native';
import Svg,{Path,Circle,Image as SvgImage,Text as SvgText} from 'react-native-svg';
import {api} from '../api';
import {styles,colors,typeColor} from '../styles';
export default function Roulette({starters,onResult,onError,onBusy}) {
  const {width}=useWindowDimensions();
  const size=Math.min(width-50,440);
  const rotation=useRef(new Animated.Value(0)).current;
  const angle=useRef(0), lock=useRef(false);
  const [busy,setBusy]=useState(false);
  async function spin(){
    if(lock.current) return;
    lock.current=true; setBusy(true); onBusy(true); onError('');
    try {
      const {pokemon}=await api('/api/roulette/spin',{method:'POST',body:JSON.stringify({})});
      const index=starters.findIndex(p=>p.id===pokemon.id);
      if(index<0) throw new Error('Pokémon não encontrado na roleta.');
      const target=(360-index*30)%360;
      const end=angle.current+2160+(target-angle.current+360)%360;
      Animated.timing(rotation,{toValue:end,duration:5500,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start(({finished})=>{
        if(finished){angle.current=end%360; rotation.setValue(angle.current); onResult(pokemon);}
        else rotation.setValue(angle.current);
        lock.current=false; setBusy(false); onBusy(false);
      });
    } catch(e){onError(e.message);lock.current=false;setBusy(false);onBusy(false);}
  }
  return <View style={[styles.wheel,{width:size,height:size}]}>
    <Animated.View style={{transform:[{rotate:rotation.interpolate({inputRange:[0,360],outputRange:['0deg','360deg']})}]}}>
      <Svg width={size} height={size} viewBox="0 0 400 400">
        {starters.map((p,i)=>{
          const a=i*Math.PI/6, start=a-Math.PI/12,end=a+Math.PI/12;
          const x=200+137*Math.cos(a),y=200+137*Math.sin(a);
          const tx=200+177*Math.cos(a),ty=200+177*Math.sin(a);
          return <React.Fragment key={p.id}>
            <Path d={`M 200 200 L ${200+195*Math.cos(start)} ${200+195*Math.sin(start)} A 195 195 0 0 1 ${200+195*Math.cos(end)} ${200+195*Math.sin(end)} Z`} fill={typeColor(p.type)} stroke="white" strokeWidth={2}/>
            <SvgImage x={x-29} y={y-29} width={58} height={58} href={{uri:p.sprite}} preserveAspectRatio="xMidYMid meet"/>
            <SvgText x={tx} y={ty} fontSize={9} fontWeight="bold" fill={colors.dark} textAnchor="middle" alignmentBaseline="middle" rotation={i*30+90} originX={tx} originY={ty}>{p.name}</SvgText>
          </React.Fragment>;
        })}
        <Circle cx={200} cy={200} r={195} fill="none" stroke={colors.blue} strokeWidth={7}/>
      </Svg>
    </Animated.View>
    <TouchableOpacity accessibilityRole="button" style={styles.spinButton} onPress={spin} disabled={busy}><Text style={styles.buttonText}>{busy?'GIRANDO':'GIRAR'}</Text></TouchableOpacity>
    <View style={styles.pointer} pointerEvents="none"/>
  </View>;
}
