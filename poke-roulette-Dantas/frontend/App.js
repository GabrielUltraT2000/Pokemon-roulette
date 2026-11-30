import React,{useEffect,useState} from 'react';
import {SafeAreaView,StatusBar,Image,ScrollView,View,Text,ActivityIndicator,Linking,Alert} from 'react-native';
import Roulette from './src/components/Roulette';
import PokemonCard from './src/components/PokemonCard';
import Button from './src/components/Button';
import History from './src/screens/History';
import Collection from './src/screens/Collection';
import {api} from './src/api';
import {styles,colors} from './src/styles';

export default function App(){
  const [starters,setStarters]=useState([]);
  const [pokemon,setPokemon]=useState(null);
  const [page,setPage]=useState('home');
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');

  async function load(){
    setLoading(true);setError('');
    try {
      const data=await api('/api/pokemon');
      if(!Array.isArray(data)||data.length!==12) throw new Error('A API deve retornar 12 iniciais.');
      setStarters(data);
    } catch(e){setError(e.message);}
    finally{setLoading(false);}
  }
  useEffect(()=>{load();},[]);

  if(page==='history') return <History onBack={()=>setPage('home')} onCollection={()=>setPage('collection')}/>;
  if(page==='collection') return <Collection onBack={()=>setPage('history')}/>;

  return <SafeAreaView style={styles.container}>
    <StatusBar barStyle="dark-content" backgroundColor={colors.background}/>
    <Image source={require('./assets/background.png')} style={styles.background} resizeMode="contain" pointerEvents="none"/>
    <ScrollView contentContainerStyle={styles.main}>
      <Image source={require('./assets/logo.png')} style={styles.logo} resizeMode="contain"/>
      {loading?<ActivityIndicator size="large" color={colors.blue}/>:starters.length===12?
        <Roulette starters={starters} onResult={setPokemon} onError={setError} onBusy={setBusy}/>:
        <Button title="Tentar novamente" onPress={load}/>}
      {!!error&&<Text style={styles.error}>{error}</Text>}
      <View style={styles.bottomButtons}>
        <Button title="Histórico" onPress={()=>setPage('history')} disabled={busy}/>
        <Button title="Créditos" onPress={()=>Linking.openURL('https://bulbapedia.bulbagarden.net/').catch(()=>Alert.alert('Erro','Não foi possível abrir o site.'))}/>
      </View>
    </ScrollView>
    <PokemonCard pokemon={pokemon} onClose={()=>setPokemon(null)}/>
  </SafeAreaView>;
}
