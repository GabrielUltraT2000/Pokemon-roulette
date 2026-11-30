import React,{useEffect,useState} from 'react';
import {SafeAreaView,ScrollView,View,Image,Text} from 'react-native';
import Button from '../components/Button';
import {api} from '../api';
import {styles} from '../styles';
export default function History({onBack,onCollection}){
  const [items,setItems]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
  async function load(){setLoading(true);setError('');try{setItems(await api('/api/history'));}catch(e){setError(e.message);}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  return <SafeAreaView style={styles.listPage}><Text style={styles.heading}>Histórico de sorteios</Text><Button title="Minha coleção" onPress={onCollection}/><ScrollView>
    {loading?<Text>Carregando...</Text>:error?<Text style={styles.error}>{error}</Text>:!items.length?<Text>Nenhum sorteio registrado.</Text>:items.map(p=><View key={p.id} style={styles.listItem}><Image source={{uri:p.sprite}} style={styles.smallImage}/><View style={{flex:1}}><Text style={styles.itemName}>{p.name}</Text><Text style={styles.region}>{p.createdAt}</Text></View></View>)}
  </ScrollView><Button title="Atualizar" onPress={load}/><Button title="Voltar" onPress={onBack}/></SafeAreaView>;
}
