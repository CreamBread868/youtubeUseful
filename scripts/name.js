import { world } from "@minecraft/server";

world.afterEvents.entityDie.subscribe((ev) => {
    const player = ev.deadEntity;
    const damageSource = ev.damageSource;
    const cause = damageSource.cause;
    const killer = damageSource.damagingEntity;

    if (player.typeId !== "minecraft:player") return;

    const playerName = player.nameTag;

    // rawtext の with 引数用
    // `with` は string[] または RawMessage ({ rawtext: RawMessage[] }) を受け取ります
    let withArgs;
    if (killer) {
        if (killer.typeId === "minecraft:player") {
            withArgs = [playerName, killer.nameTag];
        } else if (killer.nameTag) {
            withArgs = [playerName, killer.nameTag];
        } else {
            // モブの場合は言語ファイルの翻訳キーを直接使用
            const mobName = killer.typeId.replace("minecraft:", "");
            withArgs = { rawtext: [{ text: playerName }, { translate: `entity.${mobName}.name` }] };
        }
    } else {
        withArgs = [playerName];
    }

    let translateKey = "death.attack.generic";

    switch (cause) {
        case "anvil":
            translateKey = "death.attack.anvil";
            break;
        case "blockExplosion":
            translateKey = "death.attack.explosion.by.bed";
            break;
        case "contact":
            translateKey = killer ? "death.attack.cactus.player" : "death.attack.cactus";
            break;
        case "drowning":
            translateKey = killer ? "death.attack.drown.player" : "death.attack.drown";
            break;
        case "entityAttack":
            translateKey = killer?.typeId === "minecraft:player" ? "death.attack.player" : "death.attack.mob";
            break;
        case "entityExplosion":
            translateKey = killer ? "death.attack.explosion.player" : "death.attack.explosion";
            break;
        case "fall":
            translateKey = killer ? "death.fell.assist" : "death.fell.accident.generic";
            break;
        case "fallingBlock":
            translateKey = "death.attack.fallingBlock";
            break;
        case "fire":
        case "fireTick":
        case "campfire":
            translateKey = killer ? "death.attack.onFire.player" : "death.attack.onFire";
            break;
        case "fireworks":
            translateKey = "death.attack.fireworks";
            break;
        case "flyIntoWall":
            translateKey = "death.attack.flyIntoWall";
            break;
        case "freezing":
            translateKey = "death.attack.freeze";
            break;
        case "lava":
            translateKey = killer ? "death.attack.lava.player" : "death.attack.lava";
            break;
        case "lightning":
            translateKey = "death.attack.lightningBolt";
            break;
        case "maceSmash":
            translateKey = killer?.typeId === "minecraft:player" ? "death.attack.maceSmash.player" : "death.attack.mob";
            break;
        case "magic":
            translateKey = killer ? "death.attack.indirectMagic" : "death.attack.magic";
            break;
        case "magma":
            translateKey = killer ? "death.attack.magma.player" : "death.attack.magma";
            break;
        case "projectile":
            if (!killer) {
                translateKey = "death.attack.arrow";
                withArgs = { rawtext: [{ text: playerName }, { translate: "entity.arrow.name" }] };
            } else {
                translateKey = "death.attack.arrow";
            }
            break;
        case "sonicBoom":
            translateKey = killer ? "death.attack.sonicBoom.player" : "death.attack.sonicBoom";
            break;
        case "stalactite":
            translateKey = "death.attack.stalactite";
            break;
        case "stalagmite":
            translateKey = "death.attack.stalagmite";
            break;
        case "starvation":
            translateKey = "death.attack.starve";
            break;
        case "suffocation":
            translateKey = "death.attack.inWall";
            break;
        case "thorns":
            if (killer) {
                translateKey = "death.attack.thorns";
            } else {
                translateKey = "death.attack.generic";
            }
            break;
        case "void":
            translateKey = "death.attack.outOfWorld";
            break;
        case "wither":
            translateKey = "death.attack.wither";
            break;
        default:
            translateKey = "death.attack.generic";
            break;
    }

    // rawtextを使ってメッセージを送信（クライアントの言語設定に合わせて自動翻訳されます）
    world.sendMessage({ rawtext: [{ translate: translateKey, with: withArgs }] });
});
world.beforeEvents.chatSend.subscribe((ev) => {
    const sender = ev.sender;
    ev.cancel = true;
    world.sendMessage(`<${sender.nameTag}> ${ev.message}`)
})