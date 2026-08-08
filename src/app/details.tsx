// import { Stack, useLocalSearchParams } from "expo-router";
// import { useEffect, useState } from "react";
// import { Image, ScrollView, StyleSheet, Text, View } from "react-native";



// export default function Details() {
  
//   const params = useLocalSearchParams();
//   const [abilities, setAbilities] = useState<any[]>([]);
//   useEffect(() => {
//     if (params.name) {
//       fetchPokemonDetails(params.name as string);
//     }
//   },[])
  
//   async function fetchPokemonDetails(name: string) {
//     try{
//       const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
//       const data = await response.json();

//       const abilities = await Promise.all(data.abilities.map(
//         async (ability: any) => {
//           const res = await fetch(ability.ability.url);
//           const details = await res.json();

//            const englishFlavor = details.flavor_text_entries
//             .filter((entry: any) => entry.language.name === "en")
//             .map((entry: any) => entry.flavor_text);
          
//            const effects = details.effect_entries
//            .filter((entry: any) => entry.language.name === "en")
//            .map((entry: any) => entry.effect) 
//           return {
//             name: ability.ability.name,
//             power: englishFlavor,
//             effects: effects,
//           }
//         }
//       ))
//       setAbilities(abilities);
//       console.log(data);
//     }catch(e){
//       console.error("Error fetching Pokemon details:", e);
//     }
//   }

//   console.log(params);
//   return (
//     <>
//     <Stack.Screen options={{title: params.name as string,headerShown: true}} />
//       <ScrollView contentContainerStyle={{
//           gap: 16,
//           padding: 16,
//           width: "100%",
//           justifyContent: "center",
//           alignItems: "center",
//           backgroundImage: params.image as string
//         }}>
//           <View style={{flexDirection:"row",justifyContent:"space-evenly",alignItems:"center",gap:16}}>
//              <Text style={styles.name}>{params.name}</Text>
//              <Image source={{uri: params.image as string}} style={styles.image} />
//           </View>
//           <View style={{flexDirection:"column",justifyContent:"flex-start",alignItems:"center"}}>
//            <Text style={styles.type}>Abilities:</Text>
//             {abilities.map((ability) => (<Text style={styles.subtitle} key={ability.name}>{ability.name}</Text>))}
//           </View>
//           <View style={{flexDirection:"column",justifyContent:"flex-start",alignItems:"center"}}>
//            <Text style={styles.type}>Power:</Text>
//            {abilities.map((ability) => (
//             <Text style={styles.subtitle} key={ability.name[0] + "-power"}>{ability.power[0]}</Text>
//           ))}
//           </View>
//           <View style={{flexDirection:"column",justifyContent:"space-around",alignItems:"center"}}>
//           <Text style={styles.type}>Effects:</Text>
//           {abilities.map((ability) => (
//             <Text style={styles.subtitle} key={ability.name + "-effects"}>* {ability.effects.join(", ")}</Text>
//           ))}
//           </View>
//     </ScrollView>
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     // flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     borderRadius: 10,
//   },
//   image: {
//     width: 150,
//     height: 150,
//   },
//   subtitle:{
//     fontSize: 24,
//     fontWeight: "thin",
//   },
//   subname:{
//     fontSize: 20,
//     fontWeight: "400"
//   },
//   name:{
//     fontSize: 32,
//     fontWeight: "bold",
//   },
//   type:{
//     fontSize: 24,
//     fontWeight: "bold",
//     color: "gray",
//   }
// });


import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

// Premium type color accents (border/glow colors)
const TYPE_COLORS: Record<string, string> = {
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
  flying: "#A890F0",
};

export default function Details() {
  const params = useLocalSearchParams();
  const [abilities, setAbilities] = useState<any[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [stats, setStats] = useState<any[]>([]);

  useEffect(() => {
    if (params.name) {
      fetchPokemonDetails(params.name as string);
    }
  }, [params.name]);

  async function fetchPokemonDetails(name: string) {
    try {
      const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${name}`
      );
      const data = await response.json();

      // Extract types for premium color theming
      const pokemonTypes = data.types.map((t: any) => t.type.name);
      setTypes(pokemonTypes);
      setStats(data.stats);

      const abilitiesData = await Promise.all(
        data.abilities.map(async (ability: any) => {
          const res = await fetch(ability.ability.url);
          const details = await res.json();

          const englishFlavor =
            details.flavor_text_entries
              ?.filter((entry: any) => entry.language.name === "en")
              ?.map((entry: any) =>
                entry.flavor_text.replace(/\f/g, " ")
              ) ?? [];

          const effects =
            details.effect_entries
              ?.filter((entry: any) => entry.language.name === "en")
              ?.map((entry: any) =>
                entry.effect.replace(/\f/g, " ")
              ) ?? [];

          return {
            name: ability.ability.name,
            power: englishFlavor,
            effects: effects,
            isHidden: ability.is_hidden,
          };
        })
      );

      setAbilities(abilitiesData);
    } catch (e) {
      console.error("Error fetching Pokemon details:", e);
    }
  }

  // Pick the primary type color for accents
  const accentColor = TYPE_COLORS[types[0]] ?? "#F8D030";

  const displayName = params.name
    ? String(params.name).charAt(0).toUpperCase() +
      String(params.name).slice(1)
    : "Details";

  return (
    <>
      <Stack.Screen
        options={{
          title: displayName,
          headerShown: true,
          headerTransparent: true,
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "bold" },
        }}
      />

      <ScrollView
        style={styles.scrollView}
        // ================================================================
        // FIX #1: flexGrow: 1 allows content to expand AND scroll properly
        // FIX #2: NEVER use justifyContent: "center" on ScrollView content
        // FIX #3: contentInsetAdjustmentBehavior fixes iOS modal insets
        // ================================================================
        contentContainerStyle={styles.contentContainer}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        {/* ===== BACKGROUND AMBIENCE ===== */}
        <View style={[styles.ambientGlow, { backgroundColor: accentColor }]} />
        <Image
          source={{ uri: (params.image as string) ?? "" }}
          style={styles.bgImage}
          blurRadius={40}
        />

        {/* ===== HERO SECTION ===== */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.imageRing,
              { borderColor: accentColor + "40", shadowColor: accentColor },
            ]}
          >
            <Image
              source={{ uri: params.image as string }}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.heroName}>{displayName}</Text>

          {/* Type Badges */}
          <View style={styles.typesRow}>
            {types.map((type) => (
              <View
                key={type}
                style={[
                  styles.typeBadge,
                  { backgroundColor: TYPE_COLORS[type] + "25" },
                ]}
              >
                <View
                  style={[
                    styles.typeDot,
                    { backgroundColor: TYPE_COLORS[type] },
                  ]}
                />
                <Text
                  style={[
                    styles.typeText,
                    { color: TYPE_COLORS[type] },
                  ]}
                >
                  {type}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ===== STATS ROW ===== */}
        {stats.length > 0 && (
          <View style={styles.statsGrid}>
            {stats.slice(0, 3).map((stat: any) => (
              <View key={stat.stat.name} style={styles.statBox}>
                <Text style={styles.statValue}>{stat.base_stat}</Text>
                <Text style={styles.statLabel}>
                  {stat.stat.name.replace(/-/g, " ")}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ===== ABILITIES SECTION ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Abilities</Text>

          {abilities.map((ability) => (
            <View
              key={ability.name}
              style={[
                styles.abilityCard,
                { borderLeftColor: accentColor },
              ]}
            >
              <View style={styles.abilityHeader}>
                <Text style={styles.abilityName}>
                  {ability.name.replace(/-/g, " ")}
                </Text>
                {ability.isHidden && (
                  <View style={styles.hiddenBadge}>
                    <Text style={styles.hiddenText}>Hidden</Text>
                  </View>
                )}
              </View>

              <Text style={styles.abilityFlavor}>
                {ability.power[0] ?? "No description available."}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.abilityEffect}>
                {ability.effects[0] ?? "No effect data."}
              </Text>
            </View>
          ))}
        </View>

        {/* Bottom spacing so last card isn't stuck to sheet handle */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#0B0F19", // Deep dark navy background
  },
  // ================================================================
  // CRITICAL FIX: flexGrow: 1 (not justifyContent: "center")
  // This lets the content fill space but still scroll when tall
  // ================================================================
  contentContainer: {
    flexGrow: 1,
    padding: 20,
    gap: 24,
  },
  ambientGlow: {
    position: "absolute",
    top: -100,
    left: width / 2 - 150,
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.15,
  },
  bgImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 350,
    opacity: 0.06,
  },
  heroSection: {
    alignItems: "center",
    marginTop: 60, // Space for transparent header
    gap: 12,
  },
  imageRing: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#151B2B",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  heroImage: {
    width: 140,
    height: 140,
  },
  heroName: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.5,
    textTransform: "capitalize",
  },
  typesRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ffffff10",
  },
  typeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  typeText: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  statBox: {
    flex: 1,
    backgroundColor: "#151B2B",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#E2E8F0",
    marginBottom: 4,
  },
  abilityCard: {
    backgroundColor: "#151B2B",
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: "#1E293B",
    gap: 10,
  },
  abilityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  abilityName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    textTransform: "capitalize",
  },
  hiddenBadge: {
    backgroundColor: "#F8D03020",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  hiddenText: {
    color: "#F8D030",
    fontSize: 11,
    fontWeight: "700",
  },
  abilityFlavor: {
    fontSize: 14,
    color: "#CBD5E1",
    lineHeight: 20,
    fontStyle: "italic",
  },
  divider: {
    height: 1,
    backgroundColor: "#1E293B",
    marginVertical: 4,
  },
  abilityEffect: {
    fontSize: 13,
    color: "#94A3B8",
    lineHeight: 18,
  },
});