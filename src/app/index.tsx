import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View } from "react-native";

interface Pokemon {
  name: string;
  image: string;
  imageBack: string;
  types: PokemonType[];
}

interface PokemonType {
  type:{
    name: string;
    url: string;
  }
}

export default function Index() {
  const [pokemons,setPokemons] = useState<Pokemon[]>([]);
  const [pageSize,setPageSize] = useState<number>(25);
  const [loading, setLoading] = useState(false);
  console.log(JSON.stringify(pokemons[0],null,2));
  useEffect(() => {
    fetchPkemon();
  }, [pageSize]);

  const colorsByType = {
        grass: "#78C850",
        fire: "#F08030",
        water: "#6890F0",
        bug: "#A8B820",
        normal: "#A8A878",
        poison: "#A040A0",
        electric: "#F8D030",
        ground: "#E0C068",
        fairy: "#EE99AC",
        fighting: "#C03028",
        psychic: "#F85888",
        rock: "#B8A038",
        ghost: "#705898",
        ice: "#98D8D8",
        dragon: "#7038F8",
        dark: "#705848",
        steel: "#B8B8D0",
  }

  async function fetchPkemon(){
    if (loading) return;   // ← Blocks duplicate calls while already fetching
  setLoading(true);      // ← Locks the gate
    try{
      const responce = await fetch(`https://pokeapi.co/api/v2/pokemon/?limit=${pageSize}`);
      const data = await responce.json();
      const detailedPokemons = await Promise.all(data.results.map(
        async (pokemon: any) => {
          const res = await fetch(pokemon.url);
          const details = await res.json();
          return{
            name: details.name,
            image: details.sprites.front_default,
            imageBack: details.sprites.back_default,
            types: details.types,
          }
        }
      ));
      setPokemons(detailedPokemons);
    }catch(e){
      console.log(e);
    } finally {
    setLoading(false);   // ← Unlocks the gate no matter what
  }
  }

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 80; // Trigger when 80px from bottom

    const isCloseToBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    if (isCloseToBottom && !loading) {
      setPageSize((prev) => prev + 10);
    }
  };
  return (
    <ScrollView contentContainerStyle={{
        gap: 16,
        padding: 16,
      }}
      onScroll={handleScroll}        // ← You wrote handleScroll but never hooked it up
      scrollEventThrottle={16}       // ← Required on iOS or onScroll barely fires
    >
      {
        pokemons.map((pokemon) => {
          return(
            <Link key={pokemon.name} href={{ pathname: "/details", params: { name: pokemon.name,image: pokemon.image } }} style={[
            {
              //@ts-ignore
            backgroundColor: colorsByType[pokemon.types[0].type.name] + 50,
            padding: 16,
            },
            styles.container
           ]
           }>
            <View>
            <View style={{flexDirection:"row"}}>
                 <Image
                    source={{ uri: pokemon.image }}
                    style={styles.image}
                  />
                  <Image
                    source={{ uri: pokemon.imageBack }}
                    style={styles.image}
                  />
            </View>
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.type}>{pokemon.types.map((ty) => ty.type.name).join(", ")}</Text>
           </View>
            </Link>
          );
        })
      }
            {loading && (
        <View style={{ paddingVertical: 20, alignItems: "center" }}>
          <ActivityIndicator size="large" color="#F08030" />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    // flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  image: {
    width: 150,
    height: 150,
  },
  name:{
    fontSize: 32,
    fontWeight: "bold",
  },
  type:{
    fontSize: 24,
    fontWeight: "bold",
    color: "gray",
  }
});
