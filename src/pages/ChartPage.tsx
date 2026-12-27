import { useParams } from "react-router-dom";
import MissingGame from "../components/MissingGame";
import TopBar from "../components/TopBar";
import { cumulativeScores, total } from "../game";
import { useGame } from "../hooks";
import { ticks } from "../ticks";

const WIDTH = 360;
const HEIGHT = 280;
const LEFT = 40;
const MARGIN = 12;

export default function ChartPage() {
  const { id } = useParams();
  const game = useGame(Number(id));

  if (game === undefined) {
    return null;
  }
  if (game === null) {
    return <MissingGame />;
  }

  const lines = game.players.map((player) => ({
    player,
    values: cumulativeScores(game, player),
  }));
  const all = lines.flatMap((line) => line.values);
  const yTicks = ticks(Math.min(...all), Math.max(...all));
  const yMin = yTicks[0];
  const yMax = yTicks[yTicks.length - 1];
  const rounds = Math.max(1, ...lines.map((line) => line.values.length - 1));

  const x = (round: number) =>
    LEFT + (round / rounds) * (WIDTH - LEFT - MARGIN);
  const y = (value: number) =>
    HEIGHT - MARGIN - ((value - yMin) / (yMax - yMin)) * (HEIGHT - 2 * MARGIN);

  const ranking = [...game.players].sort(
    (a, b) => total(game, b) - total(game, a),
  );

  return (
    <>
      <TopBar title="Graphique" backTo={`/partie/${game.id}`} />
      <main className="page chart-page">
        <svg
          className="chart"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Évolution des scores par coup"
        >
          {yTicks.map((tick) => (
            <g key={tick}>
              <line x1={LEFT} x2={WIDTH - MARGIN} y1={y(tick)} y2={y(tick)} />
              <text x={LEFT - 8} y={y(tick)}>
                {tick}
              </text>
            </g>
          ))}
          {lines.map(({ player, values }) => (
            <g key={player.id} style={{ color: player.color }}>
              <polyline
                points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
              />
              {values.map((value, i) => (
                <circle key={i} cx={x(i)} cy={y(value)} r="3" />
              ))}
            </g>
          ))}
        </svg>
        <table>
          <thead>
            <tr>
              <th>Joueur</th>
              <th>Coups</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((player) => (
              <tr key={player.id}>
                <td>
                  <i className="dot" style={{ background: player.color }} />
                  {player.name}
                </td>
                <td>{player.scores.length}</td>
                <td>
                  <b>{total(game, player)}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </>
  );
}
