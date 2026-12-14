import { useMemo, useState } from 'react';
import { content } from '../../content';
import { DialogueBox } from '../components/DialogueBox';
import { SCENE_PLACEMENT, buildOpeningBeats, sceneBackground, scenePose } from '../opening/beats';
import { characterImage, resolveCharacter, sceneScale } from '../characters';
import type { PlayerDraft } from '../stubs/playerDraft';
import { assetUrl } from '../assetUrl';

interface OpeningSceneScreenProps {
  player: PlayerDraft;
  onComplete: () => void;
}

export function OpeningSceneScreen({ player, onComplete }: OpeningSceneScreenProps) {
  const t = content;
  const character = resolveCharacter(player.appearanceId, player.gender);
  const playerName = player.name.trim() || content.gender[player.gender];
  const beats = useMemo(
    () => buildOpeningBeats(player.gender, playerName),
    [player.gender, playerName],
  );
  const [index, setIndex] = useState(0);
  const beat = beats[index];

  if (!beat) {
    return (
      <main className="screen screen--center">
        <p className="text-body">UNRESOLVED beat</p>
      </main>
    );
  }

  const place = SCENE_PLACEMENT[beat.scene];
  const speakerName =
    beat.speaker === 'bank'
      ? t.opening.bankCaller
      : playerName;

  const advance = () => {
    if (index < beats.length - 1) setIndex((value) => value + 1);
  };

  return (
    <main className="screen screen--scene">
      <div className="scene-stage">
        <img className="scene-stage__photo" src={assetUrl(sceneBackground(beat.scene))} alt="" />
        <img
          className="scene-stage__character"
          src={assetUrl(characterImage(character.appearanceId, scenePose(beat)))}
          alt=""
          style={{
            height: `${place.heightPct * sceneScale(character.appearanceId)}%`,
            left: `${place.centerXPct}%`,
            bottom: `${100 - place.feetPct}%`,
          }}
        />

        {beat.kind === 'incoming_call' ? (
          <div className="call-panel">
            <div className="text-heading">{t.opening.bankCaller}</div>
            <button type="button" className="btn btn-primary" onClick={advance}>
              {t.opening.answerCall}
            </button>
          </div>
        ) : null}
      </div>

      {beat.kind === 'dialogue' && beat.body ? (
        <DialogueBox
          speaker={speakerName}
          body={beat.body}
          onAdvance={advance}
        />
      ) : null}

      {beat.kind === 'scene_end' ? (
        <DialogueBox
          speaker={player.name}
          body={t.opening.endHint}
          onAdvance={onComplete}
        />
      ) : null}
    </main>
  );
}
