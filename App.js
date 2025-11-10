import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import {
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const PLAYER = {
  name: 'Bohater',
  strength: 3,
  stamina: 20,
};

const heroImage = require('./assets/hero.png');

const ENEMIES = [
  {
    name: 'Ork',
    strength: 3,
    stamina: 18,
    image: require('./assets/ork.png'),
  },
  {
    name: 'Goblin',
    strength: 2,
    stamina: 14,
    image: require('./assets/goblin.png'),
  },
  {
    name: 'Troll',
    strength: 4,
    stamina: 22,
    image: require('./assets/troll.png'),
  },
];

const createEnemyState = () => {
  const template = ENEMIES[Math.floor(Math.random() * ENEMIES.length)];
  return {
    ...template,
    currentStamina: template.stamina,
  };
};

const rollDamage = (strength) => {
  const roll = Math.floor(Math.random() * 6) + 1;
  const rawDamage = (roll - 0.5) * strength;
  return Math.max(1, Math.floor(rawDamage));
};

export default function App() {
  const [enemy, setEnemy] = useState(createEnemyState);
  const [playerStamina, setPlayerStamina] = useState(PLAYER.stamina);
  const [round, setRound] = useState(0);
  const [log, setLog] = useState([]);
  const [outcome, setOutcome] = useState(null);

  const heroStats = useMemo(
    () => `Siła: ${PLAYER.strength}\nWytrzymałość: ${playerStamina}/${PLAYER.stamina}`,
    [playerStamina],
  );

  const enemyStats = useMemo(
    () =>
      `Siła: ${enemy.strength}\nWytrzymałość: ${enemy.currentStamina}/${enemy.stamina}`,
    [enemy],
  );

  const handleRound = useCallback(() => {
    if (outcome) {
      return;
    }

    const nextRound = round + 1;
    const playerDamage = rollDamage(PLAYER.strength);
    const enemyAfterHit = Math.max(0, enemy.currentStamina - playerDamage);

    const roundEvents = [
      `Runda ${nextRound}: ${PLAYER.name} zadaje ${playerDamage} obrażeń.`,
    ];

    if (enemyAfterHit <= 0) {
      setEnemy((prev) => ({
        ...prev,
        currentStamina: 0,
      }));
      setRound(nextRound);
      setLog((prev) => [
        ...prev,
        ...roundEvents,
        `${enemy.name} został pokonany.`,
      ]);
      setOutcome('win');
      return;
    }

    const enemyDamage = rollDamage(enemy.strength);
    const playerAfterHit = Math.max(0, playerStamina - enemyDamage);

    roundEvents.push(
      `${enemy.name} zadaje ${enemyDamage} obrażeń ${PLAYER.name.toLowerCase()}.`,
    );

    if (playerAfterHit <= 0) {
      setEnemy((prev) => ({
        ...prev,
        currentStamina: enemyAfterHit,
      }));
      setPlayerStamina(0);
      setRound(nextRound);
      setLog((prev) => [
        ...prev,
        ...roundEvents,
        `${PLAYER.name} został pokonany.`,
      ]);
      setOutcome('lose');
      return;
    }

    setEnemy((prev) => ({
      ...prev,
      currentStamina: enemyAfterHit,
    }));
    setPlayerStamina(playerAfterHit);
    setRound(nextRound);
    setLog((prev) => [...prev, ...roundEvents]);
  }, [enemy, outcome, playerStamina, round]);

  const resetFight = useCallback(() => {
    setEnemy(createEnemyState());
    setPlayerStamina(PLAYER.stamina);
    setRound(0);
    setLog([]);
    setOutcome(null);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>Laboratorium 5 - Pojedynek</Text>
      <View style={styles.cards}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{PLAYER.name}</Text>
          <Image source={heroImage} style={styles.enemyImage} />
          <Text style={styles.statsText}>{heroStats}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{enemy.name}</Text>
          <Image source={enemy.image} style={styles.enemyImage} />
          <Text style={styles.statsText}>{enemyStats}</Text>
        </View>
      </View>
      <Text style={styles.roundText}>Runda: {round}</Text>
      {outcome ? (
        <Text style={[styles.outcomeText, outcome === 'win' ? styles.win : styles.lose]}>
          {outcome === 'win' ? 'Zwycięstwo!' : 'Porażka...'}
        </Text>
      ) : (
        <Text style={styles.hintText}>Naciśnij przycisk, aby wymienić ciosy.</Text>
      )}
      <View style={styles.buttons}>
        <Button title="Wymiana ciosów" onPress={handleRound} disabled={!!outcome} />
        <Button title="Resetuj walkę" onPress={resetFight} />
      </View>
      <Text style={styles.historyTitle}>Historia walki</Text>
      <ScrollView style={styles.history} contentContainerStyle={styles.historyContent}>
        {log.map((entry, index) => (
          <Text key={`${entry}-${index}`} style={styles.historyItem}>
            {entry}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1323',
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f0f4ff',
    textAlign: 'center',
    marginBottom: 24,
  },
  cards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    flex: 1,
    backgroundColor: '#1e2538',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f8f9ff',
    marginBottom: 8,
    textAlign: 'center',
  },
  statsText: {
    fontSize: 15,
    color: '#d8dcff',
    textAlign: 'center',
    lineHeight: 20,
  },
  enemyImage: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    marginBottom: 8,
  },
  roundText: {
    marginTop: 12,
    fontSize: 16,
    color: '#c7d2ff',
    textAlign: 'center',
  },
  hintText: {
    marginTop: 8,
    fontSize: 14,
    color: '#9aa7d9',
    textAlign: 'center',
  },
  outcomeText: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  win: {
    color: '#7bd88f',
  },
  lose: {
    color: '#ff6b6b',
  },
  buttons: {
    marginTop: 16,
    gap: 12,
  },
  historyTitle: {
    marginTop: 24,
    fontSize: 16,
    color: '#f0f4ff',
    fontWeight: '600',
  },
  history: {
    marginTop: 12,
    backgroundColor: '#1a2032',
    borderRadius: 12,
    maxHeight: 200,
  },
  historyContent: {
    padding: 16,
    gap: 8,
  },
  historyItem: {
    color: '#d8dcff',
    fontSize: 14,
  },
});
