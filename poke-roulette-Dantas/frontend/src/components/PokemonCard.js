import React from 'react';
import {Modal,View,ScrollView,Text,Image,Alert} from 'react-native';
import Button from './Button';
import {api} from '../api';
import {styles,typeColor} from '../styles';
export default function PokemonCard({pokemon,onClose}) {
  if(!pokemon) return null;
  async function save(){try{await api('/api/collection',{method:'POST',body:JSON.stringify({pokemonId:pokemon.id})});Alert.alert('Coleção','Pokémon adicionado!');}catch(e){Alert.alert('Erro',e.message);}}
  return <Modal visible transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.overlay}><View style={styles.modalCard}><ScrollView contentContainerStyle={styles.modalContent}>
      <Text style={styles.heading}>Você sorteou!</Text>
      <Image source={{uri:pokemon.sprite}} style={styles.resultImage}/>
      <Text style={styles.pokemonName}>{pokemon.name}</Text><Text style={styles.region}>{pokemon.region}</Text>
      <View style={styles.types}>{(pokemon.types||[]).map(t=><Text key={t} style={[styles.tag,{backgroundColor:typeColor(t)}]}>{t}</Text>)}</View>
      <Text style={styles.sectionTitle}>Descrição</Text><Text style={styles.description}>{pokemon.description}</Text>
      <Text style={styles.sectionTitle}>Evoluções</Text>
      <View style={styles.evolutionRow}>{[{...pokemon,level:null},...(pokemon.evolutions||[])].map(p=><View key={p.id} style={styles.evolution}><Image source={{uri:p.sprite}} style={styles.evolutionImage}/><Text style={styles.evolutionName}>{p.name}</Text><Text style={styles.region}>{p.level?`Nível ${p.level}`:'Inicial'}</Text></View>)}</View>
      <Text style={styles.sectionTitle}>Curiosidades</Text>{(pokemon.curiosities||[]).map((c,i)=><Text key={i} style={styles.description}>• {c}</Text>)}
      <Button title="Adicionar à coleção" onPress={save}/><Button title="Fechar" onPress={onClose}/>
    </ScrollView></View></View>
  </Modal>;
}
