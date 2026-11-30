import React,{useEffect,useState} from 'react';
import {SafeAreaView,ScrollView,View,Image,Text,TouchableOpacity} from 'react-native';
import Button from '../components/Button';
import {api} from '../api';
import {styles} from '../styles';
export default function Collection({onBack}){
  const [items,setItems]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
  async function load(){setLoading(true);setError('');try{setItems(await api('/api/collection'));}catch(e){setError(e.message);}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  async function remove(id){try{await api(`/api/collection/${id}`,{method:'DELETE'});setItems(old=>old.filter(p=>p.pokemonId!==id));}catch(e){setError(e.message);}}
  return <SafeAreaView style={styles.listPage}><Text style={styles.heading}>Minha coleção</Text><ScrollView>
    {loading?<Text>Carregando...</Text>:!items.length&&!error?<Text>Sua coleção está vazia.</Text>:items.map(p=><View key={p.pokemonId} style={styles.listItem}><Image source={{uri:p.sprite}} style={styles.smallImage}/><Text style={[styles.itemName,{flex:1}]}>{p.name}</Text><TouchableOpacity onPress={()=>remove(p.pokemonId)}><Text style={styles.remove}>Remover</Text></TouchableOpacity></View>)}
    {!!error&&<Text style={styles.error}>{error}</Text>}
  </ScrollView><Button title="Atualizar" onPress={load}/><Button title="Voltar" onPress={onBack}/></SafeAreaView>;
}
