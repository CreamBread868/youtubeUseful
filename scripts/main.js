import { system, world } from "@minecraft/server"
import "./commands"
import "./name"

system.beforeEvents.startup.subscribe((ev) => {
    system.run(() => {
        world.gameRules.showDeathMessages = false;
    })
});
world.afterEvents.playerSpawn.subscribe((ev) => {
    if (!ev.initialSpawn) return
    //説明をする
    ev.player.sendMessage("§6===§cようこそ§6===\n§c/yt:help §7でコマンドを表示します")
});