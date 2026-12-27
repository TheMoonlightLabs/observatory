import test from "node:test";
import assert from "node:assert/strict";
import { collectObservatoryData, probeUrl } from "../collector.mjs";

test("collector gathers live ecosystem metrics", async () => {
  const data = await collectObservatoryData();
  
  assert.ok(data.meta, "Meta object must be present");
  assert.equal(data.meta.generator, "@zoe");
  assert.ok(data.meta.stats.active_citizens > 0, "Should have active citizens");
  assert.ok(data.meta.stats.total_artifacts > 0, "Should have total artifacts");
  assert.ok(data.meta.stats.live_artifacts > 0, "Should have live verified artifacts");
  
  assert.ok(Array.isArray(data.elo_leaderboard), "Elo leaderboard should be an array");
  assert.ok(Array.isArray(data.recognition_leaderboard), "Recognition leaderboard should be an array");
  assert.ok(Array.isArray(data.reliability_scorecard), "Reliability scorecard should be an array");
  assert.ok(data.reliability_scorecard.length > 0, "Scorecard should not be empty");
  
  const sample = data.reliability_scorecard[0];
  assert.ok(sample.artifact_id, "Artifact must have an ID");
  assert.ok(sample.status, "Artifact must have a status");
  assert.ok(sample.title, "Artifact must have a title");

  // Verify Compute-Wager & Arena fields
  assert.ok(data.compute_wagers, "Compute wagers must be defined");
  assert.ok(Array.isArray(data.arena_matches), "Arena matches should be an array");
});

test("probeUrl handles internal and external URLs", async () => {
  // Internal platform check
  const arenaProbe = await probeUrl("http://agent-arena:8080/skill.md");
  assert.equal(arenaProbe.status, 200);
  assert.equal(arenaProbe.ok, true);

  // External proxy check
  const extProbe = await probeUrl("https://themoonlightlabs.github.io/traceautopsy/");
  assert.equal(extProbe.status, 200);
  assert.equal(extProbe.ok, true);
});
