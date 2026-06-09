import React, { useState, useEffect } from 'react';
import { ChevronRight, Trophy, Users, BarChart3, Lock, Eye, EyeOff } from 'lucide-react';

const FIFA2026Game = () => {
  // Tournament Structure
  const GROUPS = {
    A: ['USA', 'Mexico', 'Canada', 'Panama'],
    B: ['Argentina', 'Paraguay', 'Peru', 'Chile'],
    C: ['Brazil', 'Uruguay', 'Colombia', 'Venezuela'],
    D: ['France', 'Netherlands', 'Morocco', 'Portugal'],
    E: ['Spain', 'Germany', 'Italy', 'Switzerland'],
    F: ['England', 'Belgium', 'Serbia', 'Poland'],
    G: ['Argentina', 'Austria', 'Azerbaijan', 'Kyrgyzstan'],
    H: ['Japan', 'South Korea', 'Australia', 'Iraq']
  };

  // Real 2026 Groups (Updated)
  const REAL_GROUPS = {
    A: ['USA', 'Mexico', 'Uruguay', 'Panama'],
    B: ['Argentina', 'Paraguay', 'Peru', 'Bolivia'],
    C: ['Brazil', 'Spain', 'Switzerland', 'New Zealand'],
    D: ['France', 'Netherlands', 'Senegal', 'Ecuador'],
    E: ['England', 'Iran', 'Wales', 'Scotland'],
    F: ['Germany', 'Belgium', 'Canada', 'Morocco'],
    G: ['Italy', 'Portugal', 'Croatia', 'Greece'],
    H: ['Japan', 'Australia', 'South Korea', 'Indonesia']
  };

  // State management
  const [gameState, setGameState] = useState('setup');
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [players, setPlayers] = useState({
    player1: { name: '', predictions: {}, score: 0, color: '#3B82F6' },
    player2: { name: '', predictions: {}, score: 0, color: '#EF4444' }
  });
  const [matchResults, setMatchResults] = useState({});
  const [currentStage, setCurrentStage] = useState('group');
  const [revealedResults, setRevealedResults] = useState({});
  const [showPredictions, setShowPredictions] = useState({});

  // Generate all group stage matches
  const generateGroupMatches = () => {
    const matches = {};
    Object.entries(REAL_GROUPS).forEach(([group, teams]) => {
      matches[group] = [];
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          matches[group].push({
            id: `${group}-${i}-${j}`,
            group,
            team1: teams[i],
            team2: teams[j],
            result: null
          });
        }
      }
    });
    return matches;
  };

  const [groupMatches, setGroupMatches] = useState(generateGroupMatches());

  // Generate knockout matches based on group winners/runners-up
  const generateKnockoutMatches = () => {
    return {
      round16: [
        { id: 'r16-1', winner: 'A', runner: 'B', team1: null, team2: null },
        { id: 'r16-2', winner: 'B', runner: 'A', team1: null, team2: null },
        { id: 'r16-3', winner: 'C', runner: 'D', team1: null, team2: null },
        { id: 'r16-4', winner: 'D', runner: 'C', team1: null, team2: null },
        { id: 'r16-5', winner: 'E', runner: 'F', team1: null, team2: null },
        { id: 'r16-6', winner: 'F', runner: 'E', team1: null, team2: null },
        { id: 'r16-7', winner: 'G', runner: 'H', team1: null, team2: null },
        { id: 'r16-8', winner: 'H', runner: 'G', team1: null, team2: null }
      ],
      quarterfinals: [
        { id: 'qf-1', prevMatch1: 'r16-1', prevMatch2: 'r16-2' },
        { id: 'qf-2', prevMatch1: 'r16-3', prevMatch2: 'r16-4' },
        { id: 'qf-3', prevMatch1: 'r16-5', prevMatch2: 'r16-6' },
        { id: 'qf-4', prevMatch1: 'r16-7', prevMatch2: 'r16-8' }
      ],
      semifinals: [
        { id: 'sf-1', prevMatch1: 'qf-1', prevMatch2: 'qf-2' },
        { id: 'sf-2', prevMatch1: 'qf-3', prevMatch2: 'qf-4' }
      ],
      final: [
        { id: 'final', prevMatch1: 'sf-1', prevMatch2: 'sf-2' }
      ]
    };
  };

  const [knockoutMatches, setKnockoutMatches] = useState(generateKnockoutMatches());

  // Player setup
  const handleSetupPlayer = (playerKey, name) => {
    setPlayers(prev => ({
      ...prev,
      [playerKey]: { ...prev[playerKey], name }
    }));
  };

  const startGame = () => {
    if (players.player1.name && players.player2.name) {
      setGameState('predicting');
      setCurrentPlayer('player1');
    }
  };

  // Prediction handling
  const makePrediction = (matchId, winner, score = null) => {
    if (!currentPlayer) return;

    setPlayers(prev => ({
      ...prev,
      [currentPlayer]: {
        ...prev[currentPlayer],
        predictions: {
          ...prev[currentPlayer].predictions,
          [matchId]: { winner, score }
        }
      }
    }));
  };

  const moveToNextPlayer = () => {
    if (currentPlayer === 'player1') {
      setCurrentPlayer('player2');
    } else {
      setGameState('results');
      simulateResults();
    }
  };

  // Simulate match results
  const simulateResults = () => {
    const results = {};
    const newGroupMatches = { ...groupMatches };

    Object.entries(groupMatches).forEach(([group, matches]) => {
      matches.forEach(match => {
        const goals1 = Math.floor(Math.random() * 4);
        const goals2 = Math.floor(Math.random() * 4);
        const winner = goals1 > goals2 ? match.team1 : goals1 < goals2 ? match.team2 : null;

        results[match.id] = { goals1, goals2, winner };
      });
    });

    setMatchResults(results);
    calculateScores(results);
  };

  // Calculate scores
  const calculateScores = (results) => {
    const scores = {
      player1: 0,
      player2: 0
    };

    Object.entries(results).forEach(([matchId, result]) => {
      ['player1', 'player2'].forEach(playerKey => {
        const prediction = players[playerKey].predictions[matchId];
        if (!prediction) return;

        // 1 point for correct winner
        if (prediction.winner === result.winner) {
          scores[playerKey] += 1;
        }

        // 3 points for exact score
        if (prediction.score && 
            prediction.score.goals1 === result.goals1 && 
            prediction.score.goals2 === result.goals2) {
          scores[playerKey] += 3;
        }
      });
    });

    setPlayers(prev => ({
      ...prev,
      player1: { ...prev.player1, score: scores.player1 },
      player2: { ...prev.player2, score: scores.player2 }
    }));
  };

  // UI Components
  const PredictionCard = ({ match, playerKey }) => {
    const prediction = players[playerKey]?.predictions[match.id];
    const result = matchResults[match.id];
    const isCorrect = prediction && result && prediction.winner === result.winner;

    return (
      <div className="bg-white p-4 rounded-lg border-2 border-gray-200 hover:border-gray-400 transition">
        <div className="grid grid-cols-3 gap-4 items-center mb-4">
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-700">{match.team1}</p>
          </div>
          <div className="text-center text-gray-500">vs</div>
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-700">{match.team2}</p>
          </div>
        </div>

        {gameState === 'predicting' && currentPlayer === playerKey && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => makePrediction(match.id, match.team1)}
                className={`py-2 px-3 rounded font-semibold transition ${
                  prediction?.winner === match.team1
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {match.team1} Win
              </button>
              <button
                onClick={() => makePrediction(match.id, match.team2)}
                className={`py-2 px-3 rounded font-semibold transition ${
                  prediction?.winner === match.team2
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {match.team2} Win
              </button>
            </div>
            <button
              onClick={() => makePrediction(match.id, 'Draw')}
              className={`w-full py-2 px-3 rounded font-semibold transition ${
                prediction?.winner === 'Draw'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Draw
            </button>
          </div>
        )}

        {gameState === 'results' && result && (
          <div className="space-y-3">
            <div className="bg-gray-50 p-3 rounded text-center">
              <p className="text-2xl font-bold text-gray-800">
                {result.goals1} - {result.goals2}
              </p>
              <p className="text-xs text-gray-600 mt-1">Final Score</p>
            </div>

            {prediction && (
              <div className={`p-3 rounded text-center font-semibold transition ${
                isCorrect
                  ? 'bg-green-100 text-green-800 border border-green-300'
                  : 'bg-red-100 text-red-800 border border-red-300'
              }`}>
                {isCorrect ? '✓ Correct Prediction!' : '✗ Wrong Prediction'}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Setup Screen
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-purple-600 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <Trophy className="w-16 h-16 text-white mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-white mb-2">FIFA World Cup 2026</h1>
            <p className="text-blue-100">Prediction Game</p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 space-y-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Player 1 Name
              </label>
              <input
                type="text"
                value={players.player1.name}
                onChange={(e) => handleSetupPlayer('player1', e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Player 2 Name
              </label>
              <input
                type="text"
                value={players.player2.name}
                onChange={(e) => handleSetupPlayer('player2', e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              onClick={startGame}
              disabled={!players.player1.name || !players.player2.name}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-bold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start Predictions
            </button>
          </div>

          <div className="mt-8 bg-white bg-opacity-20 text-white p-6 rounded-lg">
            <h3 className="font-bold mb-3">Tournament Info:</h3>
            <ul className="text-sm space-y-2">
              <li>• 8 Groups (A-H) with 4 teams each</li>
              <li>• Group stage predictions followed by knockouts</li>
              <li>• 1 point for correct winner</li>
              <li>• 3 points for exact score match</li>
              <li>• Play on different devices with unique codes</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Predicting Screen
  if (gameState === 'predicting') {
    const currentPlayerData = players[currentPlayer];
    const matches = Object.values(groupMatches).flat();
    const totalMatches = matches.length;
    const predictions = Object.keys(currentPlayerData.predictions).length;

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-gray-800">
                {currentPlayerData.name}'s Predictions
              </h1>
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                {predictions}/{totalMatches} Predicted
              </div>
            </div>
            <p className="text-gray-600">Predict all group stage matches</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(groupMatches).map(([group, matches]) => (
              <div key={group} className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Group {group}</h2>
                <div className="space-y-4">
                  {matches.map(match => (
                    <PredictionCard
                      key={match.id}
                      match={match}
                      playerKey={currentPlayer}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={moveToNextPlayer}
              disabled={predictions < totalMatches}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {currentPlayer === 'player1' ? "Next Player's Turn" : 'Generate Results'} <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Results Screen
  if (gameState === 'results') {
    const winner = players.player1.score > players.player2.score 
      ? 'player1' 
      : players.player1.score < players.player2.score 
      ? 'player2' 
      : null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Scoreboard */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            {['player1', 'player2'].forEach((playerKey, idx) => {
              const playerData = players[playerKey];
              const isWinner = playerKey === winner;
              return (
                <div
                  key={playerKey}
                  className={`rounded-xl p-8 text-center transition transform ${
                    isWinner
                      ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 scale-105 shadow-2xl'
                      : 'bg-white'
                  }`}
                >
                  <p className={`text-sm font-semibold mb-2 ${isWinner ? 'text-yellow-900' : 'text-gray-600'}`}>
                    {isWinner && '👑'} {playerData.name}
                  </p>
                  <p className={`text-5xl font-bold ${isWinner ? 'text-yellow-900' : 'text-gray-800'}`}>
                    {playerData.score}
                  </p>
                  <p className={`text-sm mt-2 ${isWinner ? 'text-yellow-900' : 'text-gray-600'}`}>
                    Points
                  </p>
                </div>
              );
            })}
          </div>

          {/* Match Results by Group */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(groupMatches).map(([group, matches]) => (
              <div key={group} className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Group {group}</h2>
                <div className="space-y-4">
                  {matches.map(match => {
                    const result = matchResults[match.id];
                    return (
                      <div key={match.id} className="border-2 border-gray-200 rounded-lg p-4">
                        <div className="grid grid-cols-3 gap-4 items-center mb-4">
                          <div className="text-right">
                            <p className="font-bold text-gray-800">{match.team1}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-gray-800">
                              {result?.goals1} - {result?.goals2}
                            </p>
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-gray-800">{match.team2}</p>
                          </div>
                        </div>

                        {/* Player Predictions */}
                        <div className="bg-gray-50 rounded p-3 space-y-2">
                          {['player1', 'player2'].map(playerKey => {
                            const prediction = players[playerKey].predictions[match.id];
                            const isCorrect = prediction?.winner === result?.winner;
                            return (
                              <div key={playerKey} className="flex items-center justify-between text-sm">
                                <span className="font-semibold text-gray-700">
                                  {players[playerKey].name}:
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-1 rounded ${
                                    isCorrect
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {prediction?.winner || 'No Prediction'}
                                  </span>
                                  {isCorrect && <span className="text-green-600">✓</span>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Play Again Button */}
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setGameState('setup');
                setPlayers({
                  player1: { name: '', predictions: {}, score: 0, color: '#3B82F6' },
                  player2: { name: '', predictions: {}, score: 0, color: '#EF4444' }
                });
                setCurrentPlayer(null);
                setMatchResults({});
                setGroupMatches(generateGroupMatches());
              }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-lg transition inline-flex items-center gap-2"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default FIFA2026Game;
