class UlanziUtils {

	/**
	 * 获取表单数据
	 * Returns the value from a form using the form controls name property
	 * @param {Element | string} form
	 * @returns
	 */
	getFormValue(form) {
		if (typeof form === 'string') {
			form = document.querySelector(form);
		}

		const elements = form ? form.elements : '';

		if (!elements) {
			console.error('Could not find form!');
		}

		const formData = new FormData(form);
		let formValue = {};

		formData.forEach((value, key) => {
			if (!Reflect.has(formValue, key)) {
				formValue[key] = value;
				return;
			}
			if (!Array.isArray(formValue[key])) {
				formValue[key] = [formValue[key]];
			}
			formValue[key].push(value);
		});

		return formValue;
	}

	/**
	 * 重载表单数据
	 * Sets the value of form controls using their name attribute and the jsn object key
	 * @param {*} jsn
	 * @param {Element | string} form
	 */
	setFormValue(jsn, form) {
		if (!jsn) {
			return;
		}

		if (typeof form === 'string') {
			form = document.querySelector(form);
		}

		const elements = form ? form.elements : '';

		if (!elements) {
			console.error('Could not find form!');
		}

		Array.from(elements)
			.filter((element) => element ? element.name : null)
			.forEach((element) => {
				const { name, type } = element;
				const value = name in jsn ? jsn[name] : null;
				const isCheckOrRadio = type === 'checkbox' || type === 'radio';

				if (value === null) return;

				if (isCheckOrRadio) {
					const isSingle = value === element.value;
					if (isSingle || (Array.isArray(value) && value.includes(element.value))) {
						element.checked = true;
					}
				} else {
					element.value = value ? value : '';
				}
			});
	}

	/**
	 * 返回url的查询参数
	*/
	getQueryParams(param) {
		const searchParams = new URLSearchParams(window.location.search);
		return searchParams.get(param);
	}

	/**
	   * 获取浏览器语言
	 * Returns the user language
	*/
	getLanguage() {
		let userLanguage = navigator.languages && navigator.languages.length ? navigator.languages[0] : (navigator.language || navigator.userLanguage);
		if (userLanguage == 'zh') {
			userLanguage = 'zh_CN'
		} else if (userLanguage.indexOf('zh-') >= 0) {
			userLanguage = userLanguage.split('-').join('_')
		} else if (userLanguage.indexOf('-') !== -1) {
			userLanguage = userLanguage.replace(/-/g, '_');
		}
		return this.adaptLanguage(userLanguage);
	}

	/**
	  * 适配语言环境
   */
	adaptLanguage(language) {
		return /^es(?:[-_]|$)/i.test(language || "") ? "es_ES" : "en";
	}

	/**
	   * 读取json文件
	 * Reads a json file 
	 * @param {string} path
	 * @returns {Promise<any>} json
	*/
	async readJson(path) {
		if (!path) {
			console.error('A path is required to readJson.');
		}

		return new Promise((resolve, reject) => {
			try {
				const req = new XMLHttpRequest();
				req.onerror = reject;
				req.overrideMimeType('application/json');
				req.open('GET', path, true);
				req.onreadystatechange = (response) => {
					if (req.readyState === 4) {
						const jsonString = response && response.target && response.target.response || '';
						if (jsonString) {
							try {
								resolve(JSON.parse(jsonString));
							} catch (e) {
								reject();
							}
						} else {
							reject();
						}
					}
				};

				req.send();

			} catch (e) {
				reject();
			}
		});
	}

	loadImagePromise(url) {
		return new Promise(resolve => {
			const img = new Image();
			img.onload = () => resolve({ url, status: 'ok', img });
			img.onerror = () => resolve({ url, status: 'error' });
			img.src = url;
		});
	}

	getPluginPath(){
		const currentFilePath = location.pathname;
		let split_tag = '/'
		if(currentFilePath.indexOf('\\') > -1){
			split_tag = '\\'
		}
		const pathArr = currentFilePath.split(split_tag);
		const idx = pathArr.findIndex(f => f.endsWith('ulanziPlugin'));
		const __folderpath = `${pathArr.slice(0, idx + 1).join("/")}`;
	
		return __folderpath;
	
	}

	/**
	 * Logs a warning message 
	 */
	warn(...msg) {
		console.warn(`[${new Date().toLocaleString('zh-CN', { hour12: false })}]`, ...msg);
	}

	/**
	 * Logs an error message
	*/
	error(...msg) {
		console.error(`[${new Date().toLocaleString('zh-CN', { hour12: false })}]`, ...msg);
	}
}

const Utils = new UlanziUtils()