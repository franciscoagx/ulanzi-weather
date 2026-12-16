/// <reference path="eventEmitter.js"/>
/// <reference path="utils.js"/>

class UlanziStreamDeck  {

  constructor(){
    this.key = '';
    this.uuid = '';
    this.actionid = '';
    this.websocket = null;
    this.language = 'en';
    this.localization = null;
    this.on = EventEmitter.on;
    this.emit = EventEmitter.emit;
  }

  connect(uuid) {

    this.port = Utils.getQueryParams('port') || 3906;
    this.address = Utils.getQueryParams('address') || '127.0.0.1';
    this.actionid = Utils.getQueryParams('actionId') || ''; 
    this.key = Utils.getQueryParams('key') || ''; 
    this.language = Utils.getQueryParams('language') || Utils.getLanguage() || 'en';
    this.language = Utils.adaptLanguage(this.language) ; 
    this.uuid = uuid || Utils.getQueryParams('uuid') || '';

    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }

    //判断是否为主服务,约定主服务 uuid 为4位，action应大于4位
    const isMain = this.uuid.split('.').length == 4;

this.websocket = new WebSocket(`ws://${this.address}:${this.port}`);

    this.websocket.onopen = () => {
      const json = {
        code: 0,
        cmd: Events.CONNECTED,
        actionid:this.actionid,
        key:this.key,
        uuid:this.uuid
      };

      this.websocket.send(JSON.stringify(json));

      this.emit(Events.CONNECTED, {});

      //如果是主服务，则不进行本地化
      if (!isMain) {
        this.localizeUI();
      }
    };

    this.websocket.onerror = (evt) => {
      const error = `[ULANZIDECK] ${isMain ? 'MAIN' : 'CLIENT'} WEBSOCKET ERROR: ${evt}, ${evt.data}`;
      Utils.warn(error);
    };

    this.websocket.onclose = () => {
      Utils.warn(`[ULANZIDECK] ${isMain ? 'MAIN' : 'CLIENT'} WEBSOCKET CLOSED`);
    };

    this.websocket.onmessage = (evt) => {

      const data = evt && evt.data ? JSON.parse(evt.data) : null;

//没有数据或者有data.code属性,且cmdType不等于REQUEST，则返回
      if (!data || (typeof data.code !== 'undefined' && data.cmdType !== 'REQUEST')) return;

//没有key时，保存key
      if (!this.key && data.uuid == this.uuid && data.key) {
        this.key = data.key
      }
       //没有actionid时，保存actionid
      if(!this.actionid && data.uuid == this.uuid && data.actionid){
        this.actionid = data.actionid
      }

      if (isMain) {
        //主服务回应上位机
        this.send(data.cmd, {
          code: 0,
          ...data
        })
      }

      //特殊处理clear,因为clear事件变量是数组形式
      if(data.cmd == 'clear'){
        if(data.param){
          for(let i = 0; i<data.param.length; i++){
            const context = this.encodeContext(data.param[i])
            data.param[i].context = context
          }
        }
      }else{
        //拼接唯一id给功能页
        const context = this.encodeContext(data)
        data.context = context
      }

      //引发事件
      this.emit(data.cmd, data)
    };
  }

  /**
   * 本地化
  */
  async localizeUI() {
    const el = document.querySelector('.udpi-wrapper');
    if (!el) return Utils.warn("No element found to localize");

    if (!this.localization) {
      try {
        const localJson = await Utils.readJson(`${Utils.getPluginPath()}/${this.language}.json`)
        this.localization = localJson['Localization'] ? localJson['Localization'] : null
      } catch (e) {
        Utils.warn("No FILE found to localize " + this.language);
      }
    }
    if (!this.localization) return;

    const selectorsList = '[data-localize]';
    el.querySelectorAll(selectorsList).forEach(e => {

      const s = e.innerText.trim();
      let dl = e.dataset.localize;
      
      if (e.placeholder && e.placeholder.length) {

        e.placeholder = this.localization[ dl ? dl : e.placeholder] || e.placeholder;
      }
      if (e.title && e.title.length) {

        e.title = this.localization[dl ? dl : e.title] || e.title;
      }
      if(e.label){

          e.label = this.localization[dl ? dl : e.label] || e.label;
      }
      if(e.textContent){

          e.textContent = this.localization[dl ? dl : e.textContent] || e.textContent;
      }
      
      if(s){

        e.innerHTML = this.localization[dl ? dl : s] || e.innerHTML;
      }

    });
  }

  /**
   * 创建唯一值
  */
  encodeContext(jsn) {
    return jsn.uuid + '___' + jsn.key + '___' + jsn.actionid
  }

  /**
   * 解构唯一值
  */
  decodeContext(context) {
    const de_ctx = context.split('___')
    return {
      uuid: de_ctx[0],
      key: de_ctx[1],
      actionid: de_ctx[2]
    }
  }

  /**
   * Send JSON params to StreamDeck
   * @param {string} cmd
   * @param {object} params
   */
  send(cmd, params) {
    this.websocket && this.websocket.send(JSON.stringify({
      cmd,
      uuid: this.uuid,
      key: this.key,
      actionid: this.actionid,
      ...params
    }));
  }

  /**
   * 向上位机发送配置参数
   * @param {object} settings 必传 | 配置参数
   * @param {object} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
  */
  sendParamFromPlugin(settings, context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {}
    this.send(Events.PARAMFROMPLUGIN, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid,
      param: settings
    })
  }

  /**
   * 请求上位机使⽤浏览器打开url
   * @param {string} url 必传 | 直接远程地址和本地地址，⽀持打开插件根⽬录下的url链接（以/ ./ 起始的链接）。
   *                            只能是基本路径，不能带参数，需要带参数请设置在param值里面
   * @param {local} boolean 可选 | 若为本地地址为true
   * @param {object} param 可选 | 路径的参数值
  */
  openUrl(url, local, param) {
    this.send(Events.OPENURL, {
      url,
      local: local ? true : false,
      param: param ? param : null
    })
  }

  /**
   * 设置图标-使⽤⾃定义图标
   * @param {string} context 必传 |唯一id,每个message里面common库会自动拼接给出
   * @param {string} data 必传 | base64格式的icon
   * @param {string} text 可选 | icon是否显示文字
  */
  setBaseDataIcon(context, data, text) {
    const { uuid, key, actionid } = this.decodeContext(context)
    this.send(Events.STATE, {
      param: {
        statelist: [{
          uuid,
          key,
          actionid,
          type: 1,
          data,
          textData: text || '',
          showtext: text ? true : false
        }]
      }
    })
  }

  /**
   * 监听socket连接事件
  */
  onConnected(fn) {
    if (!fn) {
      Utils.error(
        'A callback function for the connected event is required for onConnected.'
      );
    }

    this.on(Events.CONNECTED, (jsn) => fn(jsn));
    return this;
  }

  /**
   * 接收上位机事件：add
  */
  onAdd(fn) {
    if (!fn) {
      Utils.error(
        'A callback function for the add event is required for onAdd.'
      );
    }

    this.on(Events.ADD, (jsn) => fn(jsn));
    return this;
  }

  /**
   * 接收上位机事件：paramfromapp
  */
  onParamFromApp(fn) {
    if (!fn) {
      Utils.error(
        'A callback function for the paramfromapp event is required for onParamFromApp.'
      );
    }

    this.on(Events.PARAMFROMAPP, (jsn) => fn(jsn));
    return this;
  }

  /**
   * 接收上位机事件：paramfromplugin
  */
  onParamFromPlugin(fn) {
    if (!fn) {
      Utils.error(
        'A callback function for the paramfromplugin event is required for onParamFromPlugin.'
      );
    }

    this.on(Events.PARAMFROMPLUGIN, (jsn) => fn(jsn));
    return this;
  }

  /**
   * 接收上位机事件：run
  */
  onRun(fn) {
    if (!fn) {
      Utils.error(
        'A callback function for the run event is required for onRun.'
      );
    }

    this.on(Events.RUN, (jsn) => fn(jsn));
    return this;
  }

  /**
   * 接收上位机事件：clear
  */
  onClear(fn) {
    if (!fn) {
      Utils.error(
        'A callback function for the clear event is required for onClear.'
      );
    }

    this.on(Events.CLEAR, (jsn) => fn(jsn));
    return this;
  }
}

const $UD = new UlanziStreamDeck();
