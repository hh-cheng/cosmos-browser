# Cosmos Browser

## 1. 启动 cosmos

```shell
# 启动链
ignite chain serve

# 查询节点状态
http://localhost:26657/status

# 查询最新区块
http://localhost:26657/block

# 查询 REST API
http://localhost:1317
```

**构建链**

```shell
ignite chain build
```

```shell
Cosmos SDK's version is: v0.53.4

🗃  Installed. Use with: learn-chaind
⚠️  Warning: Binary not found in PATH
To run from anywhere, add Go bin to your PATH: export PATH=$PATH:/Users/heweicheng/go/bin
```

## 2. 初始化账户

```shell
ignite account create alice
ignite account create bob
```

```
Account "alice" created, keep your mnemonic in a secret place:

buzz final kite evil file evil series know mule output behind flush race spider poverty arrange ethics output infant vivid jar shop junior cheap
```

```
Account "bob" created, keep your mnemonic in a secret place:

expect twist science absent online heavy limb champion dose obvious drip ribbon creek patrol crucial risk outer energy whip powder nest improve machine absurd
```

**查询账户地址**

```shell
ignite account show alice
```

```shell
Name    Address                                         Public Key 
alice   cosmos1c29zgyh2tldrv33kknpzj6j36gtgypslk2g6hz   PubKeySecp256k1{02491E2AD04D59AF6CEF148395B13FE28BD5D1A3590A4B2DD973F21EF6342BC843}
```

```shell
ignite account show bob
```

```shell
Name    Address                                         Public Key 
bob     cosmos1a36564ltsek8n2du82vhnhc0pyqm8l30urw6zj   PubKeySecp256k1{02DBC97685A288D0DB7DDF135F23F6BF3700B4A9F26D4499C1FBBAAB8C521343D0}
```

**查看链上有哪些key**

```shell
learn-chaind keys list --keyring-backend test
```

```
- address: cosmos1t5m08c9gjlw0479cwwwzjf5p9qsjnnd4snkfmd
  name: alice
  pubkey: '{"@type":"/cosmos.crypto.secp256k1.PubKey","key":"A4rjPypfOTR3xMCA33hgP4BYaj8Ehi6UKGrd26v0FcTN"}'
  type: local
- address: cosmos1yqjd8fyqy59gg6s5ertf3ugfkp8ls50qknfgus
  name: bob
  pubkey: '{"@type":"/cosmos.crypto.secp256k1.PubKey","key":"Aq9qX5jFOQ6QsM/p1tGbT+EVTbOuVEfJ7OY2jy5Cdycs"}'
  type: local
```

**查看账号真实地址**

```shell
learn-chaind keys show alice --address --keyring-backend test
```

```
cosmos1t5m08c9gjlw0479cwwwzjf5p9qsjnnd4snkfmd
```

```shell
learn-chaind keys show bob --address --keyring-backend test
```

```
cosmos1yqjd8fyqy59gg6s5ertf3ugfkp8ls50qknfgus
```

**查询账户余额**

```shell
learn-chaind q bank balances cosmos1t5m08c9gjlw0479cwwwzjf5p9qsjnnd4snkfmd
```

```
balances:
- amount: "100000000"
  denom: stake
- amount: "19990"
  denom: token
pagination:
  total: "2"
```

```shell
learn-chaind q bank balances cosmos1yqjd8fyqy59gg6s5ertf3ugfkp8ls50qknfgus
```

```
balances:
- amount: "100000000"
  denom: stake
- amount: "10010"
  denom: token
pagination:
  total: "2"
```

**测试转账**

```shell
learn-chaind tx bank send \
  alice \
  $(learn-chaind keys show bob --address --keyring-backend test) \
  10token \
  --chain-id learnchain \
  --keyring-backend test \
  -y
```

```
code: 0
codespace: ""
data: ""
events: []
gas_used: "0"
gas_wanted: "0"
height: "0"
info: ""
logs: []
raw_log: ""
timestamp: ""
tx: null
txhash: FEF3646FFE1F4E8C004C6A7A8A3F514601BE2E67FABC8D0E7025ABAF01A1BC2B
```

## 3. Mint

1. 先查看原账户的余额
   ```shell
   ALICE=$(learn-chaind keys show alice --address --keyring-backend test)
   
   learn-chaind q bank balances $ALICE
   
   balances:
   - amount: "100000000"
     denom: stake
   - amount: "20000"
     denom: token
   pagination:
     total: "2"
   ```

2. mint
   ```shell
   learn-chaind tx mytoken mint \
     1000token \
     $ALICE \
     --from alice \
     --chain-id learnchain \
     --keyring-backend test \
     -y
   ```

   ```
   code: 0
   codespace: ""
   data: ""
   events: []
   gas_used: "0"
   gas_wanted: "0"
   height: "0"
   info: ""
   logs: []
   raw_log: ""
   timestamp: ""
   tx: null
   txhash: 99D3B8870CFB2D3A069DBF0BB23ED4FA246A36B74DA79D4117BF7E03DC345C99
   ```

3. 查看账户现余额
   ```shell
   learn-chaind q bank balances $ALICE
   ```

   ```shell
   balances:
   - amount: "100000000"
     denom: stake
   - amount: "21000"
     denom: token
   pagination:
     total: "2"
   ```

## 4. 矿工

在 Cosmos 里，其实没有 PoW 意义上的 miner，我们要的就是：

> **验证者(validator) + 质押 (staking) = POS 意义上的矿工**

1. **确认当前链上确实有验证者在“挖块”（出块）**

   ```shell
   curl -s localhost:26657/status | jq ".result.sync_info.latest_block_height"
   ```

   ```
   "567"
   "572"
   "574"
   ```

   一直在往上涨说明：

   * 共识正常
   * 当前 validator (矿工) 正在持续出块

2. **看清这个验证者是谁、质押了多少**

   ```shell
   # 查看当前有哪些验证者 (miners)
   learn-chaind q staking validators
   ```

   ```shell
   # 链上的验证者列表
   pagination:
     total: "1"
   validators:
   - commission:
       commission_rates:
         max_change_rate: "0.010000000000000000"
         max_rate: "0.200000000000000000"
         rate: "0.100000000000000000"
       update_time: "2025-11-15T17:01:58.464752Z"
     consensus_pubkey:
       type: /cosmos.crypto.ed25519.PubKey
       value: fUgtryZGZWLsewu4zX4QMIVx5e5duq378GZoWR7aX1k=
     delegator_shares: "100000000.000000000000000000"
     description:
       moniker: mynode
     min_self_delegation: "1"
     operator_address: cosmosvaloper1can8jjdrmqxkszk3ksalx8r7ug2v77v3fhzus3
     status: BOND_STATUS_BONDED
     tokens: "100000000"
     unbonding_time: "1970-01-01T00:00:00Z"
   ```

   ```shell
   # 记录 operator_address
   VALOPER=cosmosvaloper1can8jjdrmqxkszk3ksalx8r7ug2v77v3fhzus3
   ```

3. **用你的账户（比如 alice）给这个验证者 委托 stake，从而参与“挖矿”**
   Cosmos 的逻辑是：

   - 验证者自己 + 委托人的 stake 总和

   - 决定这个验证者的权重（出块概率）

   - 奖励按权重分给验证者 + 委托人

   ```shell
   # 确认 alice 有 stake
   learn-chaind q bank balances $ALICE
   ```

   ```shell
   delegation_responses:
   - balance:
       amount: "101000000"
       denom: stake
     delegation:
       delegator_address: cosmos1can8jjdrmqxkszk3ksalx8r7ug2v77v3vrkfuz
       shares: "101000000.000000000000000000"
       validator_address: cosmosvaloper1can8jjdrmqxkszk3ksalx8r7ug2v77v3fhzus3
   pagination:
     total: "1"
   ```

   ```shell
   # 委托 1000000 stake
   learn-chaind tx staking delegate \
     $VALOPER \
     1000000stake \
     --from alice \
     --chain-id learnchain \
     --keyring-backend test \
     -y
   ```

   ```shell
   delegation_responses:
   - balance:
       amount: "101000000"
       denom: stake
     delegation:
       delegator_address: cosmos1can8jjdrmqxkszk3ksalx8r7ug2v77v3vrkfuz
       shares: "101000000.000000000000000000"
       validator_address: cosmosvaloper1can8jjdrmqxkszk3ksalx8r7ug2v77v3fhzus3
   pagination:
     total: "1"
   ```

   ```shell
   # 再查看验证者状态
   learn-chaind q staking validators
   ```

   ```shell
   pagination:
     total: "1"
   validators:
   - commission:
       commission_rates:
         max_change_rate: "0.010000000000000000"
         max_rate: "0.200000000000000000"
         rate: "0.100000000000000000"
       update_time: "2025-11-15T17:01:58.464752Z"
     consensus_pubkey:
       type: /cosmos.crypto.ed25519.PubKey
       value: fUgtryZGZWLsewu4zX4QMIVx5e5duq378GZoWR7aX1k=
     delegator_shares: "101000000.000000000000000000"
     description:
       moniker: mynode
     min_self_delegation: "1"
     operator_address: cosmosvaloper1can8jjdrmqxkszk3ksalx8r7ug2v77v3fhzus3
     status: BOND_STATUS_BONDED
     tokens: "101000000" # 可以看到 tokens 增大了，说明“挖矿权重”变大了
     unbonding_time: "1970-01-01T00:00:00Z"
   ```

   



